// Supabase Edge Function: plain-language explanation with Groq. Secret GROQ_API_KEY required, GROQ_MODEL optional.
import { explainWithGroq, readBody } from "../_shared/core.js";
import { cors, json } from "../_shared/http.js";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const key = Deno.env.get("GROQ_API_KEY");
  if (!key) return json({ error: "The AI explanation is not set up yet" }, 503);
  const body = readBody(await req.json().catch(() => null));
  if (typeof body === "string") return json({ error: body }, 400);
  try {
    return json({ text: await explainWithGroq(body, key, Deno.env.get("GROQ_MODEL")) });
  } catch {
    return json({ error: "The AI explanation could not be created right now" }, 502);
  }
});
