# Step 10 — Talk to your agents before you build

Start a **new** Claude Code session on this repository (claude.ai/code → New → LeadFinder, Opus 5.5, Medium) so the agents load, then ask:

1. **Architect (Nehemiah)**
   `@agent-software-architect Read docs/ and docs/expert-roster.md. Draw the LeadFinder architecture as a simple text diagram (browser, service worker, Overpass API, Supabase, Netlify Functions, Claude/Gemini, GitHub, Netlify branch deploy), list the folders and files, and name the three biggest risks with how you would reduce each one.`

2. **OpenStreetMap expert (Jacob)**
   `@agent-osm-integration-engineer Show me the exact Overpass query for Tier 1 tech companies in Kendall Square, the fields we use for the lead score, and how you would turn them into a 0–100 score. How do we stay within the Overpass usage policy?`

3. **Security expert (Yael)**
   `@agent-security-engineer The deployed app lets agents change our code from a chat page. How do we stop strangers from doing that or spending our API credits? Give me your rules in order of importance and what each environment variable is for.`

4. **Mobile expert (Tamar)**
   `@agent-pwa-mobile-engineer What exactly makes LeadFinder installable on an iPhone and on an Android phone? Give me the checklist and the one mistake people make most often.`

Screenshots of these conversations are part of the submission. The same agents are also available on the live app's **Agents** page (super admin only).
