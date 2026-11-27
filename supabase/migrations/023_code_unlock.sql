-- Code-based unlock: Generate Code -> short link (ads) -> code dikhta hai -> website me paste -> 24 ghante Premium
alter table public.unlock_tokens add column if not exists code text unique;
alter table public.unlock_tokens add column if not exists provider text;
alter table public.unlock_tokens add column if not exists shown_at timestamptz;

-- Shortener providers (AroLinks, GPLinks, VPLink...). API key secret hai: koi policy nahi, sirf server (service role) padh/likh sakta hai.
create table if not exists public.shortener_providers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 40),
  api_url text not null check (api_url ~ '^https://'),
  api_key text not null check (char_length(api_key) >= 8),
  enabled boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.shortener_providers enable row level security;
revoke all on public.shortener_providers from anon, authenticated;
drop trigger if exists shortener_providers_updated_at on public.shortener_providers;
create trigger shortener_providers_updated_at before update on public.shortener_providers for each row execute function public.set_updated_at();

-- Galat code ki koshishein (brute force rokne ke liye)
create table if not exists public.unlock_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists unlock_attempts_user_idx on public.unlock_attempts (user_id, created_at desc);
alter table public.unlock_attempts enable row level security;
revoke all on public.unlock_attempts from anon, authenticated;
