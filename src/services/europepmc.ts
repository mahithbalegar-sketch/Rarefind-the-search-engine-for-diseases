import { getJson, type Paper } from "./types";

const API = "https://www.ebi.ac.uk/europepmc/webservices/rest/search";

export const SOURCES: Record<string, string> = { MED: "PubMed", PMC: "PubMed Central", PPR: "Preprints" };

export interface PaperQuery { q: string; from?: number; to?: number; source?: string; newest?: boolean; size?: number }

export function buildQuery({ q, from, to, source }: PaperQuery): string {
  let s = `(${q.trim() || "rare disease"})`;
  if (from || to) s += ` AND PUB_YEAR:[${from ?? 1900} TO ${to ?? new Date().getFullYear()}]`;
  if (source) s += ` AND SRC:${source}`;
  return s;
}

export function mapPaper(r: any): Paper {
  return {
    id: `${r.source}-${r.id}`,
    title: String(r.title ?? "Untitled").replace(/<[^>]+>/g, ""),
    authors: r.authorString ?? "Authors not listed",
    journal: r.journalInfo?.journal?.title ?? r.bookOrReportDetails?.publisher,
    year: r.pubYear ? Number(r.pubYear) : undefined,
    date: r.firstPublicationDate,
    abstract: r.abstractText?.replace(/<[^>]+>/g, ""),
    url: r.doi ? `https://doi.org/${r.doi}` : `https://europepmc.org/article/${r.source}/${r.id}`,
    source: r.source,
  };
}

export async function searchPapers(p: PaperQuery, signal?: AbortSignal): Promise<{ total: number; papers: Paper[] }> {
  const sort = p.newest ? "&sort=P_PDATE_D%20desc" : "";
  const j = await getJson(`${API}?query=${encodeURIComponent(buildQuery(p))}&format=json&resultType=core&pageSize=${p.size ?? 10}${sort}`, signal);
  return { total: j.hitCount ?? 0, papers: (j.resultList?.result ?? []).map(mapPaper) };
}

/** Papers matching the query with an author affiliation mentioning each country. null = count unavailable, never 0. */
export async function countByCountry(q: string, countries: string[], signal?: AbortSignal): Promise<Record<string, number | null>> {
  const out: Record<string, number | null> = {};
  for (let i = 0; i < countries.length; i += 5) { // 5 at a time to stay under Europe PMC's rate limit
    await Promise.all(countries.slice(i, i + 5).map((c) =>
      getJson(`${API}?query=${encodeURIComponent(`(${q}) AND AFF:"${c}"`)}&format=json&resultType=idlist&pageSize=1`, signal)
        .then((j) => { out[c] = typeof j.hitCount === "number" ? j.hitCount : null; })
        .catch(() => { if (signal?.aborted) throw new DOMException("aborted", "AbortError"); out[c] = null; }),
    ));
  }
  return out;
}
