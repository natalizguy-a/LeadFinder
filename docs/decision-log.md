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

## D8 — Brand the app "Scoutly" (Dec 6, 2026)
Approved by the owner. The app is shown as **Scoutly**; the project and repository stay **LeadFinder**. New bright, techy design (dark gradient hero, light work surfaces), built for phone and desktop.

## D9 — One owner, everyone else view-only (Dec 6, 2026)
Approved by the owner. Only the super admin can save leads, export CSV, draft outreach with AI, use the Agent Console and approve changes. Enforced in Netlify Functions (`requireUser(..., { role: "super_admin" })`) and in Supabase row level security (`supabase/migrations/002_admin_only_writes.sql`). Signed-in viewers can search and read leads; copying, downloading, printing and right-click are turned off in the browser for them.

## D10 — Landing page, business plan and chatbot in docs/ (Dec 6, 2026)
Following the Dec 2 class: the VibeBusinessPlanning context is saved in `docs/business-plan.md` and the landing page in `docs/landing-page.html` (lowercase docs). The "Ask Scout" chatbot answers visitors from a built-in help guide; only the owner's questions go to the AI, so nobody else uses the AI credit. Keys stay in Netlify environment variables.

## D11 — Grow the software team to 27 agents (Dec 6, 2026)
Approved by the owner. 11 agents joined for version 2 (search, front end, functions, data quality, performance, DevOps, privacy, brand, content, docs, release): Joshua, Caleb, Naomi, Leah, Gideon, Boaz, Abigail, Miriam, Hannah, Ezra and Deborah. The original 16 built version 1.
