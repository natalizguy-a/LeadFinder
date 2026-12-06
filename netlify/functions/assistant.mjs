// POST /api/assistant { messages } -> AI answers for the "Ask Scout" chatbot.
// Owner only: visitors get instant answers from a built-in FAQ in the browser, so nobody else uses the AI.
// Rate limited as a second guard. The AI key stays in Netlify.
import { readJson, cleanMessages, streamResponse, json } from "../lib/ai.mjs";
import { requireUser } from "../lib/auth.mjs";

const SYSTEM = `You are Scout, the friendly assistant on the Scoutly website.
Scoutly (project name LeadFinder) is a web app built for Signal North Marketing, a fictional Boston B2B marketing agency, as an FAU ISM 6427C course project.
What Scoutly does:
- Finds real businesses in Greater Boston from OpenStreetMap (free Overpass API) by neighborhood: Kendall Square, Harvard Square, Seaport, Downtown, Back Bay, Somerville, Waltham.
- Three client tiers: Tier 1 tech companies and startups (first priority), Tier 2 local businesses around the tech hubs, Tier 3 corporate offices that outsource tech marketing.
- Gives every lead a score from 0 to 100 with the reasons: tier priority, signs the business needs marketing help (for example no website or no social links) and how reachable it is (phone, email, address). 75 and up is Hot, 50 to 74 is Warm, below 50 is Cold.
- Signed-in users can search and view leads. Only the owner (the super admin) can save leads to the pipeline, draft outreach messages with AI, export, and approve changes proposed by the AI agent team.
- Sign in with email and password or with Google. Works on phone and desktop and can be installed as an app (PWA).
- It was designed and built by a team of 16 AI agents in Claude Code (orchestrator Moses, meta agent Bezalel, product, architecture, security, QA, accessibility, design and more).
Rules: answer in the user's language, in 2 to 5 short sentences. Only talk about Scoutly, finding marketing clients and how the app works. Never invent features, prices or customer results. Never share personal data about any business owner. If asked something unrelated, say briefly that you can only help with Scoutly.`;

const hits = new Map(); // ip -> timestamps (per function instance)
const LIMIT = 15, WINDOW = 10 * 60 * 1000;

export default async (req, context) => {
  const { error: denied } = await requireUser(req, { role: "super_admin" });
  if (denied) return denied;
  const ip = context?.ip || req.headers.get("x-nf-client-connection-ip") || "anon";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  if (recent.length >= LIMIT) return json(429, { error: "Too many questions for now. Please try again in a few minutes." });
  recent.push(now); hits.set(ip, recent);

  const { body, error } = await readJson(req);
  if (error) return error;
  const messages = cleanMessages((body.messages || []).slice(-8).map((m) => ({ ...m, content: String(m?.content || "").slice(0, 600) })));
  if (!messages) return json(400, { error: "Send a question." });
  return streamResponse({ agent: "product-manager", system: SYSTEM, messages, maxTokens: 350 });
};
export const config = { path: "/api/assistant" };
