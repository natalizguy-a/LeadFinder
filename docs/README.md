# LeadFinder — research pack

**Idea (one sentence):** Pick a Greater Boston neighborhood and a client tier, and see the businesses a marketing agency should contact first, scored by how much they need marketing help, with a ready-to-send first message.

The app is built for **Signal North Marketing**, a fictional B2B marketing agency (the same agency advised by the AgencyExperts team). Client priority: **Tier 1 tech companies & startups → Tier 2 local businesses around the tech hubs → Tier 3 large companies that outsource tech marketing.**

Data comes from **OpenStreetMap** via the free **Overpass API** (no key, no sign-up), found on the Vibe Coding API Directory (https://mcp-api.netlify.app/).

| File | Topic |
|---|---|
| [01-use-case-and-scoring.md](01-use-case-and-scoring.md) | Use case, OSM fields, lead score with sources |
| [02-pwa.md](02-pwa.md) | What makes a PWA installable on iPhone and Android; when to use Capacitor |
| [03-architecture.md](03-architecture.md) | Static Netlify site + Netlify Functions + Supabase |
| [04-agent-console.md](04-agent-console.md) | Agents page inside the app, security, GitHub commits, Netlify limits |
| [05-auth-supabase.md](05-auth-supabase.md) | Supabase Auth: email/password, Google, profiles and roles |
| [06-testing-and-accessibility.md](06-testing-and-accessibility.md) | Testing plan and accessibility |
| [07-sources.md](07-sources.md) | Every source |
| [decision-log.md](decision-log.md) | Decisions |
| [expert-roster.md](expert-roster.md) | The software agent team |
| [agent-brains.md](agent-brains.md) | Models, names, personalities |
