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
      <p aria-hidden className="font-display text-[19px] leading-[1.6] text-fg md:text-[21px]">
        {sentences.map((s, i) => {
          const start = used + (i ? 1 : 0);
          used = start + s.text.length;
          const shown = s.text.slice(0, Math.max(0, n - start));
          if (!shown) return null;
          return (
            <span key={i}>
              {i > 0 && " "}{shown}
              {shown.length === s.text.length && <sup className="ml-0.5 whitespace-nowrap font-sans text-[10px] font-semibold uppercase tracking-wide text-accent-text">{s.source}</sup>}
            </span>
          );
        })}
        {n < full.length && <span className="ml-0.5 inline-block h-5 w-0.5 translate-y-1 animate-pulse bg-accent" />}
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
    <section aria-label={label} className="glass relative overflow-hidden rounded-sm border-l-[3px] !border-l-accent p-5 md:p-8">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div><p className="kicker">Brief</p><h2 className="font-display text-2xl font-medium text-fg">{label}</h2></div>
        {data && <DataBadge sample={data.sample} source="Monarch · Europe PMC · ClinicalTrials.gov" />}
        {data && (
          <button onClick={copy} className="ml-auto border border-fg px-3 py-2 text-sm font-semibold text-fg hover:bg-fg hover:text-page" aria-live="polite">
            {copied ? "Copied ✓" : "Copy brief"}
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
          <Typed sentences={data.sentences} />
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
            <span>Built only from the linked source records; nothing is generated or inferred.</span>
            {link && <a href={diseaseHref(id)} className="ml-auto text-sm font-semibold text-accent-text hover:underline">Open full profile →</a>}
          </div>
        </>
      )}
    </section>
  );
}
