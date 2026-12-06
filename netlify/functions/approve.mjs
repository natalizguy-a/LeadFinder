// POST /api/approve { summary, files } → commits approved files to GitHub (super admin only).
import { json } from "../lib/ai.mjs";
import { requireUser } from "../lib/auth.mjs";
import { validateFiles, commitFiles } from "../lib/github.mjs";

export default async (req) => {
  if (req.method !== "POST") return json(405, { error: "Use POST." });
  const { user, error: e1 } = await requireUser(req, { role: "super_admin" });
  if (e1) return e1;
  let body; try { body = await req.json(); } catch { return json(400, { error: "Body must be JSON." }); }
  const bad = validateFiles(body.files);
  if (bad) return json(400, { error: bad });
  try {
    const r = await commitFiles(body.files, String(body.summary || "").slice(0, 120), user.email);
    const site = (process.env.URL || "").replace(/^https?:\/\//, "");
    const previewUrl = r.branch === "main" ? process.env.URL : `https://${r.branch}--${site}`;
    return json(200, { ...r, previewUrl, files: body.files.map((f) => f.path) });
  } catch (e) {
    return json(502, { error: e.message });
  }
};
export const config = { path: "/api/approve" };
