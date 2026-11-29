# PhotoVault account recovery setup

The app remains a local media vault: photos and videos are not uploaded. Email-link or SMS-code recovery requires a Supabase project because a browser-only page cannot deliver messages or safely recover a forgotten encryption password. During enrollment, the user chooses one contact method they can access and must verify it.

## Security model

When account recovery is enabled, the browser sends the random vault data key over HTTPS to the `vault-recovery` Edge Function. The function encrypts it with `VAULT_ESCROW_KEY` before storing it in Supabase. A verified email sign-in link or phone SMS code can authorize the function to return that key so the browser can set a new master password.

This is key escrow. Supabase does not receive media, but anyone who controls both the Supabase project and its escrow secret could recover the vault keys. Keep the service-role key in Supabase Edge Function secrets and maintain a secure, separate backup of the escrow key. Never put either key in `supabase-config.js`.

## Configure Supabase

1. Create a Supabase project. From this project directory, link the Supabase CLI to it and apply the migration:
   ```powershell
   supabase link --project-ref <PROJECT_REF>
   supabase db push
   ```
2. Generate a cryptographically random 32-byte `VAULT_ESCROW_KEY`, encode it as Base64, and store it securely. This key is required to decrypt every enrolled vault key.
3. Configure these Edge Function secrets in the Supabase Dashboard (or with the CLI from a secure terminal):
   - `SUPABASE_SERVICE_ROLE_KEY`: the project service-role key.
   - `VAULT_ESCROW_KEY`: the Base64 key generated in step 2. Never commit or paste it into chat.
   - `APP_ORIGIN`: the exact PhotoVault origin, including scheme and port (HTTPS in production; for example, `http://localhost:8000` during local development).
4. In Supabase Auth, enable email sign-in links and configure the site URL and redirect allowlist to include the PhotoVault URL. For phone recovery, enable phone authentication, configure an SMS provider and an SMS template that sends Supabase's OTP code. Message delivery depends on these provider settings.
5. Put the project URL and public anon key in `supabase-config.js`. The anon key is designed for browser use; the service-role and escrow keys are not.
6. Serve PhotoVault over HTTPS in production. For local development, use `http://localhost` or `http://127.0.0.1`; opening `index.html` directly as a file will not support email callbacks.
7. Open an existing vault while you still know its master password, select **Enable account recovery**, choose email or phone, and verify the link or code. For an SMS enrollment, enter the current master password after verifying the code. The vault is not protected by account recovery until enrollment completes successfully. When recovering, use the same verified email or phone selected during enrollment. If recovery was never enrolled before the password was forgotten, neither method can recover that vault.

Deploy with `supabase link --project-ref PROJECT_REF`, `supabase db push`, and `supabase functions deploy vault-recovery`. Keep the escrow key in a secure backup separate from Supabase. Losing it or replacing it makes existing escrowed vault keys unrecoverable; changing it requires re-enrolling every vault before removing the old key. The project URL, anon key, service-role key, SMTP/SMS provider settings, and escrow secret are specific to your Supabase project and are intentionally not included here.

## Install on mobile and desktop

PhotoVault must be served from HTTPS for browser installation and offline caching. To publish this repository on GitHub Pages, open **Settings → Pages**, choose **GitHub Actions** as the build and deployment source, and save. The included Pages workflow publishes the site on every push to `main`. For this repository, the site URL will be `https://nomadnotes1214-sudo.github.io/GB/`.

- **Android:** Open the site in Chrome and tap **Install app**, or use the browser menu and choose **Install app** / **Add to Home screen**.
- **iPhone/iPad:** Open the HTTPS site in Safari, tap **Share**, then **Add to Home Screen**.
- **Desktop:** In Chrome or Edge, use **Install app** in the address bar or browser menu.

On the first visit, stay online until the app has loaded. The offline cache contains the app shell; it does not sync your vault or copy files to a server. PhotoVault data remains in that browser's local storage and is not shared with a separately installed copy on another device.
