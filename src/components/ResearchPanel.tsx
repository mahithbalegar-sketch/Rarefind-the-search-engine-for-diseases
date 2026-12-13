import { researchSearch } from "../services/ai";
import { useAsync } from "../lib";
import { Empty, ErrorState, Loading } from "./ui";

/** Published research (PubMed) and an AI overview (Groq) for one disease, from the research-search Edge Function. */
export default function ResearchPanel({ disease }: { disease: string }) {
  const { data, error, loading, retry } = useAsync((s) => researchSearch(disease, s), [disease]);

  if (loading) return <Loading rows={3} label={`Searching PubMed for ${disease}`} />;
  if (error || !data) return <ErrorState message={error ?? "no data"} retry={retry} />;
  const pubmedLink = `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(data.disease)}`;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-fg pb-4">
        <div>
          <p className="kicker">Published research · PubMed</p>
          <p className="mt-1 font-display text-3xl font-medium text-fg first-letter:uppercase">{data.disease}</p>
        </div>
        <div className="text-right">
          <p className="font-display text-5xl font-medium leading-none text-fg">{data.total.toLocaleString("en")}</p>
          <p className="mt-1 text-sm text-muted">matching PubMed records</p>
        </div>
      </div>

      {data.papers.length === 0 ? (
        <Empty>PubMed has no papers matching “{data.disease}”. Try another name for the disease, or check the spelling.</Empty>
      ) : (
        <>
          <section aria-label="AI research overview" className="border-l-[3px] border-accent bg-panel p-5">
            <p className="kicker mb-2">AI research overview · not published research</p>
            {data.summary ? (
              <>
                <p className="whitespace-pre-line text-lg leading-relaxed text-fg">{data.summary}</p>
                <p className="mt-3 text-sm text-muted">Written by AI (Groq) from the titles of the papers below. It can be wrong: read the papers themselves.</p>
              </>
            ) : (
              <p className="text-base text-muted">{data.summaryError ?? "No AI overview is available"}. The papers below are unaffected.</p>
            )}
          </section>

          <ul className="stagger grid gap-4 md:grid-cols-2">
            {data.papers.map((p) => (
              <li key={p.pmid}>
                <a href={p.url} target="_blank" rel="noreferrer" className="glass group flex h-full flex-col rounded-sm p-5 hover:border-fg">
                  <p className="text-xs font-semibold uppercase tracking-[.12em] text-muted">{p.year || "Year n/a"}{p.journal && <> · <span className="normal-case tracking-normal italic">{p.journal}</span></>}</p>
                  <p className="mt-2 font-display text-xl leading-snug text-fg group-hover:text-accent-text">{p.title}</p>
                  <p className="mt-2 text-sm text-muted">{p.authors}</p>
                  <p className="mt-auto pt-4 text-sm font-semibold text-accent-text">PMID {p.pmid} · Read on PubMed ↗</p>
                </a>
              </li>
            ))}
          </ul>
          {data.total > data.papers.length && (
            <a href={pubmedLink} target="_blank" rel="noreferrer" className="justify-self-start border-b border-fg pb-0.5 font-semibold text-fg hover:border-accent hover:text-accent-text">
              See all {data.total.toLocaleString("en")} records on PubMed ↗
            </a>
          )}
        </>
      )}
      <p className="text-xs text-muted">Research information for education only. RareFind does not diagnose or give medical advice; talk to a doctor about any health decision.</p>
    </div>
  );
}
