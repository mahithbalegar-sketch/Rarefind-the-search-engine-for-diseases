// Shared by the Vercel functions (api/) and the Supabase Edge Functions (supabase/functions/).
export const EU = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";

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

export const LANGS = { en: "English", kn: "Kannada", hi: "Hindi", te: "Telugu" };

/** Validates the request body; returns { name, facts, lang } or an error string. */
export function readBody(b) {
  if (!b || typeof b !== "object") return "Invalid request";
  const name = String(b.name ?? "").trim().slice(0, 120);
  const facts = Array.isArray(b.facts) ? b.facts.map((f) => String(f).slice(0, 1200)).slice(0, 12) : [];
  const lang = LANGS[b.lang] ? b.lang : "en";
  if (!name || !facts.length) return "Missing disease facts";
  return { name, facts, lang };
}

export function buildMessages({ name, facts, lang }) {
  return [
    {
      role: "system",
      content:
        "You explain rare-disease facts to families in plain, calm, simple words. Use ONLY the facts given. " +
        "Do not add symptoms, causes, treatments, numbers or advice that are not in the facts. Do not diagnose. " +
        `Write 4 to 6 short sentences in ${LANGS[lang]}. Explain any medical word in everyday language. ` +
        "End with one sentence telling the reader to talk to their doctor.",
    },
    { role: "user", content: `Disease: ${name}\nFacts:\n- ${facts.join("\n- ")}` },
  ];
}

/** PubMed search: returns { total, papers }. Throws on upstream failure. */
export async function searchPubmed(q, apiKey) {
  const key = apiKey ? `&api_key=${encodeURIComponent(apiKey)}` : "";
  const s = await fetch(`${EU}/esearch.fcgi?db=pubmed&retmode=json&retmax=6&sort=relevance&term=${encodeURIComponent(q)}${key}`, { signal: AbortSignal.timeout(10000) });
  if (!s.ok) throw new Error(`esearch ${s.status}`);
  const sj = await s.json();
  const ids = sj.esearchresult?.idlist ?? [];
  const total = Number(sj.esearchresult?.count ?? 0);
  if (!ids.length) return { total, papers: [] };
  const d = await fetch(`${EU}/esummary.fcgi?db=pubmed&retmode=json&id=${ids.join(",")}${key}`, { signal: AbortSignal.timeout(10000) });
  if (!d.ok) throw new Error(`esummary ${d.status}`);
  return { total, papers: mapSummary(await d.json()) };
}

/** Groq chat completion for a validated body: returns the explanation text. Throws on failure. */
export async function explainWithGroq(body, apiKey, model) {
  const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
    body: JSON.stringify({ model: model || "llama-3.3-70b-versatile", temperature: 0.2, max_tokens: 500, messages: buildMessages(body) }),
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw new Error(`groq ${r.status}`);
  const text = (await r.json()).choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("empty");
  return text;
}
