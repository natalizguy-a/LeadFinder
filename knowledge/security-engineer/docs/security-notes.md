# Security notes (sources: https://owasp.org/www-project-top-ten/, https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)

- Broken access control is OWASP's #1 risk: check auth AND role on every function call.
- Fine-grained GitHub token: one repository, Contents read/write only, expiry 90 days.
- Never send secrets to the browser; only Supabase URL + publishable key are public.
- Validate all paths (allow-list, no `..`), cap file count/size.
