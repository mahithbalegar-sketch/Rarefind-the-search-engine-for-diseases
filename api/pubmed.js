// Vercel function: PubMed search. PUBMED_API_KEY (env var) is optional and raises the rate limit.
import { searchPubmed } from "../supabase/functions/_shared/core.js";
export { mapSummary } from "../supabase/functions/_shared/core.js";

export default async function handler(req, res) {
  const q = String(req.query.q ?? "").trim().slice(0, 200);
  if (!q) return res.status(400).json({ error: "Missing search term" });
  try {
    const out = await searchPubmed(q, process.env.PUBMED_API_KEY);
    res.setHeader("cache-control", "public, s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).json(out);
  } catch {
    res.status(502).json({ error: "PubMed did not respond" });
  }
}
