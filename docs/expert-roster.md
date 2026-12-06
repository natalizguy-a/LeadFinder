# LeadFinder software team (27 agents)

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
| `frontend-developer` | **Front-end Developer** | Joshua | Front-end developer: builds the search page, results cards, filters, sorting and the shared page shell in public/. | `design-tokens`, `states-and-microcopy` |
| `backend-functions-developer` | **Back-end Functions Developer** | Caleb | Back-end developer: builds and maintains the Netlify Functions (outreach, assistant, agents, propose, approve). | `secure-by-design`, `test-planning` |
| `search-relevance-engineer` | **Search & Relevance Engineer** | Naomi | Search and relevance engineer: owns how searches are built, filtered, de-duplicated, sorted and ranked. | `overpass-querying`, `lead-scoring` |
| `data-quality-engineer` | **Data Quality Engineer** | Leah | Data quality engineer: checks OpenStreetMap fields (names, websites, phones, addresses) and cleans them before they are shown or scored. | `overpass-querying`, `test-planning` |
| `performance-engineer` | **Performance Engineer** | Gideon | Performance engineer: page speed, caching (24-hour search cache, service worker) and fast first answers from the AI. | `pwa-install-checklist`, `test-planning` |
| `devops-ci-engineer` | **DevOps & CI Engineer** | Boaz | DevOps engineer: build script, tests on every change, branch deploys and environment variables on Netlify. | `deploy-checklist`, `github-commits` |
| `privacy-compliance-officer` | **Privacy & Compliance Officer** | Abigail | Privacy and compliance officer: OpenStreetMap licence and attribution, CAN-SPAM for outreach drafts, who can see or export data. | `secure-by-design`, `peer-review` |
| `brand-designer` | **Brand Designer** | Miriam | Brand designer: the Scoutly name, logo, colour gradients, typography and the landing page visuals. | `design-tokens` |
| `content-designer` | **Content Designer & Copywriter** | Hannah | Content designer: landing page copy, microcopy, help chatbot answers and the How it works page. | `states-and-microcopy` |
| `technical-writer` | **Technical Writer** | Ezra | Technical writer: README, deploy steps, docs/ files and the decision log. | `source-citation` |
| `release-manager` | **Release Manager** | Deborah | Release manager: release checklist, go/no-go after QA, security and accessibility reviews, and release notes. | `deploy-checklist`, `peer-review` |

## Shared skills

| Skill | What | Used by |
|---|---|---|
| `research-pack-lookup` | Read docs/ before answering. | all agents |
| `source-citation` | Cite sources. | all agents |
| `handoff-protocol` | Hand work to other experts through the orchestrator. | all agents |
| `expert-routing` | Pick experts for a task. | `orchestrator` |
| `wave-planning` | Plan work in waves. | `orchestrator` |
| `peer-review` | Review another expert's work. | `orchestrator`, `security-engineer`, `qa-engineer`, `accessibility-tester`, `red-team-reviewer`, `privacy-compliance-officer`, `release-manager` |
| `agent-authoring` | Create or fix agents and skills. | `agent-builder` |
| `requirements-writing` | Write user stories. | `product-manager` |
| `architecture-review` | Review architecture. | `software-architect` |
| `secure-by-design` | Apply security rules. | `software-architect`, `security-engineer`, `agent-console-engineer`, `backend-functions-developer`, `privacy-compliance-officer` |
| `overpass-querying` | Query OpenStreetMap via Overpass. | `osm-integration-engineer`, `search-relevance-engineer`, `data-quality-engineer` |
| `lead-scoring` | Score leads 0–100 with reasons. | `osm-integration-engineer`, `lead-scoring-analyst`, `search-relevance-engineer` |
| `pwa-install-checklist` | Make the app installable. | `pwa-mobile-engineer`, `performance-engineer` |
| `github-commits` | Commit files via GitHub API. | `agent-console-engineer`, `devops-ci-engineer` |
| `supabase-auth` | Implement Supabase login and roles. | `supabase-auth-engineer` |
| `design-tokens` | Define design tokens. | `ui-designer-apple-liquid-glass`, `frontend-developer`, `brand-designer` |
| `states-and-microcopy` | Design states and microcopy. | `ux-designer-apple-hig`, `frontend-developer`, `content-designer` |
| `test-planning` | Plan and write tests. | `qa-engineer`, `backend-functions-developer`, `data-quality-engineer`, `performance-engineer` |
| `deploy-checklist` | Deploy safely on Netlify. | `netlify-engineer`, `devops-ci-engineer`, `release-manager` |
