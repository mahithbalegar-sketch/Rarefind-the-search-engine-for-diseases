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

export async function getJson(url: string, signal?: AbortSignal): Promise<any> {
  const r = await fetch(url, { signal });
  if (!r.ok) throw new Error(`Source returned ${r.status}`);
  return r.json();
}
