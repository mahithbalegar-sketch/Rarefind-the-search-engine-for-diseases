import type { Paper } from "./types";

/** PubMed papers via our /api/pubmed function (key stays on the server). */
export async function pubmed(q: string, signal?: AbortSignal): Promise<{ total: number; papers: (Paper & { pmid: string })[] }> {
  const r = await fetch(`/api/pubmed?q=${encodeURIComponent(q)}`, { signal });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? `PubMed returned an error (HTTP ${r.status})`);
  return j;
}

/** Plain-language explanation of the sourced facts, written by Groq on our /api/explain function. */
export async function explain(name: string, facts: string[], lang: string, signal?: AbortSignal): Promise<string> {
  const r = await fetch("/api/explain", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, facts, lang }), signal });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.text) throw new Error(j.error ?? "The AI explanation could not be created right now");
  return j.text;
}
