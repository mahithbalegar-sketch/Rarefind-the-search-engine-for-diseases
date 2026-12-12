// Vercel serverless fallback for APIs that refuse browser (CORS) requests.
// Only the three RareFind data sources are allowed, so this is not an open proxy.
export const ALLOWED_HOSTS = new Set(["api-v3.monarchinitiative.org", "www.ebi.ac.uk", "clinicaltrials.gov"]);

export function allowedUrl(raw) {
  try {
    const u = new URL(raw);
    return u.protocol === "https:" && ALLOWED_HOSTS.has(u.host) ? u : null;
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  const u = allowedUrl(req.query.url);
  if (!u) return res.status(400).json({ error: "URL not allowed" });
  try {
    const r = await fetch(u, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(12000) });
    res.setHeader("content-type", "application/json");
    if (r.ok) res.setHeader("cache-control", "public, s-maxage=3600, stale-while-revalidate=86400");
    res.status(r.status).send(await r.text());
  } catch {
    res.status(502).json({ error: "Upstream source unreachable" });
  }
}
