// Build step (no npm dependencies): reads .claude/agents, .claude/skills, knowledge/ and docs/, and writes
//   public/agents.json                          → browser: names, roles, models, personalities (no prompts)
//   netlify/lib/generated/team-server.json      → functions: full system prompts + research
//   netlify/lib/generated/editable-files.json   → functions: current files agents may propose changes to
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rd = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const walk = (d, b = d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name), b) : [path.relative(b, path.join(d, e.name)).split(path.sep).join("/")]).sort();

function front(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {}, content: text };
  const data = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^(\w[\w-]*):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if (v.startsWith("[")) v = v.slice(1, -1).split(",").map((s) => s.trim()).filter(Boolean);
    else v = v.replace(/^"(.*)"$/, "$1");
    data[kv[1]] = v;
  }
  return { data, content: m[2] };
}

const research = fs.readdirSync(path.join(ROOT, "docs")).filter((f) => f.endsWith(".md")).sort()
  .map((f) => `<document path="docs/${f}">\n${rd("docs", f).trim()}\n</document>`).join("\n\n");

const NOTE = `## Running in the live Agents page\n\nYou are answering inside the deployed LeadFinder app. You have no tools; your skills, knowledge folder and the research pack are included below — cite them by path. Keep answers under about 300 words unless asked.`;
const pub = [], server = {};
for (const f of fs.readdirSync(path.join(ROOT, ".claude", "agents")).filter((x) => x.endsWith(".md")).sort()) {
  const { data, content } = front(rd(".claude", "agents", f));
  const name = data.name;
  const persona = (content.match(/Your name is \*\*(.+?)\*\*/) || [])[1] || name;
  const title = (content.match(/^# (.+)$/m) || [])[1] || name;
  const voice = (content.match(/- \*\*Voice:\*\* (.+)/) || [])[1] || "";
  const skills = (data.skills || []).map((s) => `<skill name="${s}">\n${front(rd(".claude", "skills", s, "SKILL.md")).content.trim()}\n</skill>`);
  const kdir = path.join(ROOT, "knowledge", name);
  const kfiles = fs.existsSync(kdir) ? walk(kdir) : [];
  const knowledge = kfiles.map((k) => `<document path="knowledge/${name}/${k}">\n${fs.readFileSync(path.join(kdir, k), "utf8").trim()}\n</document>`);
  server[name] = { persona, title, model: data.model || "sonnet", system: [content.trim(), NOTE, "## Your skills", ...skills, "## Your knowledge folder", ...knowledge].join("\n\n") };
  pub.push({ name, persona, title, model: data.model || "sonnet", voice, description: data.description, knowledge: kfiles });
}
const order = ["orchestrator", "agent-builder"];
pub.sort((a, b) => (order.indexOf(b.name) - order.indexOf(a.name)) || a.persona.localeCompare(b.persona));

const editable = {};
for (const f of ["public/index.html", "public/styles.css", "public/app.js", "public/leads.js", "public/how-it-works.html"]) editable[f] = rd(f);

const out = (rel, obj) => { const p = path.join(ROOT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(obj)); return `${rel} ${Math.round(fs.statSync(p).size / 1024)} KB`; };
console.log([out("public/agents.json", pub), out("netlify/lib/generated/team-server.json", { research, agents: server }), out("netlify/lib/generated/editable-files.json", editable)].join("\n"), `\n${pub.length} agents`);
