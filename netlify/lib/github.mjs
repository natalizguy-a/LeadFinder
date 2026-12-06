// Commits approved files to GitHub with a fine-grained token (this repo only, Contents read/write).
export const ALLOWED = [/^public\/[\w./-]+$/, /^knowledge\/[\w./-]+$/];
export const BLOCKED = [/^public\/config\.js$/, /^public\/auth\.js$/, /^public\/shell\.js$/];
export function okPath(p) {
  return typeof p === "string" && p.length < 200 && !p.includes("..") && !p.includes("//") &&
    ALLOWED.some((r) => r.test(p)) && !BLOCKED.some((r) => r.test(p));
}

export function validateFiles(files) {
  if (!Array.isArray(files) || !files.length || files.length > 5) return "Propose 1 to 5 files.";
  let total = 0;
  for (const f of files) {
    if (!okPath(f?.path)) return `Path not allowed: ${f?.path}. Agents may change only public/ and knowledge/ files.`;
    if (typeof f.content !== "string") return `Missing content for ${f.path}.`;
    total += f.content.length;
  }
  return total > 200_000 ? "Change too large (200 KB max)." : null;
}

const REPO = () => process.env.GITHUB_REPO || "natalizguy-a/LeadFinder";
const BRANCH = () => process.env.AGENT_BRANCH || "agent-changes";

async function gh(path, init = {}) {
  const res = await fetch(`https://api.github.com/repos/${REPO()}${path}`, {
    ...init,
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28", ...(init.headers || {}) },
  });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}

async function ensureBranch(branch) {
  const has = await gh(`/git/ref/heads/${branch}`);
  if (has.ok) return;
  const main = await gh(`/git/ref/heads/main`);
  if (!main.ok) throw new Error(`GitHub: cannot read main (${main.status}). Check GITHUB_TOKEN.`);
  const made = await gh(`/git/refs`, { method: "POST", body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: main.body.object.sha }) });
  if (!made.ok) throw new Error(`GitHub: cannot create branch (${made.status}).`);
}

export async function commitFiles(files, summary, who) {
  if (!process.env.GITHUB_TOKEN) throw new Error("GITHUB_TOKEN is not set in Netlify.");
  const branch = BRANCH();
  if (branch !== "main") await ensureBranch(branch);
  let last;
  for (const f of files) {
    const cur = await gh(`/contents/${f.path}?ref=${branch}`);
    const put = await gh(`/contents/${f.path}`, {
      method: "PUT",
      body: JSON.stringify({
        message: `Agent Console: ${summary || "update"} (${f.path}) — approved by ${who}`,
        content: Buffer.from(f.content, "utf8").toString("base64"),
        branch,
        ...(cur.ok && cur.body.sha ? { sha: cur.body.sha } : {}),
      }),
    });
    if (!put.ok) throw new Error(`GitHub refused ${f.path} (${put.status}): ${put.body.message || ""}`);
    last = put.body.commit;
  }
  return { branch, commitUrl: last?.html_url || `https://github.com/${REPO()}/commits/${branch}` };
}
