# Scoutly business plan (VibeBusinessPlanning, modules 0 to 5)

This file holds the context from the VibeBusinessPlanning process (https://github.com/fenago/VibeBusinessPlanning), saved in `docs/` so every agent and every future change has it. Scoutly is the product name; LeadFinder is the project and repository name. Signal North Marketing is a fictional agency used for an FAU ISM 6427C course project. Numbers marked *assumption* are estimates, not research.

## Module 0: Research

- **Market.** Greater Boston has a dense tech scene around Kendall Square, the Seaport and Route 128, with startups that raise money and then need pipeline quickly. Local businesses around these hubs sell to tech workers but are often weak online. Large companies outsource part of their tech marketing to agencies. Detailed figures and sources are in the Signal North research pack: https://github.com/natalizguy-a/AgencyExperts/tree/main/docs (files 01 to 10).
- **How agencies find clients today.** Referrals bring most new clients, cold email works only when it is short and specific, and founders lose hours every week building prospect lists by hand in Google Maps, LinkedIn and spreadsheets (AgencyExperts `docs/05-acquisition-channels.md`).
- **Data.** OpenStreetMap has names, categories, websites, phones, addresses and social links for businesses, free under the ODbL licence, through the Overpass API (`docs/01-use-case-and-scoring.md`, `docs/07-sources.md`).
- **Gap.** Paid lead databases are expensive and built for large sales teams. There is no simple, free tool that tells a small agency which nearby businesses need marketing help most and why.

## Module 1: Core business concept

- **Problem.** A small agency founder spends hours each week hunting for prospects and still contacts the wrong businesses first.
- **Solution.** Scoutly: pick a neighborhood and a client tier, get real businesses ranked 0 to 100 by how much they need marketing help, with the reasons, contact details and a first message.
- **Who it is for.** The founder of a 1 to 10 person B2B marketing agency in Greater Boston (here, Signal North Marketing).
- **Promise.** "Stop hunting. Start closing." Know who to call first, and why, in under a minute.
- **Mission.** Make prospecting honest and fast: real public data, scores you can check, outreach that respects CAN-SPAM.

## Module 2: Solution and products

**Part 1, features (version 1, built).**
1. Area and tier search (Kendall, Harvard Square, Seaport, Downtown, Back Bay, Somerville, Waltham; Tiers 1 to 3).
2. Lead score 0 to 100 with reasons; Hot 75+, Warm 50 to 74, Cold below 50.
3. AI first-message draft by Rachel, the outreach agent (owner only).
4. Pipeline from New to Won, stored in Supabase (owner only).
5. Sign in with Google or email and password. One owner (super admin); everyone else is a view-only viewer who cannot copy, download or print.
6. Agent Console: the owner talks to the 16 AI agents that built the app and approves the changes they propose.
7. Installable app (PWA) for phone and desktop; "Ask Scout" help chatbot.

**Part 2, version 2 ideas.** Saved searches with weekly alerts, a map view, enrichment from company websites, LinkedIn-friendly outreach templates, a team mode with several sales seats.

## Module 3: Business model and market

**Part 1, customer avatar (psychometric profile).**
- **Name:** Dana, 34, founder of a 4-person B2B marketing agency in Cambridge.
- **Background:** ex in-house marketer at a SaaS startup; started the agency two years ago; most clients came from her own network.
- **Goals:** two new retainers this quarter; a predictable pipeline that does not depend on referrals.
- **Frustrations:** prospecting eats her Monday mornings; lists go stale; cold emails get ignored because they are generic.
- **Fears:** looking spammy; wasting money on tools built for 50-person sales teams.
- **Personality:** high conscientiousness, practical, data-curious, low tolerance for hype. Trusts numbers she can check.
- **Awareness stage (Schwartz):** problem aware; knows prospecting is broken, has not seen a tool that fits a small agency.
- **Words she uses:** "who should I call first", "I don't have time", "I need warm leads, not lists".

**Part 2, a day in her diary.**
> Monday, 7:40 am. Coffee in Kendall. Three tabs open: Google Maps, LinkedIn, a spreadsheet from last month that is already wrong. By 10 I have 22 names and no idea which three to call. I write the same email five times and change only the first line. Tuesday a startup I liked announces a new head of marketing, and another agency got there first. I don't need more leads. I need to know which ones are ready now.

**Part 3, brand.**
- **Name:** Scoutly. Short, friendly, says "we find things for you".
- **Personality:** sharp, upbeat, honest, a bit nerdy.
- **Voice:** short sentences, plain words, numbers with reasons, no hype.
- **Colors:** ink navy `#0b1020`; electric gradient violet `#7c3aed` to blue `#2563eb` to cyan `#06b6d4`; hot gradient pink `#ec4899` to orange `#f97316` for calls to action; lime `#a3e635` for "live" signals.
- **Type:** Space Grotesk for headlines, Inter for text, JetBrains Mono for scores.
- **Logo:** a magnifying glass on a gradient tile with a lime "found it" dot.

**Market and model.** Course version: free. A commercial version would be a monthly subscription per agency seat (*assumption*: a low monthly price per seat, below the cost of one hour of the founder's time). Competitors: large B2B data platforms (expensive, built for big teams), manual Google Maps and LinkedIn research (free but slow), and freelance list builders (slow, no scoring).

## Module 4: Implementation and financials

**Part 1, implementation.** Static PWA in `public/` plus Netlify Functions; OpenStreetMap Overpass for data; Supabase for login, roles and the pipeline with row level security; AI through Gemini (free) or Claude, with keys only in Netlify environment variables; GitHub for code and for agent-approved changes on the `agent-changes` branch. Details: `docs/03-architecture.md`, `docs/05-auth-supabase.md`.

**Part 2, costs.** Course version runs on free tiers: Netlify Free (branch deploys, functions), Supabase Free, Gemini free tier, OpenStreetMap. The paid option is the Claude API, billed per token; if used, the key gets a short expiry and AI is limited to the owner so nobody else spends the credit.

## Module 5: Concrete products

**Part 1, landing page spec** (built as `public/index.html`, saved as `docs/landing-page.html`).
1. Hero: "Stop hunting. Start closing." with a live product preview of scored leads and a hot gradient call to action.
2. Proof strip: 7 neighborhoods, 3 tiers, 0 to 100 score, 16 AI agents.
3. Three tiers explained in order.
4. How it works in four steps.
5. Built by AI: the agent team.
6. Final call to action: sign in with Google or email.
7. "Ask Scout" chatbot: visitors get instant answers from a built-in help guide; only the owner's questions go to the AI, so no one else uses the AI credit. The key lives in Netlify.

**Part 2, deployment.** Netlify reads `netlify.toml`; the site deploys from GitHub. Environment variables: `GEMINI_API_KEY` (or `ANTHROPIC_API_KEY`), `GITHUB_TOKEN` for the Approve button.

**Part 3, access rules.** Visitors: landing page and help chatbot. Viewers (signed in): search and read leads; copying, downloading, printing and right-click are turned off. Owner (super admin): everything, enforced in Netlify Functions and Supabase row level security, not only in the browser.
