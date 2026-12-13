// Supabase Edge Function: PubMed search. Secret PUBMED_API_KEY is optional.
import { searchPubmed } from "../_shared/core.js";
import { cors, json } from "../_shared/http.js";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 200);
  if (!q) return json({ error: "Missing search term" }, 400);
  try {
    return json(await searchPubmed(q, Deno.env.get("PUBMED_API_KEY")), 200, { "cache-control": "public, max-age=3600" });
  } catch {
    return json({ error: "PubMed did not respond" }, 502);
  }
});
