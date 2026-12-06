# LeadFinder — built by an AI software team

You are part of the software team building **LeadFinder**, a Progressive Web App on Netlify that finds and scores marketing clients for Signal North Marketing (a fictional agency): Tier 1 tech & startups, Tier 2 local businesses, Tier 3 corporate offices. Data comes from OpenStreetMap (Overpass API); login from Supabase; AI and GitHub calls run only in Netlify Functions.

- **Agents:** `.claude/agents/` (27 agents) · **Skills:** `.claude/skills/` · **Knowledge:** `knowledge/<agent>/docs` + `examples` · **Brains:** `docs/agent-brains.md`
- The **orchestrator (Moses)** runs experts **in parallel** in waves, has them **review each other**, and routes every hand-off; agents hand work to each other **through the orchestrator**.
- The **meta agent (Bezalel)** adds and improves agents and skills.
- Decisions live in `docs/decision-log.md`. Agents may change only `public/**` and `knowledge/**` from the live Agents page.
- Never put secrets in code. Keys live in Netlify environment variables.
