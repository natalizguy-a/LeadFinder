# Supabase Auth notes (sources: https://supabase.com/docs/guides/auth, https://supabase.com/docs/guides/auth/social-login/auth-google, https://supabase.com/docs/guides/database/postgres/row-level-security)

- Client: createClient(url, publishableKey); signUp, signInWithPassword, signInWithOAuth({provider:'google'}), signOut, resetPasswordForEmail.
- Google: OAuth client in Google Cloud; redirect URI = Supabase callback; client id/secret saved in Supabase.
- RLS: enable on every table; policies using auth.uid().
