import { mountAuth, myRole, accessToken } from "/auth.js";

const $ = (s) => document.querySelector(s);
let team = [], selected = "orchestrator", history = {};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function api(path, body, onText) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${await accessToken()}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `Error ${res.status}`);
  if (!onText) return res.json();
  const reader = res.body.getReader(), dec = new TextDecoder();
  let buf = "", full = "", model = "";
  for (;;) {
    const { value, done } = await reader.read(); if (done) break;
    buf += dec.decode(value, { stream: true });
    let i; while ((i = buf.indexOf("\n")) >= 0) {
      const ev = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
      if (ev.type === "text") { full += ev.text; onText(full); }
      if (ev.type === "done") model = ev.model;
      if (ev.type === "error") throw new Error(ev.message);
    }
  }
  return { text: full, model };
}

// Minimal line diff (LCS) for the review step.
export function diffLines(a, b) {
  const A = a.split("\n"), B = b.split("\n"), n = A.length, m = B.length;
  if (n * m > 4_000_000) return B.map((l) => ({ t: "+", l }));
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) { out.push({ t: " ", l: A[i] }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) out.push({ t: "-", l: A[i++] });
    else out.push({ t: "+", l: B[j++] });
  }
  while (i < n) out.push({ t: "-", l: A[i++] });
  while (j < m) out.push({ t: "+", l: B[j++] });
  // keep changes with 2 lines of context
  const keep = out.map((x, k) => x.t !== " " || out.slice(Math.max(0, k - 2), k + 3).some((y) => y.t !== " "));
  return out.filter((_, k) => keep[k]);
}

function renderList() {
  $("#agentlist").innerHTML = team.map((a) => `<button type="button" role="listitem" aria-pressed="${a.name === selected}" data-a="${a.name}">${esc(a.persona)} <small>${esc(a.title)}</small><small><span class="pill">${a.model}</span></small></button>`).join("");
  $("#agentlist").querySelectorAll("button").forEach((b) => (b.onclick = () => { selected = b.dataset.a; renderList(); renderChat(); $("#proposal").innerHTML = ""; }));
}

function renderChat() {
  const a = team.find((x) => x.name === selected);
  $("#who").innerHTML = `<h2 style="margin:0">${esc(a.persona)} <span class="pill">${a.model}</span></h2><p class="state" style="margin:4px 0">${esc(a.title)} · ${esc(a.voice)}</p><p class="state" style="margin:0;font-size:13px">Knowledge: ${a.knowledge.map(esc).join(", ")}</p>`;
  $("#msgs").innerHTML = (history[selected] || []).map((m) => `<div class="bubble ${m.role === "user" ? "me" : "ai"}">${esc(m.content)}</div>`).join("");
  $("#msgs").scrollTop = 1e9;
}

async function ask(q, mode) {
  const h = (history[selected] ||= []);
  h.push({ role: "user", content: q });
  h.push({ role: "assistant", content: "…" });
  renderChat();
  const messages = h.slice(0, -1).filter((m) => m.content !== "…");
  try {
    if (mode === "propose") {
      const r = await api("/api/propose", { agent: selected, messages }, (t) => { h[h.length - 1].content = "Drafting a change…\n\n" + t.slice(-400); renderChat(); });
      let plan;
      try { plan = JSON.parse(r.text.slice(r.text.indexOf("{"), r.text.lastIndexOf("}") + 1)); } catch { throw new Error("The agent didn't return a valid change. Try rephrasing."); }
      h[h.length - 1].content = `Proposed change: ${plan.summary || ""}\n(${r.model})`;
      renderChat();
      await showProposal(plan);
    } else {
      const r = await api("/api/agents", { agent: selected, messages }, (t) => { h[h.length - 1].content = t; renderChat(); });
      h[h.length - 1].content = r.text + `\n\n— ${r.model}`;
      renderChat();
    }
  } catch (e) { h[h.length - 1].content = "⚠️ " + e.message; renderChat(); }
}

async function showProposal(plan) {
  const box = $("#proposal");
  const files = (plan.files || []).slice(0, 5);
  if (!files.length) { box.innerHTML = `<p class="state">No file changes proposed.</p>`; return; }
  const parts = await Promise.all(files.map(async (f) => {
    let old = "";
    try { const r = await fetch("/" + f.path.replace(/^public\//, ""), { cache: "no-store" }); if (r.ok && f.path.startsWith("public/")) old = await r.text(); } catch { /* new file */ }
    const d = diffLines(old, f.content).map((x) => `<span class="${x.t === "+" ? "add" : x.t === "-" ? "del" : ""}">${x.t} ${esc(x.l)}</span>`).join("\n");
    return `<h3 style="margin:10px 0 4px;font-size:15px">${esc(f.path)}</h3><div class="diff">${d}</div>`;
  }));
  box.innerHTML = `<div class="card notice"><b>Review the change</b><p class="state">${esc(plan.summary || "")}</p>${parts.join("")}
    <div class="row" style="margin-top:10px"><button id="approve">Approve and commit</button><button class="ghost" id="reject">Reject</button></div><p id="aprmsg" class="msg" role="status"></p></div>`;
  $("#reject").onclick = () => (box.innerHTML = "");
  $("#approve").onclick = async () => {
    $("#approve").disabled = true; $("#aprmsg").textContent = "Committing to GitHub…";
    try {
      const r = await api("/api/approve", { summary: plan.summary, files });
      $("#aprmsg").innerHTML = `Committed ${r.files.length} file(s) to <b>${esc(r.branch)}</b>. <a href="${esc(r.commitUrl)}" target="_blank" rel="noopener">See the commit</a> · Netlify is building <a href="${esc(r.previewUrl)}" target="_blank" rel="noopener">the preview</a> (about a minute).`;
    } catch (e) { $("#aprmsg").textContent = "⚠️ " + e.message; $("#approve").disabled = false; }
  };
}

async function refresh() {
  const role = await myRole();
  const gate = $("#gate"), con = $("#console");
  if (!role) { gate.hidden = true; con.hidden = true; return; }
  if (role !== "super_admin") {
    gate.hidden = false; con.hidden = true;
    gate.innerHTML = `<b>No access.</b> Your account is a regular user. Only the super admin can talk to the agents or approve changes. (Owner: run <code>supabase/manual/promote-super-admin.sql</code> once.)`;
    return;
  }
  gate.hidden = true; con.hidden = false;
  if (!team.length) team = await (await fetch("/agents.json")).json();
  renderList(); renderChat();
}

$("#ask").onsubmit = (e) => {
  e.preventDefault();
  const q = $("#q").value.trim(); if (!q) return;
  $("#q").value = "";
  ask(q, e.submitter?.value || "chat");
};
mountAuth($("#auth"), refresh);
refresh();
