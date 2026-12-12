import { useEffect, useState } from "react";
import { getDisease } from "../services/monarch";
import { countByYear, searchPapers } from "../services/europepmc";
import { searchStudies } from "../services/trials";
import { composeBrief, type Sentence } from "../services/brief";
import { commonName } from "../services/monarch";
import { diseaseHref, useAsync } from "../lib";
import { DataBadge, DISCLAIMER, ErrorState } from "./ui";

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
      <p aria-hidden className="text-[17px] leading-relaxed text-slate-100">
        {sentences.map((s, i) => {
          const start = used + (i ? 1 : 0);
          used = start + s.text.length;
          const shown = s.text.slice(0, Math.max(0, n - start));
          if (!shown) return null;
          return (
            <span key={i}>
              {i > 0 && " "}{shown}
              {shown.length === s.text.length && <sup className="ml-0.5 rounded bg-white/5 px-1 text-[10px] font-medium text-teal">{s.source}</sup>}
            </span>
          );
        })}
        {n < full.length && <span className="ml-0.5 inline-block h-5 w-0.5 translate-y-1 animate-pulse bg-teal" />}
      </p>
    </>
  );
}

/** Instant, sourced summary of a disease: what a clinician sees right after typing its name. */
export default function Brief({ id, label = "Disease brief", link }: { id: string; label?: string; link?: boolean }) {
  const { data, error, loading, retry } = useAsync((s) => loadBrief(id, s), [id]);
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (!data) return;
    const text = `${data.sentences.map((s) => `${s.text} [${s.source}]`).join(" ")}\n\nSource record: ${data.disease.sourceUrl}\n${DISCLAIMER}`;
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  }

  return (
    <section aria-label={label} className="relative overflow-hidden rounded-2xl border border-teal/25 bg-gradient-to-br from-teal/[0.08] via-surface to-surface p-5 md:p-7">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="grid size-9 place-items-center rounded-lg bg-teal/15 text-teal" aria-hidden>
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h11l5 5v11H4zM8 12h8M8 16h5" /></svg>
        </span>
        <h2 className="font-display text-lg font-semibold text-white">{label}</h2>
        {data && <DataBadge sample={data.sample} source="Monarch · Europe PMC · ClinicalTrials.gov" />}
        {data && (
          <button onClick={copy} className="ml-auto rounded-lg border border-white/10 px-3 py-2 text-sm text-white hover:border-teal/50" aria-live="polite">
            {copied ? "Copied ✓" : "Copy brief"}
          </button>
        )}
      </div>
      {loading ? (
        <div role="status" className="grid gap-2" aria-label="Writing the brief">
          {[100, 92, 96, 70].map((w, i) => <div key={i} className="h-4 animate-pulse rounded bg-white/5" style={{ width: `${w}%` }} />)}
        </div>
      ) : error || !data ? (
        <ErrorState message={error ?? "no data"} retry={retry} />
      ) : (
        <>
          <Typed sentences={data.sentences} />
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
            <span>Built only from the linked source records; nothing is generated or inferred.</span>
            {link && <a href={diseaseHref(id)} className="ml-auto text-sm font-semibold text-teal hover:underline">Open full profile →</a>}
          </div>
        </>
      )}
    </section>
  );
}
