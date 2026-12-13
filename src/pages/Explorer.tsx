import { useState } from "react";
import { searchDiseases } from "../services/monarch";
import Brief from "../components/Brief";
import { go, useAsync } from "../lib";
import { DataBadge, DiseaseCard, Empty, ErrorState, Loading, SearchBar, SectionTitle } from "../components/ui";

export default function Explorer({ q }: { q: string }) {
  const { data, error, loading, retry } = useAsync((s) => (q ? searchDiseases(q, 40, s) : Promise.resolve({ data: [], sample: false })), [q]);
  const [cat, setCat] = useState("");
  const [az, setAz] = useState(false);

  const cats = [...new Set(data?.data.flatMap((d) => d.listedIn) ?? [])].sort();
  let list = (data?.data ?? []).filter((d) => !cat || d.listedIn.includes(cat));
  if (az) list = [...list].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div>
      <SectionTitle sub="Search by disease name, alternative name, or identifier (e.g. MONDO:0009290).">Search diseases</SectionTitle>
      <SearchBar key={q} initial={q} label="Search" placeholder="Search diseases, alternative names or MONDO ID…" onSearch={(v) => go(`/diseases?q=${encodeURIComponent(v)}`)} />

      <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-2 text-muted">Listed as rare by
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="h-10 rounded-sm border border-line bg-panel px-3 text-fg">
            <option value="">Any source</option>
            {cats.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-muted">Sort
          <select value={az ? "az" : "rel"} onChange={(e) => setAz(e.target.value === "az")} className="h-10 rounded-sm border border-line bg-panel px-3 text-fg">
            <option value="rel">Best match</option>
            <option value="az">A–Z</option>
          </select>
        </label>
        {q && data && !loading && <DataBadge sample={data.sample} source="Monarch Initiative" />}
        {q && !loading && !error && <span className="ml-auto text-muted">{list.length} result{list.length === 1 ? "" : "s"}{q && <> for “{q}”</>}</span>}
      </div>

      {q && !loading && !error && data!.data.length > 0 && (
        <div className="mt-6"><Brief key={data!.data[0].id} id={data!.data[0].id} label={`Best match for “${q}”`} link /></div>
      )}

      <div className="mt-6">
        {loading ? <Loading rows={4} label="Searching diseases" /> : error ? <ErrorState message={error} retry={retry} /> : list.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map((d) => <DiseaseCard key={d.id} d={d} />)}</div>
        ) : !q ? <Empty>Type a disease name above and press Search.</Empty> : <Empty>No diseases match{q && <> “{q}”</>}{cat && <> in “{cat}”</>}. Try another name or spelling, or clear the filter.</Empty>}
      </div>
    </div>
  );
}
