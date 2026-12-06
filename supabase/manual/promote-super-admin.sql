-- Run once in Supabase → SQL Editor after you sign up in the app.
-- Step 1: find your account
select id, email, role from public.profiles order by created_at;
-- Step 2: promote it (replace the email)
update public.profiles set role = 'super_admin' where email = 'YOUR-EMAIL@example.com';
