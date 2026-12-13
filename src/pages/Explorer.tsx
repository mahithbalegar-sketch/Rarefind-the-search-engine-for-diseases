import { searchDiseases } from "../services/monarch";
import Brief from "../components/Brief";
import ResearchPanel from "../components/ResearchPanel";
import { go, useAsync } from "../lib";
import { DiseaseCard, Empty, ErrorState, Loading, SearchBar, SectionTitle } from "../components/ui";

export default function Explorer({ q }: { q: string }) {
  const { data, error, loading, retry } = useAsync((s) => (q ? searchDiseases(q, 40, s) : Promise.resolve({ data: [], sample: false })), [q]);
  const list = data?.data ?? [];

  return (
    <div>
      <SectionTitle sub="Type the name of a rare disease.">Search diseases</SectionTitle>
      <SearchBar key={q} initial={q} label="Search" placeholder="Type a disease name, e.g. Pompe disease" onSearch={(v) => go(`/diseases?q=${encodeURIComponent(v)}`)} />

      {q && !loading && !error && (
        <p className="mt-5 flex flex-wrap items-center gap-3 text-base text-muted">
          {list.length} result{list.length === 1 ? "" : "s"} for “{q}”
        </p>
      )}

      {q && !loading && !error && data!.data.length > 0 && (
        <div className="mt-6"><Brief key={data!.data[0].id} id={data!.data[0].id} label={`Summary of the closest match`} link /></div>
      )}

      <div className="mt-6">
        {loading ? <Loading rows={4} label="Searching diseases" /> : error ? <ErrorState message={error} retry={retry} /> : list.length ? (<>
          <h2 className="mb-4 font-display text-2xl font-medium text-fg">All matching diseases</h2>
          <div className="stagger grid gap-4 sm:grid-cols-2">{list.map((d) => <DiseaseCard key={d.id} d={d} />)}</div>
        </>) : !q ? <Empty>Type a disease name above and press Search.</Empty> : <Empty>No diseases match{q && <> “{q}”</>}. Check the spelling or try another name.</Empty>}
      </div>
      {q && <section className="mt-12"><h2 className="mb-5 font-display text-3xl font-medium text-fg">Research on “{q}”</h2><ResearchPanel key={q} disease={q} /></section>}
    </div>
  );
}
