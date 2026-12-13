import type { Paper } from "./types";

// Supabase Edge Functions when VITE_SUPABASE_URL is set at build time; otherwise the Vercel functions in /api.
const SB = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined; // public by design; secrets stay in Supabase
const base = SB ? `${SB.replace(/\/$/, "")}/functions/v1` : "/api";
const auth: Record<string, string> = SB && ANON ? { authorization: `Bearer ${ANON}`, apikey: ANON } : {};

/** PubMed papers via our /api/pubmed function (key stays on the server). */
export async function pubmed(q: string, signal?: AbortSignal): Promise<{ total: number; papers: (Paper & { pmid: string })[] }> {
  const r = await fetch(`${base}/pubmed?q=${encodeURIComponent(q)}`, { signal, headers: auth });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? `PubMed returned an error (HTTP ${r.status})`);
  return j;
}

/** Plain-language explanation of the sourced facts, written by Groq on our /api/explain function. */
export async function explain(name: string, facts: string[], lang: string, signal?: AbortSignal): Promise<string> {
  const r = await fetch(`${base}/explain`, { method: "POST", headers: { "content-type": "application/json", ...auth }, body: JSON.stringify({ name, facts, lang }), signal });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.text) throw new Error(j.error ?? "The AI explanation could not be created right now");
  return j.text;
}

// research-search lives on the team's Supabase project. The URL is public; the anon key is public by design and only
// identifies the project (JWT verification stays on). GROQ/NCBI keys never leave Supabase.
const RS_URL = `${(SB || "https://uojqijfpqxzjbevdfqep.supabase.co").replace(/\/$/, "")}/functions/v1/research-search`;

export interface ResearchResult {
  disease: string;
  total: number;
  papers: { pmid: string; title: string; authors: string; journal: string; year: string; url: string }[];
  summary: string | null;
  summaryError: string | null;
  requestId?: string;
}

/** PubMed papers + Groq overview from the research-search Edge Function. */
export async function researchSearch(disease: string, signal?: AbortSignal): Promise<ResearchResult> {
  if (!ANON) throw new Error("RareFind isn't connected to its research service yet (the Supabase anon key is not set)");
  let r: Response;
  try {
    r = await fetch(RS_URL, { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${ANON}`, apikey: ANON }, body: JSON.stringify({ disease }), signal });
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new Error("Couldn't reach the research service. Check your connection and try again");
  }
  const j = await r.json().catch(() => ({}));
  const ref = j.requestId ? ` (ref ${j.requestId})` : "";
  if (r.status === 401 || r.status === 403) throw new Error(`The research service refused the request${ref}`);
  if (!r.ok || j.success === false) throw new Error(`${j.error ?? `The research search failed (HTTP ${r.status})`}${ref}`);
  const se = j.summaryError;
  return {
    disease: j.disease ?? disease,
    total: Number(j.total ?? 0),
    papers: Array.isArray(j.papers) ? j.papers.filter((p: any) => p?.pmid && p?.title) : [],
    summary: typeof j.summary === "string" && j.summary.trim() ? j.summary : null,
    summaryError: se ? (typeof se === "string" ? se : se.message ?? "The AI overview is unavailable") : null,
    requestId: j.requestId,
  };
}
