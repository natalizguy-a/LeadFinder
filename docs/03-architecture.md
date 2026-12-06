# 03 — Architecture

```
Browser (PWA: public/*.html + app.js, service worker)
   │  ├── Overpass API (OpenStreetMap)  ← lead data, called directly, cached 24h
   │  ├── Supabase Auth + Postgres      ← login, profiles (role), saved leads (row-level security)
   │  └── /api/*  Netlify Functions
   │        ├── outreach   → AI writes a first message for one lead (logged-in users)
   │        ├── agents     → Agent Console chat (super_admin only)
   │        ├── propose    → agent proposes file changes (super_admin only)
   │        └── approve    → commits approved changes to GitHub (super_admin only)
   │                              └── GitHub → Netlify deploy (branch deploy preview = free)
```

- **Static site, no framework build:** fewer moving parts, fast on phones.
- **Build step** (`node scripts/build-agents.mjs`) reads `.claude/agents/*.md` and `knowledge/` and writes the team file the functions use.
- **Secrets** (`ANTHROPIC_API_KEY` or `GEMINI_API_KEY`, `GITHUB_TOKEN`) exist only in Netlify environment variables.
- **Netlify Free plan:** 300 credits/month; each production deploy costs 15 credits; deploy previews and branch deploys are free. [Netlify pricing] → Agent changes go to a **branch deploy** by default.
- **Function limits:** synchronous functions have a short execution limit, so AI answers are kept short and streamed. [Netlify Functions docs]
