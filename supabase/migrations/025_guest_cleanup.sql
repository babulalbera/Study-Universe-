-- OPTIONAL: purane, kabhi use na hone wale Guest accounts saaf karna.
-- Supabase Dashboard > SQL Editor me, jab marzi ho (jaise mahine me ek baar) chalao.
-- 60 din se jin guests ka koi session activity nahi, unka data (tasks, results...) ON DELETE CASCADE se hat jata hai.
delete from auth.users u
where u.is_anonymous = true
  and u.created_at < now() - interval '60 days'
  and not exists (
    select 1 from auth.sessions s
    where s.user_id = u.id and coalesce(s.refreshed_at, s.created_at) > now() - interval '60 days'
  );
