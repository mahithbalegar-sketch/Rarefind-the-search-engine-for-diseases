import { useEffect, useState, type ReactNode } from "react";
import { commonName, getDisease } from "../services/monarch";
import { searchPapers } from "../services/europepmc";
import { searchStudies, trialsSearchUrl } from "../services/trials";
import { diseaseHref, useAsync } from "../lib";
import Brief from "../components/Brief";
import { pubmed } from "../services/ai";
import { Card, DISCLAIMER, SampleBadge, Empty, ErrorState, Loading, PaperCard, Tag } from "../components/ui";

const Section = ({ id, title, source, children }: { id: string; title: string; source?: ReactNode; children: ReactNode }) => (
  <section id={id} className="scroll-mt-24">
    <Card>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-2xl font-medium text-fg">{title}</h2>
        
      </div>
      {children}
    </Card>
  </section>
);

const ext = (href: string, label: string) => <a href={href} target="_blank" rel="noreferrer" className="underline hover:text-accent-text">{label}</a>;

function Papers({ q, size = 4 }: { q: string; size?: number }) {
  const { data, error, loading, retry } = useAsync((s) => searchPapers({ q, size }, s), [q]);
  if (loading) return <Loading rows={2} label="Loading papers" />;
  if (error) return <ErrorState message={error} retry={retry} />;
  if (!data!.papers.length) return <Empty>No indexed papers found.</Empty>;
  return (
    <>
      <div className="grid gap-3 md:grid-cols-2">{data!.papers.map((p) => <PaperCard key={p.id} p={p} abstract={false} />)}</div>
      <a href={`#/research?q=${encodeURIComponent(q)}`} className="mt-4 inline-block text-sm font-semibold text-accent-text hover:underline">All {data!.total.toLocaleString()} papers in Research Explorer →</a>
    </>
  );
}

function Studies({ name }: { name: string }) {
  const { data, error, loading, retry } = useAsync((s) => searchStudies(name, s), [name]);
  const link = ext(trialsSearchUrl(name), "Search ClinicalTrials.gov directly ↗");
  if (loading) return <Loading rows={2} label="Loading clinical studies" />;
  if (error) return <ErrorState message={error} retry={retry}>{link}</ErrorState>;
  if (!data!.studies.length) return <Empty>No registered studies found for this name. {link}</Empty>;
  return (
    <>
      <ul className="grid gap-3">
        {data!.studies.map((s) => (
          <li key={s.id} className="rounded-sm border border-line bg-page p-4">
            <a href={s.url} target="_blank" rel="noreferrer" className="font-medium text-fg hover:text-accent-text">{s.title}</a>
            <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted">
              <span className="font-mono">{s.id}</span>
              {s.status && <Tag>{s.status}</Tag>}
              {s.phase && <span>{s.phase}</span>}
              {s.start && <span>Started {s.start}</span>}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted">{data!.total ? `${data!.total.toLocaleString()} registered studies in total. ` : ""}{link}</p>
    </>
  );
}

function PubMedPapers({ q }: { q: string }) {
  const { data, error, loading, retry } = useAsync((s) => pubmed(`"${q}"`, s), [q]);
  if (loading) return <Loading rows={2} label="Loading papers from PubMed" />;
  if (error) return <ErrorState message={error} retry={retry} />;
  if (!data!.papers.length) return <Empty>PubMed has no papers for this name.</Empty>;
  return (
    <>
      <p className="mb-4 text-base text-muted">{data!.total.toLocaleString("en")} papers on PubMed. The most relevant:</p>
      <ul className="grid gap-3">
        {data!.papers.map((p) => (
          <li key={p.pmid} className="border-t border-line pt-3">
            <a href={p.url} target="_blank" rel="noreferrer" className="font-display text-xl leading-snug text-fg hover:text-accent-text">{p.title}</a>
            <p className="mt-1 text-sm text-muted">{p.authors}{p.journal && <> · <i>{p.journal}</i></>}{p.year && <> · {p.year}</>}</p>
          </li>
        ))}
      </ul>
      <a href={`https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(`"${q}"`)}`} target="_blank" rel="noreferrer" className="mt-4 inline-block font-semibold text-accent-text hover:underline">See all on PubMed ↗</a>
    </>
  );
}

export default function Detail({ id }: { id: string }) {
  const { data, error, loading, retry } = useAsync((s) => getDisease(id, s), [id]);
  const [allSymptoms, setAllSymptoms] = useState(false);
  useEffect(() => { if (data) document.title = `${data.data.name} — RareFind`; }, [data]);

  if (loading) return <Loading rows={4} label="Loading disease record" />;
  if (error || !data) return <ErrorState message={/HTTP 404/.test(error ?? "") ? `no disease record found with ID ${id}` : error ?? "not found"} retry={retry}><a href="#/diseases" className="text-accent-text underline">Back to search</a></ErrorState>;

  const d = data.data;
  const monarch = ext(d.sourceUrl, `Monarch Initiative (${d.id})${data.sample ? ", sample copy" : ""}`);
  const name = commonName(d);
  const symptoms = allSymptoms ? d.phenotypes : d.phenotypes?.slice(0, 18);
  const related = [...(d.parents ?? []).map((x) => ({ ...x, kind: "Broader" })), ...(d.children ?? []).map((x) => ({ ...x, kind: "Subtype" }))];
  const NAVS = [["overview", "Overview"], ["names", "Names"], ["symptoms", "Symptoms"], ["genes", "Genes"], ["related", "Related"], ["sources", "Sources"]];

  return (
    <div className="mx-auto grid max-w-4xl gap-6">
      <a href="#/diseases" className="text-sm text-muted hover:text-accent-text">← Back to search</a>
      <header className="relative border-b border-fg pb-6">
        {data.sample && <div className="mb-3"><SampleBadge /></div>}
        <h1 className="relative font-display text-4xl font-medium leading-[1.02] tracking-tight text-fg first-letter:uppercase md:text-7xl">{d.name}</h1>
        {name !== d.name && <p className="relative mt-3 font-display text-2xl italic text-fg/80">Also known as {name}</p>}
      </header>

      <Brief id={d.id} />

      <p role="note" className="rounded-sm border border-fg bg-panel px-4 py-3 text-sm text-fg">{DISCLAIMER}</p>


      <Section id="overview" title="What it is">
        <p className="text-lg leading-relaxed text-fg">{d.description ?? "No description is available for this disease."}</p>
      </Section>

      <Section id="names" title="Other names">
        {d.synonyms.length ? <div className="flex flex-wrap gap-2">{d.synonyms.map((s) => <span key={s} className="rounded-sm bg-fg/[0.04] px-3 py-1.5 text-base text-fg">{s}</span>)}</div> : <p className="text-muted">No other names are recorded.</p>}
      </Section>

      <Section id="symptoms" title="Symptoms">
        {symptoms?.length ? (
          <>
            <ul className="stagger grid gap-x-6 gap-y-2.5 text-base text-fg sm:grid-cols-2">{symptoms.map((p) => <li key={p} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />{p}</li>)}</ul>
            {(d.phenotypes?.length ?? 0) > 18 && <button onClick={() => setAllSymptoms(!allSymptoms)} className="mt-4 text-sm font-semibold text-accent-text hover:underline">{allSymptoms ? "Show fewer" : `Show all ${d.phenotypes!.length}`}</button>}
            {data.sample && d.phenotypeCount && <p className="mt-3 text-sm text-muted">Sample shows {d.phenotypes!.length} of {d.phenotypeCount}; the live record lists all.</p>}
            <p className="mt-3 text-xs text-muted">Not every patient has every symptom.</p>
          </>
        ) : <p className="text-muted">No symptoms are recorded for this exact disease. Check the related diseases below.</p>}
      </Section>

      <Section id="genes" title="Genes involved">
        {d.genes?.length ? <div className="flex flex-wrap gap-2">{d.genes.map((g) => <a key={g.id} href={`https://monarchinitiative.org/${g.id}`} target="_blank" rel="noreferrer" className="rounded-sm border border-accent/50 bg-accent/10 px-3 py-1.5 font-mono text-sm text-accent-text hover:bg-accent/10">{g.name} </a>)}</div> : <p className="text-muted">No gene is recorded for this disease.</p>}
      </Section>

      <Section id="papers" title="Research papers"><PubMedPapers q={name} /></Section>

      <Section id="related" title="Related diseases">
        {related.length ? <ul className="grid gap-2 sm:grid-cols-2">{related.map((r) => <li key={r.kind + r.id}><a href={diseaseHref(r.id)} className="flex items-center justify-between gap-3 rounded-sm border border-line px-4 py-3 hover:border-fg"><span className="text-fg first-letter:uppercase">{r.name}</span><span className="shrink-0 text-xs text-muted">{r.kind}</span></a></li>)}</ul> : <p className="text-muted">No related diseases recorded.</p>}
      </Section>

      <Section id="sources" title="Where this information comes from">
        <ul className="grid gap-2 text-base text-fg/80">
          <li>Disease record: {monarch} — integrates MONDO, Orphanet, OMIM and the Human Phenotype Ontology.</li>
          {d.xrefs.length > 0 && <li>Identifiers: {d.xrefs.map((x, i) => <span key={x.id}>{i > 0 && ", "}{x.url ? ext(x.url, x.id) : <span className="font-mono">{x.id}</span>}</span>)}</li>}
          <li>Research papers: {ext(`https://europepmc.org/search?query=${encodeURIComponent(`"${name}"`)}`, "Europe PMC")}</li>
          <li>Clinical studies: {ext(trialsSearchUrl(name), "ClinicalTrials.gov")}</li>
        </ul>
        <p className="mt-4 text-xs text-muted">{DISCLAIMER}</p>
      </Section>
    </div>
  );
}
