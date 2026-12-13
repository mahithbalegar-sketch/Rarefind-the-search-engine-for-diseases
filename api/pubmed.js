// PubMed search through NCBI E-utilities. PUBMED_API_KEY (Vercel env var) raises the rate limit; it works without one too.
const EU = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";

export function mapSummary(j) {
  const r = j?.result ?? {};
  return (r.uids ?? []).map((id) => {
    const d = r[id] ?? {};
    const names = (d.authors ?? []).map((a) => a.name);
    return {
      pmid: id,
      title: String(d.title ?? "Untitled").replace(/<[^>]+>/g, ""),
      authors: names.length > 3 ? `${names.slice(0, 3).join(", ")} et al.` : names.join(", ") || "Authors not listed",
      journal: d.fulljournalname || d.source || "",
      year: (d.pubdate ?? "").slice(0, 4),
      url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
    };
  });
}

export default async function handler(req, res) {
  const q = String(req.query.q ?? "").trim().slice(0, 200);
  if (!q) return res.status(400).json({ error: "Missing search term" });
  const key = process.env.PUBMED_API_KEY ? `&api_key=${encodeURIComponent(process.env.PUBMED_API_KEY)}` : "";
  try {
    const s = await fetch(`${EU}/esearch.fcgi?db=pubmed&retmode=json&retmax=6&sort=relevance&term=${encodeURIComponent(q)}${key}`, { signal: AbortSignal.timeout(10000) });
    if (!s.ok) throw new Error(`esearch ${s.status}`);
    const sj = await s.json();
    const ids = sj.esearchresult?.idlist ?? [];
    const total = Number(sj.esearchresult?.count ?? 0);
    if (!ids.length) return res.status(200).json({ total, papers: [] });
    const d = await fetch(`${EU}/esummary.fcgi?db=pubmed&retmode=json&id=${ids.join(",")}${key}`, { signal: AbortSignal.timeout(10000) });
    if (!d.ok) throw new Error(`esummary ${d.status}`);
    res.setHeader("cache-control", "public, s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).json({ total, papers: mapSummary(await d.json()) });
  } catch {
    res.status(502).json({ error: "PubMed did not respond" });
  }
}
