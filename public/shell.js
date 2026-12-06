// Shared page shell: header, footer, sign-in state, owner-only gates, copy protection and the "Ask Scout" chatbot.
import { supabase, currentUser, myRole, accessToken } from "/auth.js";

export const OWNER = "super_admin";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export { esc };

const NAV = [
  ["/", "Home"],
  ["/app.html", "Find leads"],
  ["/pipeline.html", "Pipeline", true],
  ["/agents.html", "Agents", true],
  ["/how-it-works.html", "How it works"],
];

const LOGO = `<svg width="34" height="34" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c3aed"/><stop offset=".5" stop-color="#2563eb"/><stop offset="1" stop-color="#06b6d4"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#lg)"/><circle cx="29" cy="29" r="13" fill="none" stroke="#fff" stroke-width="5"/><path d="M38 38l11 11" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="29" cy="29" r="4" fill="#a3e635"/></svg>`;

export const session = { user: null, role: null, isOwner: false };

export async function shell({ active = "/", requireAuth = false, ownerOnly = false, chat = false } = {}) {
  session.user = await currentUser();
  session.role = session.user ? await myRole() : null;
  session.isOwner = session.role === OWNER;

  const header = document.createElement("header");
  header.className = "top";
  header.innerHTML = `<div class="wrap">
    <a class="brand" href="/">${LOGO}<span>Scoutly<small>by Signal North</small></span></a>
    <button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav class="nav" id="nav" aria-label="Main">${NAV.map(([href, label, owner]) =>
      `<a href="${href}"${href === active ? ' aria-current="page"' : ""}>${label}${owner && !session.isOwner ? ' <span class="lock" aria-label="owner only">🔒</span>' : ""}</a>`).join("")}</nav>
    <div class="who">${session.user
      ? `<span class="badge ${session.isOwner ? "owner" : ""}">${session.isOwner ? "Owner" : "Viewer"}</span><button class="btn ghost" type="button" id="signout">Sign out</button>`
      : `<a class="btn" href="/login.html?next=${encodeURIComponent(location.pathname)}">Sign in</a>`}</div>
  </div>`;
  document.body.prepend(header);
  const menu = header.querySelector(".menu"), nav = header.querySelector(".nav");
  menu.onclick = () => { const o = nav.classList.toggle("open"); menu.setAttribute("aria-expanded", o); };
  header.querySelector("#signout")?.addEventListener("click", async () => { await supabase.auth.signOut(); location.href = "/"; });

  const foot = document.createElement("footer");
  foot.className = "foot";
  foot.innerHTML = `<div class="wrap"><div><b style="color:#fff;font-family:var(--display);font-size:18px">Scoutly</b><br>Find your next marketing clients in Greater Boston.</div>
    <div>Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> (ODbL)<br>
    Signal North Marketing is a fictional agency · FAU ISM 6427C project · <a href="/resources.html">Resources</a> · <a href="/privacy.html">Privacy</a></div></div>`;
  document.body.append(foot);

  if (!session.isOwner) lockCopying();
  if (chat) mountChat();

  if (requireAuth && !session.user) { location.replace(`/login.html?next=${encodeURIComponent(location.pathname + location.search)}`); return false; }
  if (ownerOnly && !session.isOwner) { showGate(); return false; }
  return true;
}

function showGate() {
  const main = document.querySelector("main");
  main.innerHTML = `<div class="wrap"><div class="card gatecard"><div class="icon">🔒</div>
    <h1 style="font-size:28px">Owner only</h1>
    <p class="state">This part of Scoutly is private. Only the owner can save leads, run the AI agents, export data or change anything.</p>
    <a class="btn" href="/app.html">Browse leads instead</a></div></div>`;
}

// Everyone except the owner can read but not copy, save, print or download.
function lockCopying() {
  document.documentElement.classList.add("locked");
  const isField = (t) => t && (t.closest?.("input,textarea,select,[contenteditable]"));
  const block = (e) => { if (!isField(e.target)) { e.preventDefault(); toast("Copying is turned off on Scoutly."); } };
  ["copy", "cut", "contextmenu", "dragstart"].forEach((ev) => document.addEventListener(ev, block));
  document.addEventListener("selectstart", (e) => { if (!isField(e.target)) e.preventDefault(); });
  document.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && ["c", "x", "s", "p", "u", "a"].includes(k) && !isField(e.target)) { e.preventDefault(); toast("Saving, printing and copying are turned off."); }
  });
}

let toastTimer;
export function toast(text) {
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.append(t); }
  t.textContent = text; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 2200);
}

/* ---------- Ask Scout chatbot ---------- */
// Visitors get instant answers from this FAQ (no AI used). The owner's questions go to the AI in a Netlify Function.
const FAQ = [
  [/tier|startup|local|corporate|enterprise/i, "There are three tiers. Tier 1 is tech companies and startups (first priority). Tier 2 is local businesses around the tech hubs. Tier 3 is corporate offices that outsource tech marketing."],
  [/score|hot|warm|cold|rank/i, "Every lead gets a score from 0 to 100: tier priority, signs the business needs marketing help (for example no website) and how easy it is to reach. 75 and up is Hot, 50 to 74 is Warm, below 50 is Cold."],
  [/area|where|neighbo|kendall|seaport|boston|cambridge|waltham|somerville/i, "You can search Kendall Square, Harvard Square, the Seaport, Downtown Boston, Back Bay, Somerville and Waltham."],
  [/data|source|osm|openstreetmap|real/i, "The businesses are real and come from OpenStreetMap through the free Overpass API. Results are cached for a day so searches stay fast."],
  [/sign|login|log in|account|google|password/i, "Sign in with Google or with email and password. Signed-in viewers can search and read leads. Only the owner can save, export, draft messages or change anything."],
  [/price|cost|pay|free/i, "Scoutly is a course project and free to try. It runs on free services: OpenStreetMap, Supabase and Netlify."],
  [/phone|mobile|install|app|iphone|android/i, "Yes, it works on phones. On iPhone open it in Safari, tap Share, then Add to Home Screen. On Android open it in Chrome and tap Install app."],
  [/agent|ai|claude|built|team/i, "Scoutly was designed and built by a team of 27 AI agents in Claude Code, from product and architecture to security and testing. The owner can keep working with them on the Agents page."],
  [/what is|scoutly|about|how does|מה/i, "Scoutly finds businesses in Greater Boston that are likely to need marketing help, ranks them with a score from 0 to 100, and explains why. It was built for Signal North Marketing, a fictional agency."],
  [/copy|download|export|save/i, "Viewers can read the information but cannot copy, download, print or export it. Only the owner can save and export leads."],
];
function faqAnswer(q) {
  const hit = FAQ.find(([re]) => re.test(q));
  return hit ? hit[1] : "I can help with how Scoutly works: tiers, lead scores, areas, sign-in and installing the app. Try asking one of those!";
}

function mountChat() {
  const fab = document.createElement("button");
  fab.className = "chatfab"; fab.type = "button"; fab.innerHTML = "💬 Ask Scout";
  const box = document.createElement("section");
  box.className = "chatbox"; box.hidden = true; box.setAttribute("aria-label", "Ask Scout chat");
  box.innerHTML = `<div class="chathead"><div><b>Scout</b><span>${session.isOwner ? "AI assistant · owner mode" : "Scoutly assistant · instant answers"}</span></div><button type="button" aria-label="Close chat">✕</button></div>
    <div class="chatlog" aria-live="polite"></div>
    <form class="chatform"><label class="sr" for="chatq">Your question</label><input id="chatq" autocomplete="off" placeholder="Ask about Scoutly…" maxlength="400"><button aria-label="Send">➜</button></form>
    <p class="chatnote">${session.isOwner ? "AI answers can be wrong. Check anything important." : "Answers come from Scoutly's help guide."}</p>`;
  document.body.append(fab, box);
  const log = box.querySelector(".chatlog"), input = box.querySelector("input");
  const history = [];
  const add = (role, text) => { const d = document.createElement("div"); d.className = `bubble ${role === "user" ? "me" : "ai"}`; d.textContent = text; log.append(d); log.scrollTop = 1e9; return d; };
  add("ai", "Hi! I'm Scout. Ask me how Scoutly finds and scores marketing clients.");
  fab.onclick = () => { box.hidden = false; fab.hidden = true; input.focus(); };
  box.querySelector(".chathead button").onclick = () => { box.hidden = true; fab.hidden = false; fab.focus(); };
  box.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    const q = input.value.trim(); if (!q) return;
    input.value = ""; add("user", q); history.push({ role: "user", content: q });
    if (!session.isOwner) { const a = faqAnswer(q); add("ai", a); history.push({ role: "assistant", content: a }); return; }
    const bubble = add("ai", "…");
    try {
      const res = await fetch("/api/assistant", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${await accessToken()}` }, body: JSON.stringify({ messages: history.slice(-8) }) });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Try again in a minute.");
      const reader = res.body.getReader(), dec = new TextDecoder(); let buf = "", text = "";
      for (;;) {
        const { value, done } = await reader.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        let i; while ((i = buf.indexOf("\n")) >= 0) {
          const ev = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
          if (ev.type === "text") { text += ev.text; bubble.textContent = text; log.scrollTop = 1e9; }
          if (ev.type === "error") throw new Error(ev.message);
        }
      }
      history.push({ role: "assistant", content: text });
    } catch (err) { bubble.textContent = faqAnswer(q); }
  };
}

if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
