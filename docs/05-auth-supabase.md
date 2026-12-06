# 05 — Login with Supabase Auth

- **Email & password:** `supabase.auth.signUp`, `signInWithPassword`, `signOut`, `resetPasswordForEmail`. [Supabase Auth docs]
- **Google:** `supabase.auth.signInWithOAuth({ provider: 'google' })`; requires a Google Cloud OAuth client whose redirect URI is the Supabase callback URL, and the client ID/secret saved in Supabase → Authentication → Providers → Google. [Supabase: Login with Google]
- **Browser key:** only the project URL and the **publishable key** (`sb_publishable_…`) go in the browser; never the secret/service key. [Supabase API keys docs]
- **Roles:** a `profiles` table (id → auth.users, role default `user`), created by a trigger on sign-up. **Row level security:** users can read only their own row and can't change their role; the super admin is promoted once by SQL. [Supabase RLS docs]
- **Saved leads:** `leads` table with `owner = auth.uid()` RLS policies (select/insert/update/delete own rows).
- **Redirect URLs:** Authentication → URL Configuration: Site URL = the Netlify address; add `https://<site>.netlify.app/**`.
