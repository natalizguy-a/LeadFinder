// Server-side only. Calls Claude (ANTHROPIC_API_KEY) or, as a free option, Gemini (GEMINI_API_KEY).
// Keys live in Netlify environment variables and never reach the browser.
import team from "./generated/team-server.json" with { type: "json" };

export const AGENTS = team.agents;
const RESEARCH = `# LeadFinder research pack (docs/)\n\n${team.research}`;

const CLAUDE_MODELS = {
  opus: process.env.MODEL_OPUS || "claude-opus-5-5",
  sonnet: process.env.MODEL_SONNET || "claude-sonnet-5-5",
  haiku: process.env.MODEL_HAIKU || "claude-haiku-5-5",
};
const GEMINI_MODELS = (process.env.GEMINI_MODEL || "gemini-3.5-flash-lite,gemini-3.8-flash,gemini-flash-latest").split(",").map((s) => s.trim());
const GEMINI_MODEL = GEMINI_MODELS[0];

export function provider() {
  if (process.env.ANTHROPIC_API_KEY) return "claude";
  if (process.env.GEMINI_API_KEY) return "gemini";
  return null;
}

export function modelLabel(agent) {
  const tier = AGENTS[agent]?.model || "sonnet";
  return provider() === "gemini" ? `${GEMINI_MODEL} (stands in for ${tier})` : CLAUDE_MODELS[tier];
}

export function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
}

export async function readJson(req) {
  if (req.method !== "POST") return { error: json(405, { error: "Use POST." }) };
  if (!provider()) return { error: json(500, { error: "No AI key is set. In Netlify add ANTHROPIC_API_KEY or GEMINI_API_KEY, then redeploy." }) };
  try { return { body: await req.json() }; } catch { return { error: json(400, { error: "Body must be JSON." }) }; }
}

export function cleanMessages(messages) {
  if (!Array.isArray(messages) || !messages.length || messages.length > 30) return null;
  const out = [];
  for (const m of messages) {
    if (!m || !["user", "assistant"].includes(m.role) || typeof m.content !== "string") return null;
    const c = m.content.trim().slice(0, 20000);
    if (c) out.push({ role: m.role, content: c });
  }
  if (!out.length || out[0].role !== "user" || out.at(-1).role !== "user") return null;
  return out;
}

function systemText(agent, extra = "", system) {
  if (system) return system;
  return `${RESEARCH}\n\n---\n\n${AGENTS[agent].system}${extra}`;
}

// Parse a server-sent-events stream and yield the data payloads.
async function* sse(res) {
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (line.startsWith("data:")) yield line.slice(5).trim();
    }
  }
}

async function apiError(res) {
  const t = await res.text().catch(() => "");
  if (res.status === 401 || res.status === 403) return "The API key was rejected. Check the key in Netlify.";
  if (res.status === 429) return "Rate limit or quota reached. Wait a minute and try again.";
  return `AI API error ${res.status}: ${t.slice(0, 300)}`;
}

// Yields text chunks for one agent answer.
export async function* generate({ agent, messages, extraSystem = "", maxTokens = 1800, system }) {
  if (provider() === "claude") {
    const tier = AGENTS[agent]?.model || "sonnet";
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: CLAUDE_MODELS[tier], max_tokens: maxTokens, stream: true,
        system: [{ type: "text", text: systemText(agent, extraSystem, system), cache_control: { type: "ephemeral" } }],
        messages,
      }),
    });
    if (!res.ok) {
      const err = await apiError(res);
      // Free fallback: a rejected or unfunded Claude key falls back to Gemini when its key is set.
      if (!process.env.GEMINI_API_KEY) throw new Error(err);
      console.log(`claude -> ${res.status}; falling back to Gemini`);
    } else {
    for await (const d of sse(res)) {
      try {
        const ev = JSON.parse(d);
        if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta") yield ev.delta.text;
        if (ev.type === "error") throw new Error(ev.error?.message || "stream error");
      } catch (e) { if (e.message !== "Unexpected end of JSON input" && !(e instanceof SyntaxError)) throw e; }
    }
    return;
    }
  }
  // Try each Gemini model in order; fall back if a model is unavailable or over its free quota.
  let res, lastErr;
  const t0 = Date.now();
  for (const model of GEMINI_MODELS) {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemText(agent, extraSystem, system) }] },
        contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
        generationConfig: {
          maxOutputTokens: maxTokens * 2,
          // Keep "thinking" short so answers start within Netlify's function time limit.
          ...(model.startsWith("gemini-3") ? { thinkingConfig: { thinkingLevel: "low" } } : {}),
        },
      }),
      signal: AbortSignal.timeout(22000),
    });
    console.log(`gemini ${model} -> ${res.status} in ${Date.now() - t0}ms`);
    if (res.ok) break;
    lastErr = await apiError(res);
    if (![400, 404, 429, 500, 503].includes(res.status)) break;
  }
  if (!res.ok) throw new Error(lastErr);
  for await (const d of sse(res)) {
    try {
      const ev = JSON.parse(d);
      const t = ev.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
      if (t) yield t;
    } catch { /* ignore partial */ }
  }
}

// Stream an agent's answer to the browser as newline-delimited JSON.
export function streamResponse(opts) {
  const enc = new TextEncoder();
  const body = new ReadableStream({
    async start(c) {
      const send = (o) => c.enqueue(enc.encode(JSON.stringify(o) + "\n"));
      send({ type: "start" }); // open the stream right away
      try {
        for await (const t of generate(opts)) send({ type: "text", text: t });
        send({ type: "done", model: modelLabel(opts.agent) });
      } catch (e) {
        console.log("AI error:", e?.name, e?.message);
        send({ type: "error", message: e?.name === "TimeoutError" ? "The AI took too long to answer. Please try again." : (e.message || String(e)) });
      } finally { c.close(); }
    },
  });
  return new Response(body, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
}

export async function complete(opts) {
  let out = "";
  for await (const t of generate(opts)) out += t;
  return out;
}
