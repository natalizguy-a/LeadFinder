# LeadFinder software team (16 agents)

| Agent | Role | Name | Job | Own skills |
|---|---|---|---|---|
| `orchestrator` | **Engineering Lead (Orchestrator)** | Moses | Runs the LeadFinder software team. Use for any multi-step build, change or review: it plans waves, runs experts in parallel, routes hand-offs and returns one report. | `expert-routing`, `wave-planning`, `peer-review` |
| `agent-builder` | **Meta Agent (Agent & Skill Builder)** | Bezalel | Meta agent: creates and improves agents and skills for this team and keeps the roster and brains table in sync. | `agent-authoring` |
| `product-manager` | **Product Manager** | Rebecca | Product manager: requirements, user stories, acceptance criteria and v1/v2 scope for LeadFinder. | `requirements-writing` |
| `software-architect` | **Software Architect** | Nehemiah | Software architect: system design, file layout, data flow, risk list and technical decisions. | `architecture-review`, `secure-by-design` |
| `osm-integration-engineer` | **OpenStreetMap / Overpass Integration Engineer** | Jacob | API integration expert for OpenStreetMap's Overpass API: queries per tier, field mapping, caching, rate limits, attribution and lead scoring inputs. | `overpass-querying`, `lead-scoring` |
| `pwa-mobile-engineer` | **PWA / Mobile Engineer** | Tamar | Mobile/PWA expert: manifest, service worker, offline mode, install on iPhone and Android, phone layout. | `pwa-install-checklist` |
| `security-engineer` | **Security Engineer** | Yael | Security expert: secrets, auth checks, role gates, GitHub token scope, path allow-lists, rate limits and abuse of AI credits. | `secure-by-design`, `peer-review` |
| `agent-console-engineer` | **Agent Console Engineer** | Elijah | Builds the Agents page: listing agents, chatting through Netlify Functions with each agent's own prompt/knowledge/model, proposing changes and committing approved changes to GitHub. | `github-commits`, `secure-by-design` |
| `supabase-auth-engineer` | **Supabase Auth Engineer** | Sarah | Supabase Auth expert: email/password and Google login, profiles with roles, row level security, saved leads table. | `supabase-auth` |
| `ui-designer-apple-liquid-glass` | **UI Designer (Apple-style, Liquid Glass)** | Michal | UI designer: visual design, design tokens, translucent 'liquid glass' cards, typography and dark mode, always readable. | `design-tokens` |
| `ux-designer-apple-hig` | **UX Designer (Apple HIG)** | Dinah | UX designer: flows, navigation, empty/loading/error states and microcopy, following Apple's Human Interface Guidelines. | `states-and-microcopy` |
| `qa-engineer` | **QA Engineer** | Isaiah | QA engineer: unit and function tests with mocks, browser tests on phone and desktop, release gate. | `test-planning`, `peer-review` |
| `accessibility-tester` | **Accessibility Tester** | Asher | Accessibility tester: WCAG 2.2 AA checks on every screen. | `peer-review` |
| `netlify-engineer` | **Netlify Engineer** | Noah | Netlify expert: netlify.toml, functions, environment variables, headers, branch deploys and credit-aware deploys. | `deploy-checklist` |
| `lead-scoring-analyst` | **Lead Scoring & Outreach Analyst** | Rachel | Domain expert: lead score rules for the agency's three tiers and first-outreach message templates (CAN-SPAM aware). | `lead-scoring` |
| `red-team-reviewer` | **Red Team Reviewer** | Jeremiah | Red team: stress-tests designs, scoring logic and the Approve flow before release. | `peer-review` |

## Shared skills

| Skill | What | Used by |
|---|---|---|
| `research-pack-lookup` | Read docs/ before answering. | all agents |
| `source-citation` | Cite sources. | all agents |
| `handoff-protocol` | Hand work to other experts through the orchestrator. | all agents |
| `expert-routing` | Pick experts for a task. | `orchestrator` |
| `wave-planning` | Plan work in waves. | `orchestrator` |
| `peer-review` | Review another expert's work. | `orchestrator`, `security-engineer`, `qa-engineer`, `accessibility-tester`, `red-team-reviewer` |
| `agent-authoring` | Create or fix agents and skills. | `agent-builder` |
| `requirements-writing` | Write user stories. | `product-manager` |
| `architecture-review` | Review architecture. | `software-architect` |
| `secure-by-design` | Apply security rules. | `software-architect`, `security-engineer`, `agent-console-engineer` |
| `overpass-querying` | Query OpenStreetMap via Overpass. | `osm-integration-engineer` |
| `lead-scoring` | Score leads 0–100 with reasons. | `osm-integration-engineer`, `lead-scoring-analyst` |
| `pwa-install-checklist` | Make the app installable. | `pwa-mobile-engineer` |
| `github-commits` | Commit files via GitHub API. | `agent-console-engineer` |
| `supabase-auth` | Implement Supabase login and roles. | `supabase-auth-engineer` |
| `design-tokens` | Define design tokens. | `ui-designer-apple-liquid-glass` |
| `states-and-microcopy` | Design states and microcopy. | `ux-designer-apple-hig` |
| `test-planning` | Plan and write tests. | `qa-engineer` |
| `deploy-checklist` | Deploy safely on Netlify. | `netlify-engineer` |
