import { AREAS, TIERS, buildQuery, rank } from "./leads.js";
import { OVERPASS_ENDPOINTS } from "./config.js";
import { shell, session, esc, toast } from "./shell.js";

if (!(await shell({ active: "/app.html", requireAuth: true }))) throw new Error("redirecting to sign in");
const owner = session.isOwner;

const $ = (s) => document.querySelector(s);
const areaSel = $("#area"), tierSel = $("#tier"), list = $("#results"), count = $("#count"), state = $("#state");
let current = [];

for (const [k, a] of Object.entries(AREAS)) areaSel.add(new Option(a.label, k));
for (const [k, t] of Object.entries(TIERS)) tierSel.add(new Option(t.label, k));
const params = new URLSearchParams(location.search);
areaSel.value = params.get("area") || "kendall";
tierSel.value = params.get("tier") || "1";

const CACHE_MS = 24 * 3600 * 1000;
const cacheKey = (a, t) => `lf:${a}:${t}`;
function readCache(a, t, allowStale = false) {
  try {
    const c = JSON.parse(localStorage.getItem(cacheKey(a, t)) || "null");
    if (c && (allowStale || Date.now() - c.at < CACHE_MS)) return c;
  } catch { /* ignore */ }
  return null;
}

async function overpass(query) {
  let lastErr;
  for (const url of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetch(url, { method: "POST", body: new URLSearchParams({ data: query }) });
      if (!res.ok) throw new Error(`status ${res.status}`);
      const data = JSON.parse(await res.text()); // some instances answer errors as HTML
      if (!Array.isArray(data.elements)) throw new Error("bad response");
      return data.elements;
    } catch (e) { lastErr = e; }
  }
  throw lastErr;
}


function render(leads, note = "") {
  current = leads;
  const filter = $("#filter").value.trim().toLowerCase();
  const heat = $("#heat").value;
  // v2 search (Naomi, Leah): drop duplicates, then sort the way the user asked.
  const seen = new Set();
  const unique = leads.filter((l) => { const k = (l.name + "|" + (l.address || "")).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  const reach = (l) => (l.phone ? 1 : 0) + (l.email ? 1 : 0) + (l.website ? 1 : 0);
  const sorter = { score: (a, b) => b.score - a.score || a.name.localeCompare(b.name), name: (a, b) => a.name.localeCompare(b.name), contact: (a, b) => reach(b) - reach(a) || b.score - a.score }[$("#sort").value];
  const shown = [...unique].sort(sorter).filter((l) => (!filter || l.name.toLowerCase().includes(filter) || l.category.includes(filter)) && (!heat || l.heat === heat));
  count.textContent = `${shown.length} leads${note ? " · " + note : ""}`;
  $("#export").hidden = !owner || !shown.length;
  if (!shown.length) {
    list.innerHTML = `<li class="empty">No leads match. Try another area, tier or filter.</li>`;
    return;
  }
  list.innerHTML = shown.map((l, i) => `
    <li class="card lead">
      <div><div class="ring lg ${l.heat.toLowerCase()}" style="--v:${l.score}" aria-label="Lead score ${l.score} of 100"><b>${l.score}</b></div><div style="text-align:center;margin-top:6px"><span class="tag ${l.heat.toLowerCase()}">${l.heat}</span></div></div>
      <div class="info">
        <h3>${esc(l.name)}</h3>
        <p class="meta">${esc(l.category)} · ${esc(AREAS[l.area].label)}${l.address ? " · " + esc(l.address) : ""}</p>
        <p class="links">
          ${l.website ? `<a href="${esc(l.website)}" target="_blank" rel="noopener">Website</a>` : `<span class="gap">No website</span>`}
          ${l.phone ? `<a href="tel:${esc(l.phone)}">${esc(l.phone)}</a>` : ""}
          ${l.email ? `<a href="mailto:${esc(l.email)}">${esc(l.email)}</a>` : ""}
          ${l.lat ? `<a href="https://www.openstreetmap.org/?mlat=${l.lat}&mlon=${l.lon}#map=18/${l.lat}/${l.lon}" target="_blank" rel="noopener">Map</a>` : ""}
        </p>
        <details><summary>Why this score</summary><ul>${l.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></details>
        ${owner ? `<div class="actions">
          <button type="button" data-draft="${i}">✨ Draft first message</button>
          <button type="button" class="ghost" data-save="${i}">＋ Save to pipeline</button>
        </div>` : ""}
        <div class="draft" id="draft-${i}" aria-live="polite"></div>
      </div>
    </li>`).join("");
  list.querySelectorAll("[data-draft]").forEach((b) => (b.onclick = () => draft(shown[+b.dataset.draft], +b.dataset.draft)));
  list.querySelectorAll("[data-save]").forEach((b) => (b.onclick = () => save(shown[+b.dataset.save], b)));
}

async function search() {
  const a = areaSel.value, t = tierSel.value;
  history.replaceState(null, "", `?area=${a}&tier=${t}`);
  const cached = readCache(a, t);
  if (cached) { render(cached.leads, "cached today"); return; }
  state.textContent = "Searching OpenStreetMap…";
  list.innerHTML = "";
  $("#go").disabled = true;
  try {
    const leads = rank(await overpass(buildQuery(a, t)), t, a);
    try { localStorage.setItem(cacheKey(a, t), JSON.stringify({ at: Date.now(), leads })); } catch { /* full */ }
    state.textContent = "";
    render(leads);
  } catch (e) {
    const stale = readCache(a, t, true);
    state.textContent = navigator.onLine
      ? "The map service is busy. Try again in a minute."
      : "You're offline.";
    if (stale) render(stale.leads, "showing your last results");
  } finally { $("#go").disabled = false; }
}

async function authHeader() {
  const { accessToken } = await import("./auth.js");
  const t = await accessToken();
  return t ? { authorization: `Bearer ${t}` } : null;
}

async function draft(lead, i) {
  const box = document.getElementById(`draft-${i}`);
  const h = await authHeader();
  if (!h) { box.textContent = "Sign in again to draft messages."; return; }
  box.textContent = "Rachel is writing…";
  const res = await fetch("/api/outreach", { method: "POST", headers: { "content-type": "application/json", ...h }, body: JSON.stringify({ lead }) });
  if (!res.ok) { box.textContent = (await res.json().catch(() => ({}))).error || "Could not draft right now."; return; }
  let text = "";
  const reader = res.body.getReader(), dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read(); if (done) break;
    buf += dec.decode(value, { stream: true });
    let k; while ((k = buf.indexOf("\n")) >= 0) {
      const ev = JSON.parse(buf.slice(0, k)); buf = buf.slice(k + 1);
      if (ev.type === "text") { text += ev.text; box.innerHTML = `<pre></pre>`; box.firstChild.textContent = text; }
      if (ev.type === "error") box.textContent = ev.message;
    }
  }
}

async function save(lead, btn) {
  const { supabase, currentUser } = await import("./auth.js");
  if (!(await currentUser())) { btn.textContent = "Sign in to save"; return; }
  const { error } = await supabase.from("leads").upsert({
    osm_id: lead.id, name: lead.name, tier: lead.tier, area: lead.area, score: lead.score,
    website: lead.website || null, phone: lead.phone || null, email: lead.email || null, address: lead.address || null,
  }, { onConflict: "owner,osm_id" });
  btn.textContent = error ? "Could not save" : "Saved ✓";
}

function exportCsv() {
  if (!owner) return;
  const cols = ["score", "heat", "name", "category", "area", "address", "website", "phone", "email"];
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [cols.join(","), ...current.map((l) => cols.map((c) => q(c === "area" ? AREAS[l.area]?.label : l[c])).join(","))];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" }));
  a.download = `scoutly-${areaSel.value}-tier${tierSel.value}.csv`; a.click();
  toast("CSV downloaded");
}
$("#export").onclick = exportCsv;
$("#mode").innerHTML = owner ? `<span class="pill" style="background:#fdf2f8;color:#be185d">Owner · full access</span>` : `<span class="pill viewonly">👁 View only · copying and downloads are off</span>`;

$("#search").onsubmit = (e) => { e.preventDefault(); search(); };
$("#filter").oninput = () => render(current);
$("#heat").onchange = () => render(current);
$("#sort").onchange = () => render(current);
search();

