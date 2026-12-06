// LeadFinder tests: lead logic, path allow-list, and functions with mocked Supabase / AI / GitHub.
// Run: node scripts/build-agents.mjs && node tests/run.mjs
import assert from "node:assert";
import { buildQuery, toLead, scoreLead, rank, AREAS, TIERS } from "../public/leads.js";
import { okPath, validateFiles } from "../netlify/lib/github.mjs";

let passed = 0;
const t = async (name, fn) => { await fn(); passed++; console.log("✔", name); };

await t("query uses bbox south,west,north,east and every tier filter", () => {
  const q = buildQuery("kendall", 2);
  assert.ok(q.startsWith("[out:json][timeout:25];"));
  assert.ok(q.includes(AREAS.kendall.bbox.join(",")));
  assert.equal((q.match(/nwr\[/g) || []).length, TIERS[2].filters.length);
  assert.ok(q.includes("out center tags"));
});

await t("Tier 2 business with no website scores 70 (Warm) with reasons", () => {
  const l = toLead({ type: "node", id: 1, lat: 42.36, lon: -71.08, tags: { name: "Kendall Dental", amenity: "dentist", phone: "617", "addr:street": "Main St" } }, 2, "kendall");
  assert.equal(l.score, 20 + 25 + 10 + 10 + 5);
  assert.equal(l.heat, "Warm");
  assert.ok(l.reasons.some((r) => r.includes("no website")));
});

await t("Tier 1 company with website, email and phone", () => {
  const s = scoreLead({ tier: 1, website: "https://x.ai", phone: "1", email: "a@x.ai", social: true, address: "" });
  assert.equal(s.score, 30 + 10 + 10 + 10);
  assert.equal(s.heat, "Warm");
});

await t("score is capped at 100 and website gets https://", () => {
  const l = toLead({ type: "way", id: 2, center: { lat: 1, lon: 2 }, tags: { name: "Big Co", office: "company", website: "big.co", phone: "1", email: "e", brand: "Big", "addr:street": "A" } }, 3, "waltham");
  assert.ok(l.score <= 100);
  assert.equal(l.website, "https://big.co");
  assert.equal(l.lat, 1);
});

await t("rank drops unnamed and duplicate names, sorts by score", () => {
  const r = rank([
    { type: "node", id: 1, tags: { name: "A", website: "a.com" } },
    { type: "node", id: 2, tags: { name: "B" } },
    { type: "node", id: 3, tags: { name: "b" } },
    { type: "node", id: 4, tags: {} },
  ], 2, "kendall");
  assert.equal(r.length, 2);
  assert.equal(r[0].name, "B");
});

await t("agents may only change public/ and knowledge/ files", () => {
  assert.ok(okPath("public/index.html"));
  assert.ok(okPath("knowledge/qa-engineer/docs/x.md"));
  for (const p of ["netlify/functions/approve.mjs", ".claude/agents/x.md", "public/../netlify/x", "public/config.js", "public/auth.js", "netlify.toml", "/etc/passwd"]) assert.ok(!okPath(p), p);
  assert.ok(validateFiles([]));
  assert.ok(validateFiles(Array(6).fill({ path: "public/a.html", content: "" })));
  assert.equal(validateFiles([{ path: "public/a.html", content: "<p>" }]), null);
});

// ---- Functions with mocks ----
process.env.GEMINI_API_KEY = "g";
process.env.GITHUB_TOKEN = "gh";
process.env.URL = "https://leadfinder.netlify.app";
const calls = [];
let role = "super_admin";
globalThis.fetch = async (url, init = {}) => {
  url = String(url); calls.push({ url, init });
  if (url.includes("/auth/v1/user")) {
    return (init.headers?.authorization === "Bearer good") ? Response.json({ id: "u1", email: "owner@example.com" }) : new Response("{}", { status: 401 });
  }
  if (url.includes("/rest/v1/profiles")) return Response.json([{ role }]);
  if (url.includes("generativelanguage")) {
    return new Response(`data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: "ok" }] } }] })}\n\n`);
  }
  if (url.includes("api.github.com")) {
    if (url.includes("/git/ref/heads/agent-changes")) return new Response("{}", { status: 404 });
    if (url.includes("/git/ref/heads/main")) return Response.json({ object: { sha: "abc" } });
    if (url.endsWith("/git/refs")) return Response.json({ ref: "refs/heads/agent-changes" }, { status: 201 });
    if (init.method === "PUT") return Response.json({ commit: { html_url: "https://github.com/c/1" } });
    return Response.json({ sha: "old" });
  }
  throw new Error("unexpected fetch " + url);
};
const req = (path, body, token) => new Request("https://x" + path, { method: "POST", headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) });
const agents = (await import("../netlify/functions/agents.mjs")).default;
const approve = (await import("../netlify/functions/approve.mjs")).default;
const outreach = (await import("../netlify/functions/outreach.mjs")).default;
const msgs = [{ role: "user", content: "hi" }];

await t("Agents API: no token → 401", async () => assert.equal((await agents(req("/api/agents", { agent: "orchestrator", messages: msgs }))).status, 401));
await t("Agents API: bad token → 401", async () => assert.equal((await agents(req("/api/agents", { agent: "orchestrator", messages: msgs }, "bad"))).status, 401));
await t("Agents API: regular user → 403", async () => {
  role = "user";
  assert.equal((await agents(req("/api/agents", { agent: "orchestrator", messages: msgs }, "good"))).status, 403);
  role = "super_admin";
});
await t("Agents API: super admin gets a streamed answer", async () => {
  const res = await agents(req("/api/agents", { agent: "security-engineer", messages: msgs }, "good"));
  const lines = (await res.text()).trim().split("\n").map((l) => JSON.parse(l)).filter((e) => e.type !== "start");
  assert.equal(lines[0].text, "ok");
  assert.equal(lines.at(-1).type, "done");
});
await t("Approve: rejects disallowed path", async () => {
  const res = await approve(req("/api/approve", { files: [{ path: "netlify/functions/x.mjs", content: "x" }] }, "good"));
  assert.equal(res.status, 400);
});
await t("Approve: creates branch and commits to agent-changes", async () => {
  calls.length = 0;
  const res = await approve(req("/api/approve", { summary: "tweak", files: [{ path: "public/how-it-works.html", content: "<h1>hi</h1>" }] }, "good"));
  const j = await res.json();
  assert.equal(res.status, 200, JSON.stringify(j));
  assert.equal(j.branch, "agent-changes");
  assert.equal(j.previewUrl, "https://agent-changes--leadfinder.netlify.app");
  const put = calls.find((c) => c.init.method === "PUT");
  const sent = JSON.parse(put.init.body);
  assert.equal(sent.branch, "agent-changes");
  assert.equal(sent.sha, "old");
  assert.equal(Buffer.from(sent.content, "base64").toString(), "<h1>hi</h1>");
});
await t("Outreach: regular user is blocked (admin only)", async () => {
  role = "user";
  const res = await outreach(req("/api/outreach", { lead: { name: "Kendall Dental", tier: 2, score: 70, reasons: [] } }, "good"));
  assert.equal(res.status, 403);
  role = "super_admin";
});
await t("Outreach: super admin can draft", async () => {
  const res = await outreach(req("/api/outreach", { lead: { name: "Kendall Dental", tier: 2, score: 70, reasons: [] } }, "good"));
  assert.equal(res.status, 200);
});
const assistant = (await import("../netlify/functions/assistant.mjs")).default;
await t("Assistant: visitors cannot use the AI", async () => {
  assert.equal((await assistant(req("/api/assistant", { messages: msgs }), { ip: "1.1.1.1" })).status, 401);
  role = "user";
  assert.equal((await assistant(req("/api/assistant", { messages: msgs }, "good"), { ip: "1.1.1.1" })).status, 403);
  role = "super_admin";
});
await t("Assistant: owner gets an AI answer", async () => {
  const res = await assistant(req("/api/assistant", { messages: msgs }, "good"), { ip: "1.1.1.1" });
  const lines = (await res.text()).trim().split("\n").map((l) => JSON.parse(l)).filter((e) => e.type !== "start");
  assert.equal(lines.at(-1).type, "done");
});
await t("Assistant: rate limited per visitor", async () => {
  let last;
  for (let i = 0; i < 16; i++) last = await assistant(req("/api/assistant", { messages: msgs }, "good"), { ip: "2.2.2.2" });
  assert.equal(last.status, 429);
});

console.log(`\nAll ${passed} tests passed`);
