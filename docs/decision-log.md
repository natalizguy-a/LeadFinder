# Decision log

| # | Date | Decision |
|---|---|---|
| D1 | 2026-12-06 | LeadFinder is a PWA (static site) on Netlify with Netlify Functions; no other servers |
| D2 | 2026-12-06 | Client priority: Tier 1 tech & startups → Tier 2 local businesses → Tier 3 corporate offices; built for the fictional agency Signal North Marketing |
| D3 | 2026-12-06 | Data: OpenStreetMap via Overpass API (free, no key), cached 24h in the browser, with attribution |
| D4 | 2026-12-06 | Login: Supabase Auth (email/password + Google); `super_admin` role gates the Agents page |
| D5 | 2026-12-06 | AI provider: Claude (`ANTHROPIC_API_KEY`) or free Gemini (`GEMINI_API_KEY`) |
| D6 | 2026-12-06 | Agent-approved commits go to the `agent-changes` branch (free Netlify branch deploy); merge to `main` by hand — protects the Free plan's 300 monthly credits |
| D7 | 2026-12-06 | Agents may only change `public/**` and `knowledge/**` |
