// POST /api/propose { agent, messages } → the agent proposes file changes as JSON (super admin only).
// Nothing is written here; the browser shows a diff and the admin must click Approve.
import { AGENTS, readJson, cleanMessages, streamResponse, json } from "../lib/ai.mjs";
import { requireUser } from "../lib/auth.mjs";
import files from "../lib/generated/editable-files.json" with { type: "json" };

export default async (req) => {
  const { error: e1 } = await requireUser(req, { role: "super_admin" });
  if (e1) return e1;
  const { body, error } = await readJson(req);
  if (error) return error;
  if (!AGENTS[body.agent]) return json(400, { error: "Unknown agent." });
  const messages = cleanMessages(body.messages);
  if (!messages) return json(400, { error: "Bad messages." });
  const current = Object.entries(files).map(([p, c]) => `<file path="${p}">\n${c}\n</file>`).join("\n\n");
  const extra = `\n\n## Change-proposal mode (Agent Console)

The super admin wants a change to the live app. You may change ONLY files under public/ or knowledge/ (never public/config.js or public/auth.js). Here are the current editable files:

${current}

Reply with ONLY a JSON object, no prose and no code fence:
{"summary":"one line","files":[{"path":"public/…","content":"the COMPLETE new file content"}]}
Change as few files as possible (max 3). Keep everything else in each file exactly the same.`;
  return streamResponse({ agent: body.agent, messages, extraSystem: extra, maxTokens: 8000 });
};
export const config = { path: "/api/propose" };
