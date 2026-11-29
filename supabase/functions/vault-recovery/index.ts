import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const escrowKeyText = Deno.env.get("VAULT_ESCROW_KEY") ?? "";
const allowedOrigin = Deno.env.get("APP_ORIGIN") ?? "";
const encoder = new TextEncoder();

const serviceClient = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

function decodeBase64(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function encodeBase64(value: Uint8Array): string {
  let binary = "";
  for (const byte of value) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function corsHeaders(origin: string): HeadersInit {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  };
}

function jsonResponse(
  status: number,
  body: Record<string, unknown>,
  origin: string,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(origin),
      "Content-Type": "application/json",
    },
  });
}

async function getEscrowKey(): Promise<CryptoKey> {
  if (!escrowKeyText) {
    throw new Error("Vault recovery is not configured.");
  }
  const rawKey = decodeBase64(escrowKeyText);
  if (rawKey.byteLength !== 32) {
    rawKey.fill(0);
    throw new Error("Vault recovery is not configured.");
  }
  try {
    return await crypto.subtle.importKey(
      "raw",
      rawKey,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
  } finally {
    rawKey.fill(0);
  }
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("Origin") ?? "";
  if (!allowedOrigin || origin !== allowedOrigin) {
    return new Response("Origin not allowed.", { status: 403 });
  }

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }
  if (request.method !== "POST") {
    return jsonResponse(405, { error: "Method not allowed." }, origin);
  }

  const authorization = request.headers.get("Authorization") ?? "";
  const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) {
    return jsonResponse(401, { error: "Sign in with the verified email link first." }, origin);
  }

  try {
    const { data: userResult, error: userError } = await serviceClient.auth.getUser(tokenMatch[1]);
    const user = userResult.user;
    if (userError || !user || !(user.email_confirmed_at || user.phone_confirmed_at || user.confirmed_at)) {
      return jsonResponse(401, { error: "Verify your email or phone before using vault recovery." }, origin);
    }

    const requestBody = await request.text();
    if (requestBody.length > 4096) {
      return jsonResponse(413, { error: "Request is too large." }, origin);
    }
    let body: Record<string, unknown>;
    try {
      body = JSON.parse(requestBody);
    } catch {
      return jsonResponse(400, { error: "Invalid recovery request." }, origin);
    }
    if (!body || (body.action !== "enroll" && body.action !== "recover")) {
      return jsonResponse(400, { error: "Invalid recovery request." }, origin);
    }

    if (body.action === "enroll") {
      if (typeof body.vaultKey !== "string") {
        return jsonResponse(400, { error: "Invalid vault key." }, origin);
      }
      const vaultKey = decodeBase64(body.vaultKey);
      if (vaultKey.byteLength !== 32) {
        vaultKey.fill(0);
        return jsonResponse(400, { error: "Invalid vault key." }, origin);
      }

      try {
        const key = await getEscrowKey();
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const wrappedKey = new Uint8Array(await crypto.subtle.encrypt(
          {
            name: "AES-GCM",
            iv,
            additionalData: encoder.encode(`photovault-v1:${user.id}`),
          },
          key,
          vaultKey,
        ));
        const { error: saveError } = await serviceClient
          .from("photovault_key_escrow")
          .upsert({
            user_id: user.id,
            iv_base64: encodeBase64(iv),
            wrapped_key_base64: encodeBase64(wrappedKey),
            updated_at: new Date().toISOString(),
          }, { onConflict: "user_id" });
        wrappedKey.fill(0);
        if (saveError) {
          console.error("Unable to save vault recovery escrow:", saveError.message);
          return jsonResponse(500, { error: "Email recovery could not be enabled." }, origin);
        }
        return jsonResponse(200, { userId: user.id, email: user.email }, origin);
      } finally {
        vaultKey.fill(0);
      }
    }

    const { data: escrow, error: readError } = await serviceClient
      .from("photovault_key_escrow")
      .select("iv_base64, wrapped_key_base64")
      .eq("user_id", user.id)
      .maybeSingle();
    if (readError) {
      console.error("Unable to read vault recovery escrow:", readError.message);
      return jsonResponse(500, { error: "Email recovery is temporarily unavailable." }, origin);
    }
    if (!escrow) {
      return jsonResponse(404, { error: "Email recovery has not been enabled for this vault." }, origin);
    }

    const iv = decodeBase64(escrow.iv_base64);
    const wrappedKey = decodeBase64(escrow.wrapped_key_base64);
    if (iv.byteLength !== 12 || wrappedKey.byteLength !== 48) {
      return jsonResponse(500, { error: "Saved recovery data is damaged." }, origin);
    }
    try {
      const key = await getEscrowKey();
      const vaultKey = new Uint8Array(await crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv,
          additionalData: encoder.encode(`photovault-v1:${user.id}`),
        },
        key,
        wrappedKey,
      ));
      if (vaultKey.byteLength !== 32) {
        vaultKey.fill(0);
        return jsonResponse(500, { error: "Saved recovery data is damaged." }, origin);
      }
      const response = jsonResponse(200, {
        userId: user.id,
        vaultKey: encodeBase64(vaultKey),
      }, origin);
      vaultKey.fill(0);
      return response;
    } finally {
      iv.fill(0);
      wrappedKey.fill(0);
    }
  } catch (error) {
    console.error("Vault recovery request failed:", error instanceof Error ? error.message : "unknown error");
    return jsonResponse(500, { error: "Vault recovery could not be completed." }, origin);
  }
});
