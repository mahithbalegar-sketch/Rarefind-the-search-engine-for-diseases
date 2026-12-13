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
