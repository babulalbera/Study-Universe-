-- Lock mode ke liye: har platform ki links ki sirf GINTI (URL nahi). Login user chala sakta hai.
create or replace function public.free_platform_counts()
returns table (slug text, link_count bigint)
language sql stable security definer set search_path = public as $$
  select p.slug, count(l.id)
  from public.free_platforms p
  left join public.free_platform_links l on l.platform_id = p.id
  where p.is_published
  group by p.slug;
$$;
revoke all on function public.free_platform_counts() from public, anon;
grant execute on function public.free_platform_counts() to authenticated;
