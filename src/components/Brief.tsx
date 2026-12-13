import { useEffect, useRef, useState } from "react";
import { explain } from "../services/ai";
import { getDisease } from "../services/monarch";
import { countByYear, searchPapers } from "../services/europepmc";
import { searchStudies } from "../services/trials";
import { composeBrief, type Sentence } from "../services/brief";
import { commonName } from "../services/monarch";
import { diseaseHref, useAsync } from "../lib";
import { DISCLAIMER, ErrorState, SampleBadge } from "./ui";

const LAST = new Date().getFullYear() - 1;

async function loadBrief(id: string, signal: AbortSignal) {
  const r = await getDisease(id, signal);
  const q = `"${commonName(r.data)}"`;
  const [papers, last, trials] = await Promise.allSettled([
    searchPapers({ q, size: 1 }, signal),
    countByYear(q, LAST, LAST, signal),
    searchStudies(commonName(r.data), signal),
  ]);
  const n = last.status === "fulfilled" ? last.value[LAST] : null;
  return {
    sample: r.sample,
    disease: r.data,
    sentences: composeBrief(r.data, {
      papers: papers.status === "fulfilled" ? papers.value.total : null,
      lastYear: n != null ? { year: LAST, n } : null,
      trials: trials.status === "fulfilled" ? trials.value.total ?? null : null,
    }),
  };
}

function Typed({ sentences }: { sentences: Sentence[] }) {
  const full = sentences.map((s) => s.text).join(" ");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [n, setN] = useState(still ? full.length : 0);
  useEffect(() => {
    if (still) return setN(full.length);
    setN(0);
    const t = setInterval(() => setN((x) => (x >= full.length ? (clearInterval(t), x) : x + 3)), 12);
    return () => clearInterval(t);
  }, [full, still]);

  let used = 0;
  return (
    <>
      <p className="sr-only">{full}</p>
      <p aria-hidden className="font-display text-[19px] leading-[1.6] text-fg md:text-[21px]">
        {sentences.map((s, i) => {
          const start = used + (i ? 1 : 0);
          used = start + s.text.length;
          const shown = s.text.slice(0, Math.max(0, n - start));
          if (!shown) return null;
          return (
            <span key={i}>
              {i > 0 && " "}{shown}
            </span>
          );
        })}
        {n < full.length && <span className="ml-0.5 inline-block h-5 w-0.5 translate-y-1 animate-pulse bg-accent" />}
      </p>
    </>
  );
}

/** Instant, sourced summary of a disease: what a clinician sees right after typing its name. */
export default function Brief({ id, label = "Summary", link }: { id: string; label?: string; link?: boolean }) {
  const { data, error, loading, retry } = useAsync((s) => loadBrief(id, s), [id]);
  const [copied, setCopied] = useState(false);
  const [lang, setLang] = useState("en");
  const [ai, setAi] = useState<{ text?: string; error?: string; busy?: boolean }>({});
  const aiReq = useRef<AbortController | null>(null);
  useEffect(() => { setAi({}); return () => aiReq.current?.abort(); }, [id]);

  async function simplify() {
    if (!data) return;
    aiReq.current?.abort();
    const ac = (aiReq.current = new AbortController());
    setAi({ busy: true });
    try { setAi({ text: await explain(commonName(data.disease), data.sentences.map((x) => x.text), lang, ac.signal) }); }
    catch (e: any) { if (!ac.signal.aborted) setAi({ error: e.message }); }
  }

  async function copy() {
    if (!data) return;
    const text = `${data.sentences.map((s) => `${s.text} [${s.source}]`).join(" ")}\n\nSource record: ${data.disease.sourceUrl}\n${DISCLAIMER}`;
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  }

  return (
    <section aria-label={label} className="glass relative overflow-hidden rounded-sm border-l-[3px] !border-l-accent p-5 md:p-8">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h2 className="font-display text-2xl font-medium text-fg">{label}</h2>
        {data?.sample && <SampleBadge />}
        {data && (
          <button onClick={copy} className="ml-auto border border-fg px-3 py-2 text-sm font-semibold text-fg hover:bg-fg hover:text-page" aria-live="polite">
            {copied ? "Copied ✓" : "Copy summary"}
          </button>
        )}
      </div>
      {loading ? (
        <div role="status" className="grid gap-2" aria-label="Writing the brief">
          {[100, 92, 96, 70].map((w, i) => <div key={i} className="h-4 animate-pulse rounded bg-fg/[0.04]" style={{ width: `${w}%` }} />)}
        </div>
      ) : error || !data ? (
        <ErrorState message={error ?? "no data"} retry={retry} />
      ) : (
        <>
          {data.sentences.length ? <Typed sentences={data.sentences} /> : <p className="text-lg text-muted">No summary is available for this disease yet.</p>}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
            <span>Sources: {[...new Set(data.sentences.map((x) => x.source))].join(", ")}. This summary is assembled from the records, not written by AI.</span>
            {link && <a href={diseaseHref(id)} className="ml-auto text-sm font-semibold text-accent-text hover:underline">Read the full page →</a>}
          </div>
          {data.sentences.length > 0 && (
            <div className="mt-6 border-t border-line pt-5">
              <div className="flex flex-wrap items-center gap-3">
                <button onClick={simplify} disabled={ai.busy} className="bg-accent px-5 py-3 text-base font-bold text-white transition hover:bg-[#b4532b] disabled:opacity-60">
                  {ai.busy ? "Explaining…" : "Explain in simple words"}
                </button>
                <label className="flex items-center gap-2 text-base text-muted">in
                  <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value)} className="h-11 border border-line bg-panel px-3 text-fg">
                    <option value="en">English</option><option value="kn">ಕನ್ನಡ Kannada</option><option value="hi">हिन्दी Hindi</option><option value="te">తెలుగు Telugu</option>
                  </select>
                </label>
              </div>
              {ai.text && (
                <div className="mt-5 border-l-[3px] border-accent bg-page/60 p-5" aria-live="polite">
                  <p className="kicker mb-2">AI explanation · written by Groq from the facts above</p>
                  <p className="whitespace-pre-line text-lg leading-relaxed text-fg">{ai.text}</p>
                  <p className="mt-3 text-sm text-muted">AI can make mistakes. Check the facts above and talk to a doctor.</p>
                </div>
              )}
              {ai.error && <p role="alert" className="mt-4 text-base text-accent-text">{ai.error}. The summary above is still correct.</p>}
            </div>
          )}
        </>
      )}
    </section>
  );
}
