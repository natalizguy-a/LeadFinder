// POST /api/agents { agent, messages } → chat with one agent (super admin only). Streams NDJSON.
import { AGENTS, readJson, cleanMessages, streamResponse, json } from "../lib/ai.mjs";
import { requireUser } from "../lib/auth.mjs";

export default async (req) => {
  const { error: e1 } = await requireUser(req, { role: "super_admin" });
  if (e1) return e1;
  const { body, error } = await readJson(req);
  if (error) return error;
  if (!AGENTS[body.agent]) return json(400, { error: "Unknown agent." });
  const messages = cleanMessages(body.messages);
  if (!messages) return json(400, { error: "Bad messages." });
  return streamResponse({ agent: body.agent, messages, maxTokens: 1500 });
};
export const config = { path: "/api/agents" };
