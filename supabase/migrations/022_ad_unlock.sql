-- 24 ghante ka free pass (short link / ad dekhkar). Premium table me source batata hai ki pass kaise mila.
alter table public.premium_members add column if not exists source text not null default 'admin' check (source in ('admin','ad'));

-- One-time tokens + codes. Koi policy nahi: browser se koi padh/likh nahi sakta, sirf server (service role) chalata hai.
create table if not exists public.unlock_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  token text not null unique,
  short_url text,
  created_at timestamptz not null default now(),
  used_at timestamptz
);
create index if not exists unlock_tokens_user_idx on public.unlock_tokens (user_id, created_at desc);
alter table public.unlock_tokens enable row level security;
revoke all on public.unlock_tokens from anon, authenticated;
