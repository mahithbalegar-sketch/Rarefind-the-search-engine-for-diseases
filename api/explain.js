// Vercel function: plain-language explanation with Groq. GROQ_API_KEY required, GROQ_MODEL optional.
import { explainWithGroq, readBody } from "../supabase/functions/_shared/core.js";
export { LANGS, buildMessages, readBody } from "../supabase/functions/_shared/core.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  if (!process.env.GROQ_API_KEY) return res.status(503).json({ error: "The AI explanation is not set up yet" });
  let raw = req.body;
  try { if (typeof raw === "string") raw = JSON.parse(raw || "{}"); } catch { raw = null; }
  const body = readBody(raw);
  if (typeof body === "string") return res.status(400).json({ error: body });
  try {
    res.status(200).json({ text: await explainWithGroq(body, process.env.GROQ_API_KEY, process.env.GROQ_MODEL) });
  } catch {
    res.status(502).json({ error: "The AI explanation could not be created right now" });
  }
}
