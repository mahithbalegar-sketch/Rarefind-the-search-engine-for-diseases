import { useState } from "react";
import { SOURCES, buildQuery, searchPapers } from "../services/europepmc";
import { go, useAsync } from "../lib";
import { Empty, LiveBadge, ErrorState, Loading, PaperCard, SearchBar, SectionTitle } from "../components/ui";

const NOW = new Date().getFullYear();
const YEARS = Array.from({ length: 30 }, (_, i) => NOW - i);
const sel = "h-10 rounded-lg border border-white/10 bg-surface px-3 text-white";

export default function Research({ q }: { q: string }) {
  const [from, setFrom] = useState<number>();
  const [to, setTo] = useState<number>();
  const [source, setSource] = useState("");
  const [newest, setNewest] = useState(false);
  const query = { q: q || '"rare disease"', from, to, source: source || undefined, newest, size: 12 };
  const { data, error, loading, retry } = useAsync((s) => searchPapers(query, s), [q, from, to, source, newest]);
  const bad = from && to && from > to;

  return (
    <div>
      <SectionTitle sub="Search millions of papers and preprints indexed by Europe PMC.">Research Explorer</SectionTitle>
      <SearchBar key={q} initial={q} label="Search" placeholder="Search research papers, e.g. Pompe disease gene therapy" onSearch={(v) => go(`/research?q=${encodeURIComponent(v)}`)} />

      <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-slate-400">
        <label className="flex items-center gap-2">From
          <select value={from ?? ""} onChange={(e) => setFrom(e.target.value ? +e.target.value : undefined)} className={sel}><option value="">Any year</option>{YEARS.map((y) => <option key={y}>{y}</option>)}</select>
        </label>
        <label className="flex items-center gap-2">To
          <select value={to ?? ""} onChange={(e) => setTo(e.target.value ? +e.target.value : undefined)} className={sel}><option value="">Any year</option>{YEARS.map((y) => <option key={y}>{y}</option>)}</select>
        </label>
        <label className="flex items-center gap-2">Source
          <select value={source} onChange={(e) => setSource(e.target.value)} className={sel}><option value="">All sources</option>{Object.entries(SOURCES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </label>
        <label className="flex items-center gap-2">Sort
          <select value={newest ? "new" : "rel"} onChange={(e) => setNewest(e.target.value === "new")} className={sel}><option value="rel">Most relevant</option><option value="new">Newest</option></select>
        </label>
        {data && !loading && !error && <LiveBadge source="Europe PMC" />}
        {data && !loading && !error && <span className="ml-auto">{data.total.toLocaleString()} papers</span>}
      </div>

      <div className="mt-6">
        {bad ? <Empty>“From” year is after “To” year.</Empty> : loading ? <Loading rows={4} label="Searching papers" /> : error ? <ErrorState message={error} retry={retry} /> : data!.papers.length ? (
          <>
            <div className="grid gap-4 lg:grid-cols-2">{data!.papers.map((p) => <PaperCard key={p.id} p={p} />)}</div>
            {data!.total > data!.papers.length && (
              <a href={`https://europepmc.org/search?query=${encodeURIComponent(buildQuery(query))}`} target="_blank" rel="noreferrer" className="mt-6 inline-block font-semibold text-teal hover:underline">See all {data!.total.toLocaleString()} results on Europe PMC ↗</a>
            )}
          </>
        ) : <Empty>No papers match these filters. Widen the year range or try other words.</Empty>}
      </div>
    </div>
  );
}
