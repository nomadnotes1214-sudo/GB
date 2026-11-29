create table if not exists public.photovault_key_escrow (
    user_id uuid primary key references auth.users (id) on delete cascade,
    iv_base64 text not null,
    wrapped_key_base64 text not null,
    updated_at timestamptz not null default now(),
    constraint photovault_key_escrow_iv_format
        check (iv_base64 ~ '^[A-Za-z0-9+/]{16}$'),
    constraint photovault_key_escrow_ciphertext_format
        check (wrapped_key_base64 ~ '^[A-Za-z0-9+/]{64}$')
);

alter table public.photovault_key_escrow enable row level security;
revoke all on table public.photovault_key_escrow from anon, authenticated;
grant all on table public.photovault_key_escrow to service_role;
