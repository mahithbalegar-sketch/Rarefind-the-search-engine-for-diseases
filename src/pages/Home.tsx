import { searchDiseases } from "../services/monarch";
import { searchPapers } from "../services/europepmc";
import type { Disease } from "../services/types";
import { go, useAsync, webglOk } from "../lib";
import { DataBadge, DiseaseCard, Empty, ErrorState, Loading, LiveBadge, PaperCard, SearchBar, SectionTitle } from "../components/ui";
import CountryMap from "../components/CountryMap";
import EvidenceGraph, { HeadlineCard } from "../components/EvidenceGraph";
import { lazy, Suspense } from "react";

const Globe3D = lazy(() => import("../components/Globe3D"));
const GL = typeof window !== "undefined" && webglOk();

const FEATURED = ["Pompe disease", "spinal muscular atrophy", "Gaucher disease", "Duchenne muscular dystrophy", "cystic fibrosis", "Huntington disease"];
const FLOW: [string, string, string][] = [
  ["Find the disease", "By name, alternative name or ID", "#/diseases"],
  ["See the biology", "Symptoms and causal genes", "#/diseases?q=Pompe%20disease"],
  ["Read the research", "Papers and preprints", "#/research"],
  ["Track the trials", "Registered clinical studies", "#/diseases?q=spinal%20muscular%20atrophy"],
  ["Map the evidence", "Where research comes from", "#/map"],
];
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

  const head = (kicker: string, title: string, sub: string, href: string, cta: string) => (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-t border-ink pt-5">
      <div>
        <p className="kicker mb-2">{kicker}</p>
        <SectionTitle sub={sub}>{title}</SectionTitle>
      </div>
      <a href={href} className="mb-5 border-b border-ink pb-0.5 text-sm font-semibold text-ink hover:border-accent hover:text-accent">{cta} →</a>
    </div>
  );

  return (
    <div className="grid gap-20">
      <section className="grid items-center gap-10 border-b border-ink pb-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="rise">
          <p className="kicker mb-6 flex items-center gap-3"><span className="h-px w-10 bg-accent" />After the headlines</p>
          <h1 className="font-display text-[44px] font-medium leading-[0.98] tracking-tight text-ink sm:text-6xl xl:text-[84px]">
            Beyond the headlines. <em className="font-normal">Into the evidence.</em>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/80">Explore rare diseases, discover global research and connect the evidence that matters.</p>
          <div className="mt-9 max-w-xl"><SearchBar big onSearch={(q) => go(`/diseases?q=${encodeURIComponent(q)}`)} /></div>
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            Try
            {TOPICS.map((t) => (
              <a key={t} href={`#/diseases?q=${encodeURIComponent(t)}`} className="border-b border-line text-ink hover:border-accent hover:text-accent">{t}</a>
            ))}
          </p>
          <p className="mt-10 text-xs text-muted">
            Live data from <span className="font-semibold text-ink">Monarch Initiative</span> · <span className="font-semibold text-ink">Europe PMC</span> · <span className="font-semibold text-ink">ClinicalTrials.gov</span>
          </p>
        </div>
        <figure className="rise relative mx-auto w-full max-w-lg [animation-delay:.15s]">
          {GL ? (
            <Suspense fallback={<EvidenceGraph />}>
              <HeadlineCard />
              <Globe3D className="aspect-square w-full" />
            </Suspense>
          ) : <EvidenceGraph />}
          <figcaption className="figcap mt-3 border-t border-line pt-2"><b>Fig. 1</b> — Where the evidence lives. Country markers on Natural Earth landmasses; drag to rotate.</figcaption>
        </figure>
      </section>

      <section aria-label="How RareFind works">
        <p className="kicker mb-5">How it works</p>
        <ol className="grid grid-cols-2 border-t border-ink lg:grid-cols-5">
          {FLOW.map(([t, d, href], i) => (
            <li key={t} className={`border-b border-line lg:border-b-0 ${i % 2 === 0 ? "border-r" : ""} lg:border-r ${i === FLOW.length - 1 ? "col-span-2 border-r-0 lg:col-span-1" : ""}`}>
              <a href={href} className="group block h-full p-5 transition hover:bg-ivory">
                <span className="font-display text-4xl font-normal italic text-accent">{i + 1}</span>
                <p className="mt-3 font-display text-xl font-medium text-ink">{t}</p>
                <p className="mt-1 text-sm text-muted">{d}</p>
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section>
        {head("Disease records", "Explore rare diseases", "From the Monarch Initiative knowledge graph.", "#/diseases", "Open Disease Explorer")}
        {featured.loading ? <Loading rows={2} /> : featured.error ? <ErrorState message={featured.error} retry={featured.retry} /> : (
          <>
            <div className="mb-4"><DataBadge sample={featured.data!.sample} source="Monarch Initiative" /></div>
            {featured.data!.data.length ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{featured.data!.data.map((d) => <DiseaseCard key={d.id} d={d} />)}</div>
            ) : <Empty>No diseases could be loaded right now.</Empty>}
          </>
        )}
      </section>

      <section>
        {head("Latest research", "Research discovery", "The newest rare-disease papers indexed by Europe PMC.", "#/research", "Open Research Explorer")}
        {papers.loading ? <Loading /> : papers.error ? <ErrorState message={papers.error} retry={papers.retry} /> : (
          papers.data!.papers.length ? (
            <>
              <div className="mb-4"><LiveBadge source="Europe PMC" /></div>
              <div className="grid gap-4 lg:grid-cols-3">{papers.data!.papers.map((p) => <PaperCard key={p.id} p={p} abstract={false} />)}</div>
            </>
          ) : <Empty>Europe PMC returned no recent papers.</Empty>
        )}
      </section>

      <section>
        {head("Global evidence", "Where the research comes from", "Europe PMC records on rare diseases, by author affiliation country.", "#/map", "Open Evidence Map")}
        <CountryMap q="" compact />
        <p className="figcap mt-3"><b>Fig. 2</b> — Records per country. Darker means more; orange outline marks the selected country; hatched means the count is unavailable, not zero.</p>
      </section>

      <section className="-mx-4 bg-ink px-6 py-14 text-cream md:-mx-10 md:px-14 md:py-20">
        <p className="kicker mb-6 !text-cream/50">Our mission</p>
        <p className="max-w-4xl font-display text-3xl font-normal leading-tight md:text-5xl">
          A rare disease makes the news for a moment. <em className="text-accent">The patients, and the research, carry on.</em>
        </p>
        <div className="mt-10 grid gap-8 border-t border-cream/20 pt-8 text-cream/75 md:grid-cols-3">
          <p>Coverage arrives when a family crowdfunds a costly drug or a breakthrough is announced. Then it stops, while the questions remain.</p>
          <p>Knowledge about rare diseases is scattered across ontologies, journals and trial registries, in many countries and languages. That keeps families and clinicians from finding what already exists.</p>
          <p>RareFind connects those public sources in one place and links every fact back to where it came from, so the evidence stays discoverable long after the headlines fade.</p>
        </div>
      </section>
    </div>
  );
}
