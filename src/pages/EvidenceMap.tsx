import { go } from "../lib";
import { Card, SearchBar, SectionTitle } from "../components/ui";
import CountryMap from "../components/CountryMap";

export default function EvidenceMap({ q }: { q: string }) {
  return (
    <div className="grid gap-6">
      <SectionTitle sub="Where is rare-disease research coming from? Pick a disease or topic to compare countries.">Global Evidence Map</SectionTitle>
      <SearchBar key={q} initial={q} label="Map it" placeholder="Disease or topic, e.g. Pompe disease (default: all rare disease research)" onSearch={(v) => go(`/map?q=${encodeURIComponent(v)}`)} />
      <p className="text-slate-300">Showing: <span className="font-semibold text-white">{q || "all rare-disease research"}</span></p>
      <CountryMap q={q ? `"${q}"` : ""} />
      <Card className="text-sm text-slate-400">
        <p className="mb-2 font-semibold text-white">How to read this map</p>
        <ul className="grid list-disc gap-1 pl-5">
          <li>Each count is the number of Europe PMC records matching the topic where an author affiliation mentions that country. It is an approximation of research activity, not a census.</li>
          <li>A low or unavailable count does not mean no research exists: work may be unindexed, in another language, or have affiliations written differently.</li>
          <li>Tiles are arranged roughly by geography; 25 countries are shown.</li>
        </ul>
      </Card>
    </div>
  );
}
