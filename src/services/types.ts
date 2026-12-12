export interface Xref { id: string; url?: string }

export interface Disease {
  id: string; // MONDO identifier
  name: string;
  description?: string;
  synonyms: string[];
  xrefs: Xref[];
  listedIn: string[]; // curated subsets, e.g. "Orphanet rare"
  phenotypes?: string[];
  phenotypeCount?: number;
  genes?: { id: string; name: string }[];
  parents?: { id: string; name: string }[];
  children?: { id: string; name: string }[];
  sourceUrl: string;
}

export interface Paper {
  id: string;
  title: string;
  authors: string;
  journal?: string;
  year?: number;
  date?: string;
  abstract?: string;
  url: string;
  source: string; // Europe PMC source code: MED, PMC, PPR...
}

export interface Study {
  id: string;
  title: string;
  status?: string;
  phase?: string;
  start?: string;
  url: string;
}

/** Live results, or labelled sample data when the live source failed. */
export interface Result<T> { data: T; sample: boolean }

const NAMES: Record<string, string> = {
  "api-v3.monarchinitiative.org": "Monarch Initiative",
  "www.ebi.ac.uk": "Europe PMC",
  "clinicaltrials.gov": "ClinicalTrials.gov",
};
export const sourceName = (url: string) => NAMES[new URL(url).host] ?? new URL(url).host;

const cache = new Map<string, unknown>(); // successful responses only; shortcut: per-tab memory, fine for a demo session

async function fetchJson(url: string, signal: AbortSignal): Promise<any> {
  const r = await fetch(url, { signal });
  if (!r.ok) {
    const name = sourceName(url.startsWith("/") ? new URL(url, location.href).searchParams.get("url")! : url);
    throw new Error(r.status === 429 ? `${name} is limiting requests right now; wait a moment and try again` : `${name} returned an error (HTTP ${r.status})`);
  }
  return r.json();
}

/**
 * GET JSON from a public API: direct from the browser first; if the browser blocks it
 * (network or CORS error), retry through our own /api/proxy on Vercel. 15 s time limit.
 */
export async function getJson(url: string, signal?: AbortSignal): Promise<any> {
  if (cache.has(url)) return cache.get(url);
  const sig = signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000);
  let data;
  try {
    data = await fetchJson(url, sig);
  } catch (e: any) {
    if (signal?.aborted) throw e;
    if (e?.name === "TimeoutError") throw new Error(`${sourceName(url)} took too long to respond`);
    if (!(e instanceof TypeError)) throw e; // HTTP errors are real answers; only network/CORS failures retry
    try {
      data = await fetchJson(`/api/proxy?url=${encodeURIComponent(url)}`, sig);
    } catch {
      if (signal?.aborted) throw e;
      throw new Error(`Couldn't reach ${sourceName(url)}. The network or this page's environment blocked the request`);
    }
  }
  cache.set(url, data);
  return data;
}
