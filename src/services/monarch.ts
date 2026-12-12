import { getJson, type Disease, type Result, type Xref } from "./types";
import { SAMPLE_DISEASES } from "../data/sample";

const API = "https://api-v3.monarchinitiative.org/v3/api";
const MONDO_ID = /^MONDO:\d{7}$/i;

const XREF_URL: Record<string, (n: string) => string> = {
  Orphanet: (n) => `https://www.orpha.net/en/disease/detail/${n}`,
  OMIM: (n) => `https://omim.org/entry/${n}`,
};

export const pretty = (s: string) =>
  s.replace(/_/g, " ").replace(/\b(gard|nord|mondo|omim)\b/gi, (w) => w.toUpperCase()).replace(/^\w/, (c) => c.toUpperCase());

export function toXref(id: string): Xref {
  const [prefix, n] = id.split(":");
  return { id, url: XREF_URL[prefix]?.(n) };
}

const node = (n: any) => ({ id: n.id, name: n.name });

/** Map a Monarch search item or entity to our Disease shape. */
export function mapDisease(x: any): Disease {
  const syns: string[] = x.exact_synonym?.length ? x.exact_synonym : x.synonym ?? [];
  return {
    id: x.id,
    name: x.name,
    description: x.description ?? undefined,
    synonyms: [...new Set(syns)].filter((s) => s.toLowerCase() !== x.name?.toLowerCase()),
    xrefs: (x.xref ?? []).map(toXref),
    listedIn: (x.subsets ?? []).filter((s: string) => s.includes("rare")).map(pretty),
    phenotypes: x.has_phenotype_label ?? undefined,
    phenotypeCount: x.has_phenotype_count ?? undefined,
    genes: x.causal_gene?.map(node),
    parents: x.node_hierarchy?.super_classes?.map(node),
    children: x.node_hierarchy?.sub_classes?.map(node),
    sourceUrl: `https://monarchinitiative.org/${x.id}`,
  };
}

const sampleMatch = (q: string) =>
  SAMPLE_DISEASES.filter((d) => [d.name, d.id, ...d.synonyms].some((s) => s.toLowerCase().includes(q.toLowerCase())));

export async function searchDiseases(q: string, limit = 24, signal?: AbortSignal): Promise<Result<Disease[]>> {
  const t = q.trim();
  try {
    if (MONDO_ID.test(t)) {
      const r = await getDisease(t.toUpperCase(), signal);
      return { data: [r.data], sample: r.sample };
    }
    const j = await getJson(`${API}/search?q=${encodeURIComponent(t || "rare disease")}&category=biolink:Disease&limit=${limit}`, signal);
    return { data: (j.items ?? []).map(mapDisease), sample: false };
  } catch (e) {
    if (signal?.aborted) throw e;
    const data = sampleMatch(t);
    if (!data.length) throw e; // source down and no sample: an error, never "no diseases match"
    return { data, sample: true };
  }
}

export async function getDisease(id: string, signal?: AbortSignal): Promise<Result<Disease>> {
  try {
    return { data: mapDisease(await getJson(`${API}/entity/${encodeURIComponent(id)}`, signal)), sample: false };
  } catch (e) {
    const s = SAMPLE_DISEASES.find((d) => d.id === id);
    if (s && !signal?.aborted) return { data: s, sample: true };
    throw e;
  }
}

/** The name people search by, e.g. "Pompe disease" for "glycogen storage disease II". */
export const commonName = (d: Disease) => d.synonyms.find((s) => /disease|syndrome/i.test(s) && s.length < 40) ?? d.name;
