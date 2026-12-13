// Plain-language rewrite of the sourced disease summary with Groq. GROQ_API_KEY (and optional GROQ_MODEL) are Vercel env vars.
export const LANGS = { en: "English", kn: "Kannada", hi: "Hindi", te: "Telugu" };

/** Validates the request body; returns { name, facts, lang } or an error string. */
export function readBody(b) {
  if (!b || typeof b !== "object") return "Invalid request";
  const name = String(b.name ?? "").trim().slice(0, 120);
  const facts = Array.isArray(b.facts) ? b.facts.map((f) => String(f).slice(0, 1200)).slice(0, 12) : [];
  const lang = LANGS[b.lang] ? b.lang : "en";
  if (!name || !facts.length) return "Missing disease facts";
  return { name, facts, lang };
}

export function buildMessages({ name, facts, lang }) {
  return [
    {
      role: "system",
      content:
        "You explain rare-disease facts to families in plain, calm, simple words. Use ONLY the facts given. " +
        "Do not add symptoms, causes, treatments, numbers or advice that are not in the facts. Do not diagnose. " +
        `Write 4 to 6 short sentences in ${LANGS[lang]}. Explain any medical word in everyday language. ` +
        "End with one sentence telling the reader to talk to their doctor.",
    },
    { role: "user", content: `Disease: ${name}\nFacts:\n- ${facts.join("\n- ")}` },
  ];
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  if (!process.env.GROQ_API_KEY) return res.status(503).json({ error: "The AI explanation is not set up yet" });
  const body = readBody(typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body);
  if (typeof body === "string") return res.status(400).json({ error: body });
  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { authorization: `Bearer ${process.env.GROQ_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile", temperature: 0.2, max_tokens: 500, messages: buildMessages(body) }),
      signal: AbortSignal.timeout(20000),
    });
    if (!r.ok) throw new Error(`groq ${r.status}`);
    const j = await r.json();
    const text = j.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("empty");
    res.status(200).json({ text });
  } catch {
    res.status(502).json({ error: "The AI explanation could not be created right now" });
  }
}
