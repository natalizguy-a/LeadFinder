# LeadFinder — find marketing clients, built by an AI agent team

ISM 6427C · End of Term Project — *Build Any App With Your Own AI Agent Team*

**LeadFinder** is an installable web app (PWA) for **Signal North Marketing**, a fictional B2B marketing agency in Greater Boston. Pick an area and a client tier, and it ranks real businesses from **OpenStreetMap** by how much they need marketing help, explains every score, drafts the first outreach message, and saves leads to a private pipeline.

Client priority: **Tier 1 tech & startups → Tier 2 local businesses → Tier 3 corporate offices.**

| Piece | Where |
|---|---|
| Research (from official docs) | [`docs/`](docs/README.md) |
| Software team: 16 agents | [`.claude/agents/`](.claude/agents) · roster [`docs/expert-roster.md`](docs/expert-roster.md) |
| Shared skills | [`.claude/skills/`](.claude/skills) |
| Knowledge folders (docs + examples) | [`knowledge/`](knowledge) |
| Brains and personalities | [`docs/agent-brains.md`](docs/agent-brains.md) |
| Talking to the agents (step 10) | [`docs/agent-interviews.md`](docs/agent-interviews.md) |
| App | [`public/`](public) (PWA) · [`netlify/functions/`](netlify/functions) |
| Database & login | [`supabase/`](supabase) (Supabase Auth, profiles + roles, leads, row level security) |
| Tests | `node scripts/build-agents.mjs && node tests/run.mjs` |

## Features
- **Find leads:** 7 areas × 3 tiers, live from the Overpass API (free, no key), cached 24h, works offline with your last results.
- **Lead Score 0–100** with reasons · Hot / Warm / Cold (text, not color only).
- **Draft first message** (signed-in users) by Rachel, the outreach agent.
- **Pipeline:** save leads, move them from New → Won (Supabase, private per user).
- **Agents page:** the super admin chats with any of the 16 agents, asks one to **propose a change**, reviews the **diff**, and clicks **Approve** → the change is committed to GitHub and Netlify builds it.
- **Install on your phone:** iPhone Safari → Share → Add to Home Screen; Android Chrome → Install app.

## Deploy (Netlify)
Environment variables: `GEMINI_API_KEY` (free) or `ANTHROPIC_API_KEY`; `GITHUB_TOKEN` (fine-grained, this repo only, Contents read/write) for Approve; optional `AGENT_BRANCH` (default `agent-changes`, a free branch deploy — the Free plan's 300 credits/month allow ~20 production deploys).

Make yourself super admin once: sign up in the app, then run `supabase/manual/promote-super-admin.sql` in Supabase → SQL Editor.

Data © OpenStreetMap contributors (ODbL). Signal North Marketing is fictional.
