// RareFind · research-search (Supabase Edge Function, Deno)
// POST { "disease": "Pompe disease" }  →  PubMed papers + a short Groq summary of what the research covers.
// Secrets: NCBI_API_KEY (optional, raises the PubMed rate limit), GROQ_API_KEY (required for the summary),
//          GROQ_MODEL (optional), NCBI_EMAIL (optional, NCBI asks tools to identify themselves).
// Auth is unchanged: Supabase verifies the caller's JWT before this code runs (verify_jwt stays on).

const EUTILS = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "llama-3.3-70b-versatile";
const MAX_PAPERS = 8;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type Stage = "input" | "pubmed_search" | "pubmed_summary" | "groq";
class StageError extends Error {
  constructor(public stage: Stage, public publicMessage: string, public detail: string, public status = 502) {
    super(detail);
  }
}

interface Paper { pmid: string; title: string; authors: string; journal: string; year: string; url: string }

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// Never log secrets: strip api_key values from any URL or text before it reaches the logs.
const redact = (s: string) => s.replace(/(api_key=)[^&\s"]+/gi, "$1[redacted]").replace(/(Bearer\s+)[\w.-]+/gi, "$1[redacted]");
const log = (rid: string, stage: string, msg: string, extra: Record<string, unknown> = {}) =>
  console.log(JSON.stringify({ rid, stage, msg: redact(msg), ...JSON.parse(redact(JSON.stringify(extra))) }));

function eutilsUrl(tool: "esearch" | "esummary", params: Record<string, string>, apiKey?: string) {
  const u = new URL(`${EUTILS}/${tool}.fcgi`);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  u.searchParams.set("retmode", "json"); // JSON, so no XML parser is needed (Deno has no DOMParser)
  u.searchParams.set("tool", "RareFind");
  const email = Deno.env.get("NCBI_EMAIL");
  if (email) u.searchParams.set("email", email);
  if (apiKey) u.searchParams.set("api_key", apiKey);
  return u.toString();
}

/** GET an E-utilities JSON endpoint. Retries once without the API key if NCBI rejects the key. */
async function eutils(rid: string, stage: Stage, tool: "esearch" | "esummary", params: Record<string, string>) {
  const key = Deno.env.get("NCBI_API_KEY")?.trim() || undefined;
  for (const useKey of key ? [true, false] : [false]) {
    const url = eutilsUrl(tool, params, useKey ? key : undefined);
    let res: Response;
    try {
      res = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(12000) });
    } catch (e) {
      throw new StageError(stage, "PubMed could not be reached.", `network: ${(e as Error).name}: ${(e as Error).message}`);
    }
    const text = await res.text();
    let body: any = null;
    try { body = JSON.parse(text); } catch { /* NCBI sometimes answers errors as HTML or plain text */ }
    const ncbiError: string | undefined = body?.error ?? body?.esearchresult?.ERROR;
    log(rid, stage, `${tool} responded`, { status: res.status, usedKey: useKey, ncbiError: ncbiError ?? null, bytes: text.length });
    if (useKey && (res.status === 400 || res.status === 401 || res.status === 403) && /api.?key/i.test(ncbiError ?? text)) {
      log(rid, stage, "NCBI rejected NCBI_API_KEY; retrying without it. Check the secret value.");
      continue;
    }
    if (res.status === 429) throw new StageError(stage, "PubMed is limiting requests. Wait a moment and try again.", `429 rate limited`, 503);
    if (!res.ok) throw new StageError(stage, "PubMed returned an error.", `HTTP ${res.status}: ${text.slice(0, 300)}`);
    if (!body) throw new StageError(stage, "PubMed returned an unreadable response.", `non-JSON body: ${text.slice(0, 300)}`);
    if (ncbiError) throw new StageError(stage, "PubMed rejected the search.", `NCBI error: ${ncbiError}`);
    return body;
  }
  throw new StageError(stage, "PubMed could not be reached.", "no attempt succeeded");
}

async function searchPubMed(rid: string, disease: string): Promise<{ total: number; papers: Paper[] }> {
  const term = `"${disease}"[Title/Abstract] OR "${disease}"[MeSH Terms]`;
  const s = await eutils(rid, "pubmed_search", "esearch", { db: "pubmed", term, retmax: String(MAX_PAPERS), sort: "relevance" });
  const ids: string[] = s?.esearchresult?.idlist ?? [];
  const total = Number(s?.esearchresult?.count ?? 0);
  log(rid, "pubmed_search", "ids found", { total, returned: ids.length });
  if (!ids.length) return { total, papers: [] };

  const d = await eutils(rid, "pubmed_summary", "esummary", { db: "pubmed", id: ids.join(",") });
  const r = d?.result ?? {};
  const papers: Paper[] = (r.uids ?? ids).filter((id: string) => r[id] && !r[id].error).map((id: string) => {
    const p = r[id];
    const names: string[] = (p.authors ?? []).map((a: { name: string }) => a.name);
    return {
      pmid: id,
      title: String(p.title ?? "Untitled").replace(/<[^>]+>/g, ""),
      authors: names.length > 3 ? `${names.slice(0, 3).join(", ")} et al.` : names.join(", ") || "Authors not listed",
      journal: p.fulljournalname || p.source || "",
      year: String(p.pubdate ?? "").slice(0, 4),
      url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
    };
  });
  log(rid, "pubmed_summary", "papers mapped", { papers: papers.length });
  return { total, papers };
}

async function summarise(rid: string, disease: string, papers: Paper[]): Promise<string> {
  const key = Deno.env.get("GROQ_API_KEY")?.trim();
  if (!key) throw new StageError("groq", "The AI summary is not set up.", "GROQ_API_KEY is missing", 503);
  const model = Deno.env.get("GROQ_MODEL")?.trim() || DEFAULT_MODEL;
  const list = papers.map((p, i) => `${i + 1}. ${p.title} (${p.journal}, ${p.year})`).join("\n");
  let res: Response;
  try {
    res = await fetch(GROQ_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 350,
        messages: [
          { role: "system", content: "You summarise what a list of research paper titles is about, for families and clinicians. Use only the titles given. Do not give medical advice or claim results the titles do not state. 3 to 4 plain sentences." },
          { role: "user", content: `Disease: ${disease}\nPapers:\n${list}` },
        ],
      }),
      signal: AbortSignal.timeout(20000),
    });
  } catch (e) {
    throw new StageError("groq", "The AI summary could not be reached.", `network: ${(e as Error).name}: ${(e as Error).message}`);
  }
  const text = await res.text();
  let body: any = null;
  try { body = JSON.parse(text); } catch { /* keep text for the log */ }
  log(rid, "groq", "responded", { status: res.status, model, groqError: body?.error?.message ?? null, groqCode: body?.error?.code ?? null });
  if (res.status === 401) throw new StageError("groq", "The AI summary is not set up correctly.", "401: GROQ_API_KEY rejected");
  if (res.status === 404 || body?.error?.code === "model_not_found" || body?.error?.code === "model_decommissioned")
    throw new StageError("groq", "The AI model is unavailable.", `model "${model}" unavailable: ${body?.error?.message ?? res.status}. Set GROQ_MODEL to a current model.`);
  if (res.status === 429) throw new StageError("groq", "The AI is busy. Try again in a moment.", "429 rate limited", 503);
  if (!res.ok) throw new StageError("groq", "The AI summary failed.", `HTTP ${res.status}: ${(body?.error?.message ?? text).slice(0, 300)}`);
  const out = body?.choices?.[0]?.message?.content?.trim();
  if (!out) throw new StageError("groq", "The AI returned an empty summary.", "no choices[0].message.content");
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const rid = crypto.randomUUID().slice(0, 8);
  try {
    if (req.method !== "POST") throw new StageError("input", "Use POST.", `method ${req.method}`, 405);
    const raw = await req.json().catch(() => null);
    const disease = typeof raw?.disease === "string" ? raw.disease.trim().replace(/["\[\]]/g, "").slice(0, 120) : "";
    if (!disease) throw new StageError("input", 'Send JSON like { "disease": "Pompe disease" }.', "missing disease", 400);
    log(rid, "input", "request", { disease });

    const { total, papers } = await searchPubMed(rid, disease);

    // PubMed results are returned even if the AI summary fails, so the evidence is never lost.
    let summary: string | null = null, summaryError: { stage: Stage; message: string } | null = null;
    if (papers.length) {
      try { summary = await summarise(rid, disease, papers); }
      catch (e) {
        const se = e instanceof StageError ? e : new StageError("groq", "The AI summary failed.", String(e));
        log(rid, se.stage, "failed", { detail: se.detail });
        summaryError = { stage: se.stage, message: se.publicMessage };
      }
    }
    return json({ disease, total, papers, summary, summaryError, sources: ["PubMed (NCBI E-utilities)", summary ? "Groq LLM" : null].filter(Boolean), requestId: rid });
  } catch (e) {
    const se = e instanceof StageError ? e : new StageError("pubmed_search", "Research search failed.", String(e));
    log(rid, se.stage, "failed", { detail: se.detail });
    return json({ error: se.publicMessage, stage: se.stage, requestId: rid }, se.status);
  }
});
