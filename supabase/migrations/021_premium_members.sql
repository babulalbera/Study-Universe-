-- Premium members: Free Course sirf inhe (aur admin ko) dikhta hai.
-- User sirf apna status padh sakta hai. Likhne ka haq sirf admin ko hai, isliye khud premium nahi ban sakta.
create table if not exists public.premium_members (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  premium_until timestamptz not null,
  granted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.premium_members enable row level security;
drop policy if exists "own read" on public.premium_members;
drop policy if exists "admin all" on public.premium_members;
create policy "own read" on public.premium_members for select to authenticated using (user_id = (select auth.uid()));
create policy "admin all" on public.premium_members for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop trigger if exists premium_members_updated_at on public.premium_members;
create trigger premium_members_updated_at before update on public.premium_members for each row execute function public.set_updated_at();

create or replace function public.is_premium()
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.premium_members m where m.user_id = auth.uid() and m.premium_until > now()
  );
$$;
revoke all on function public.is_premium() from public, anon;
grant execute on function public.is_premium() to authenticated;

-- Platforms ke naam/logo sab dekh sakte hain (lock screen ka preview), lekin LINKS sirf premium ya admin.
drop policy if exists "public read" on public.free_platform_links;
drop policy if exists "premium read" on public.free_platform_links;
create policy "premium read" on public.free_platform_links for select to authenticated
  using (public.is_premium() and exists (select 1 from public.free_platforms p where p.id = platform_id and p.is_published));
