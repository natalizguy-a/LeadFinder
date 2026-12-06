# 04 — Agent Console (Agents page inside the live app)

## What it does
- Lists every agent in `.claude/agents` with name, model, personality and knowledge files.
- Lets the **super admin** chat with any agent; the function sends the agent's instructions + its knowledge folder + the research pack to the AI model.
- An agent can **propose a code change**: it returns a JSON list of files with full new contents; the page shows a **diff**; nothing is written until the admin clicks **Approve**.
- **Approve** commits the files to GitHub through the GitHub REST "create or update file contents" endpoint (`PUT /repos/{owner}/{repo}/contents/{path}` with the file's `sha`). [GitHub REST docs]
- Netlify builds the commit. By default commits go to the `agent-changes` branch → a free **branch deploy** preview; the admin merges to `main` when happy.

## Security rules
1. Only the `super_admin` role (Supabase `profiles.role`) can use the Agents page and its functions; every function checks the Supabase access token **and** the role on every request.
2. `GITHUB_TOKEN` is a **fine-grained personal access token** limited to this one repository with **Contents: read and write**, 90-day expiry. [GitHub docs]
3. **Allow-list of paths** agents may change: `public/**` and `knowledge/**` only. Never `netlify/`, `.claude/`, `supabase/`, or config files.
4. Max 5 files and 200 KB per proposal; reject paths with `..`.
5. No secrets in the browser; AI and GitHub calls happen only in functions.
6. Spending: set a monthly spend limit on the AI key; the console shows which model answered.
