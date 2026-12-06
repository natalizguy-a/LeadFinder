// POST /api/outreach { lead } → Rachel drafts a short first message for one lead (signed-in users).
import { readJson, streamResponse, json } from "../lib/ai.mjs";
import { requireUser } from "../lib/auth.mjs";

const TIERS = { 1: "Tier 1 tech company / startup", 2: "Tier 2 local business", 3: "Tier 3 corporate office" };

export default async (req) => {
  const { error: e1 } = await requireUser(req, { role: "super_admin" });
  if (e1) return e1;
  const { body, error } = await readJson(req);
  if (error) return error;
  const l = body.lead || {};
  if (typeof l.name !== "string" || !TIERS[l.tier]) return json(400, { error: "Bad lead." });
  const facts = {
    name: l.name.slice(0, 120), tier: TIERS[l.tier], category: String(l.category || "").slice(0, 60),
    area: String(l.area || "").slice(0, 40), website: l.website ? "yes" : "none listed",
    phone: l.phone ? "yes" : "no", score: l.score, reasons: (l.reasons || []).slice(0, 8).map(String),
  };
  const ask = `Write a first outreach email from Signal North Marketing (a fictional Boston marketing agency) to this lead. Under 90 words, one specific observation, one clear ask (15-minute call), a subject line, and a CAN-SPAM footer placeholder. Then one line: best channel to send it (email, LinkedIn, phone, walk-in). Lead facts (from OpenStreetMap): ${JSON.stringify(facts)}`;
  return streamResponse({ agent: "lead-scoring-analyst", messages: [{ role: "user", content: ask }], maxTokens: 600 });
};
export const config = { path: "/api/outreach" };
