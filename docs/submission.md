# Final project submission (Natali Zalesin Guy, ISM 6427C, Dr. Ernesto Lee)

## What the app does
Scoutly finds and scores new clients for a marketing agency. You pick a Greater Boston neighborhood (Kendall Square, Seaport, Back Bay and others) and a client tier: Tier 1 tech companies and startups, Tier 2 local businesses around the tech hubs, Tier 3 corporate offices. Scoutly pulls real businesses from OpenStreetMap, gives each one a lead score from 0 to 100 with the reasons (for example "no website" or "has phone and email"), and tells the agency who to contact first. The owner can save leads to a pipeline, export them and draft a first outreach message with AI.

## Links
- **Live app:** https://main--leadfinder-signalnorth.netlify.app (Scoutly; project name LeadFinder)
- **Code and agent team:** https://github.com/natalizguy-a/LeadFinder
- **Agent team:** 27 software agents in `.claude/agents/` (orchestrator Moses, meta agent Bezalel), 19 skills, a knowledge folder per agent, brains in `docs/agent-brains.md`.
- **Sign in:** Google or email and password. The owner (super admin) can save leads, export CSV, use AI and the Agents page; everyone else is view-only (no copy, download or print).
- **Dec 2 class items:** landing page `docs/landing-page.html`, business plan `docs/business-plan.md`, chatbot "Ask Scout" (key only in Netlify).

## Step 10: talking to an agent
Question to Moses (orchestrator) on the Agents page: "Which agents built the lead search in Scoutly and what did each one do?"

![Step 10](screenshots/step10-moses-answer.jpg)

## Step 15: a change proposed by an agent and approved
On the Agents page, Hannah (content designer) proposed a change to the How it works page. The owner reviewed the diff and clicked **Approve and commit**; the app committed it to GitHub on the `agent-changes` branch ("Committed 1 file(s) to agent-changes"), and Netlify built a free preview.

![Step 15: approved and committed](screenshots/step15-approved-commit.jpg)

An earlier proposal by Hannah (before the GitHub token was set):

![Step 15: earlier proposal](screenshots/step15-hannah-proposal.jpg)

## The app
![Landing page](screenshots/landing-page.jpg)
![Sign in with Google or email](screenshots/login-google-and-email.jpg)
