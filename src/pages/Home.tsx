import { searchDiseases } from "../services/monarch";
import { searchPapers } from "../services/europepmc";
import type { Disease } from "../services/types";
import { go, useAsync } from "../lib";
import { Card, DiseaseCard, Empty, ErrorState, Loading, PaperCard, SampleBadge, SearchBar, SectionTitle } from "../components/ui";
import CountryMap from "../components/CountryMap";

const FEATURED = ["Pompe disease", "spinal muscular atrophy", "Gaucher disease", "Duchenne muscular dystrophy", "cystic fibrosis", "Huntington disease"];
const TOPICS = ["Pompe disease", "SMA", "Fabry disease", "Wilson disease", "Batten disease"];

async function loadFeatured(signal: AbortSignal) {
  const results = await Promise.all(FEATURED.map((f) => searchDiseases(f, 1, signal)));
  const seen = new Set<string>();
  const data = results.flatMap((r) => r.data).filter((d: Disease) => !seen.has(d.id) && seen.add(d.id));
  return { data, sample: results.some((r) => r.sample) };
}

export default function Home() {
  const featured = useAsync(loadFeatured, []);
  const papers = useAsync((s) => searchPapers({ q: '"rare disease" OR "rare diseases"', newest: true, size: 3 }, s), []);

  return (
    <div className="grid gap-16">
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.06] bg-gradient-to-br from-surface via-navy to-navy px-6 py-14 md:px-12 md:py-20">
        <div aria-hidden className="absolute -right-24 -top-24 size-96 rounded-full bg-teal/10 blur-3xl" />
        <p className="relative mb-4 text-sm font-semibold text-teal">After the headlines</p>
        <h1 className="relative max-w-3xl font-display text-4xl font-bold leading-[1.05] text-white md:text-6xl">Beyond the headlines. Into the evidence.</h1>
        <p className="relative mt-5 max-w-2xl text-lg text-slate-300">Explore rare diseases, discover global research and connect the evidence that matters.</p>
        <div className="relative mt-8 max-w-2xl"><SearchBar big onSearch={(q) => go(`/diseases?q=${encodeURIComponent(q)}`)} /></div>
        <div className="relative mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-400">
          Try:
          {TOPICS.map((t) => (
            <a key={t} href={`#/diseases?q=${encodeURIComponent(t)}`} className="rounded-full border border-white/10 px-3 py-1.5 text-slate-200 hover:border-teal/50 hover:text-teal">{t}</a>
          ))}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionTitle sub="Live records from the Monarch Initiative knowledge graph.">Explore rare diseases</SectionTitle>
          <a href="#/diseases" className="mb-5 text-sm font-semibold text-teal hover:underline">Open Disease Explorer →</a>
        </div>
        {featured.loading ? <Loading rows={2} /> : featured.error ? <ErrorState message={featured.error} retry={featured.retry} /> : (
          <>
            {featured.data!.sample && <div className="mb-3"><SampleBadge /></div>}
            {featured.data!.data.length ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{featured.data!.data.map((d) => <DiseaseCard key={d.id} d={d} />)}</div>
            ) : <Empty>No diseases could be loaded right now.</Empty>}
          </>
        )}
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionTitle sub="The newest rare-disease papers indexed by Europe PMC.">Research discovery</SectionTitle>
          <a href="#/research" className="mb-5 text-sm font-semibold text-teal hover:underline">Open Research Explorer →</a>
        </div>
        {papers.loading ? <Loading /> : papers.error ? <ErrorState message={papers.error} retry={papers.retry} /> : (
          <div className="grid gap-4 lg:grid-cols-3">{papers.data!.papers.map((p) => <PaperCard key={p.id} p={p} abstract={false} />)}</div>
        )}
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionTitle sub="Europe PMC records on rare diseases, by author affiliation country.">Global evidence</SectionTitle>
          <a href="#/map" className="mb-5 text-sm font-semibold text-teal hover:underline">Open Evidence Map →</a>
        </div>
        <CountryMap q="" compact />
      </section>

      <section>
        <Card className="bg-gradient-to-br from-raised to-surface p-8 md:p-10">
          <SectionTitle>Our mission</SectionTitle>
          <div className="grid gap-6 text-slate-300 md:grid-cols-3">
            <p>A rare disease makes the news when a family crowdfunds a costly drug or a breakthrough is announced. Then the coverage stops — but the patients, and the research, carry on.</p>
            <p>Knowledge about rare diseases is scattered across ontologies, journals and trial registries, in many countries and languages. That fragmentation keeps families and clinicians from finding what already exists.</p>
            <p>RareFind connects those public sources in one place and links every fact back to where it came from, so the evidence stays discoverable long after the headlines fade.</p>
          </div>
        </Card>
      </section>
    </div>
  );
}
