import { useEffect, useState, type ReactNode } from "react";
import { commonName, getDisease } from "../services/monarch";
import { searchPapers } from "../services/europepmc";
import { searchStudies, trialsSearchUrl } from "../services/trials";
import { diseaseHref, useAsync } from "../lib";
import Timeline from "../components/Timeline";
import Brief from "../components/Brief";
import Pulse from "../components/Pulse";
import { Card, DataBadge, DISCLAIMER, Empty, ErrorState, Loading, PaperCard, Tag } from "../components/ui";

const Section = ({ id, title, source, children }: { id: string; title: string; source?: ReactNode; children: ReactNode }) => (
  <section id={id} className="scroll-mt-24">
    <Card>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-2xl font-medium text-fg">{title}</h2>
        {source && <span className="text-xs text-muted">Source: {source}</span>}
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
          <li key={s.id} className="rounded-sm border border-line bg-page/95 p-4">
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

export default function Detail({ id }: { id: string }) {
  const { data, error, loading, retry } = useAsync((s) => getDisease(id, s), [id]);
  const [allSymptoms, setAllSymptoms] = useState(false);
  useEffect(() => { if (data) document.title = `${data.data.name} — RareFind`; }, [data]);

  if (loading) return <Loading rows={4} label="Loading disease record" />;
  if (error || !data) return <ErrorState message={/HTTP 404/.test(error ?? "") ? `no disease record found with ID ${id}` : error ?? "not found"} retry={retry}><a href="#/diseases" className="text-accent-text underline">Back to Disease Explorer</a></ErrorState>;

  const d = data.data;
  const monarch = ext(d.sourceUrl, `Monarch Initiative (${d.id})${data.sample ? ", sample copy" : ""}`);
  const name = commonName(d);
  const symptoms = allSymptoms ? d.phenotypes : d.phenotypes?.slice(0, 18);
  const related = [...(d.parents ?? []).map((x) => ({ ...x, kind: "Broader" })), ...(d.children ?? []).map((x) => ({ ...x, kind: "Subtype" }))];
  const NAVS = [["pulse", "Pulse"], ["overview", "Overview"], ["names", "Names"], ["symptoms", "Symptoms"], ["genes", "Genes"], ["diagnosis", "Diagnosis"], ["timeline", "Timeline"], ["papers", "Research"], ["studies", "Clinical studies"], ["related", "Related"], ["sources", "Sources"]];

  return (
    <div className="grid gap-6">
      <a href="#/diseases" className="text-sm text-muted hover:text-accent-text">← Disease Explorer</a>
      <header className="relative border-b border-fg pb-8">
        <div className="relative mb-3 flex flex-wrap gap-2">{d.listedIn.map((l) => <Tag key={l}>{l}</Tag>)}<DataBadge sample={data.sample} source="Monarch Initiative" /></div>
        <h1 className="relative font-display text-4xl font-medium leading-[1.02] tracking-tight text-fg first-letter:uppercase md:text-7xl">{d.name}</h1>
        {name !== d.name && <p className="relative mt-3 font-display text-2xl italic text-fg/80">Also known as {name}</p>}
        <p className="relative mt-2 font-mono text-sm text-muted">{d.id}</p>
        <dl className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {([["Alternative names", d.synonyms.length], ["Clinical features", d.phenotypeCount ?? d.phenotypes?.length ?? 0], ["Causal genes", d.genes?.length ?? 0], ["Linked records", d.xrefs.length]] as const).map(([k, v]) => (
            <div key={k} className="flex flex-col-reverse border-t border-line pt-3">
              <dt className="text-xs text-muted">{k}</dt>
              <dd className="font-display text-4xl font-medium text-fg">{v}</dd>
            </div>
          ))}
        </dl>
      </header>

      <Brief id={d.id} />

      <section id="pulse" aria-label="Evidence pulse" className="scroll-mt-24">
        <p className="kicker mb-2">Evidence pulse</p>
        <h2 className="mb-6 font-display text-3xl font-medium text-fg md:text-4xl">Is anyone still working on this?</h2>
        <Pulse name={name} />
      </section>

      <p role="note" className="rounded-sm border border-fg bg-panel px-4 py-3 text-sm text-fg">{DISCLAIMER}</p>

      <nav aria-label="Sections" className="glass sticky top-[72px] z-10 flex gap-1 overflow-x-auto rounded-sm px-2 py-2">
        {NAVS.map(([h, l]) => <a key={h} href={`#/disease/${encodeURIComponent(d.id)}`} onClick={(e) => { e.preventDefault(); document.getElementById(h)?.scrollIntoView({ behavior: "smooth" }); }} className="shrink-0 rounded-sm px-3 py-2 text-sm text-fg/80 hover:bg-fg/5 hover:text-accent-text">{l}</a>)}
      </nav>

      <Section id="overview" title="Overview" source={monarch}>
        <p className="text-fg">{d.description ?? "The source record has no description for this disease."}</p>
      </Section>

      <Section id="names" title="Alternative names" source={monarch}>
        {d.synonyms.length ? <div className="flex flex-wrap gap-2">{d.synonyms.map((s) => <span key={s} className="rounded-sm bg-fg/[0.04] px-3 py-1.5 text-sm text-fg">{s}</span>)}</div> : <p className="text-muted">No alternative names in the source record.</p>}
      </Section>

      <Section id="symptoms" title={`Symptoms and clinical features${d.phenotypeCount ? ` (${d.phenotypeCount})` : ""}`} source={<>{monarch}, Human Phenotype Ontology terms</>}>
        {symptoms?.length ? (
          <>
            <ul className="grid gap-x-6 gap-y-2 text-sm text-fg sm:grid-cols-2 lg:grid-cols-3">{symptoms.map((p) => <li key={p} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />{p}</li>)}</ul>
            {(d.phenotypes?.length ?? 0) > 18 && <button onClick={() => setAllSymptoms(!allSymptoms)} className="mt-4 text-sm font-semibold text-accent-text hover:underline">{allSymptoms ? "Show fewer" : `Show all ${d.phenotypes!.length}`}</button>}
            {data.sample && d.phenotypeCount && <p className="mt-3 text-sm text-muted">Sample shows {d.phenotypes!.length} of {d.phenotypeCount}; the live record lists all.</p>}
            <p className="mt-3 text-xs text-muted">Features recorded across patients with this disease; not every patient has every feature.</p>
          </>
        ) : <p className="text-muted">No clinical features recorded for this exact term. Check its subtypes under Related diseases.</p>}
      </Section>

      <Section id="genes" title="Associated genes" source={monarch}>
        {d.genes?.length ? <div className="flex flex-wrap gap-2">{d.genes.map((g) => <a key={g.id} href={`https://monarchinitiative.org/${g.id}`} target="_blank" rel="noreferrer" className="rounded-sm border border-accent/50 bg-accent/10 px-3 py-1.5 font-mono text-sm text-accent-text hover:bg-accent/10">{g.name} <span className="text-accent-text/70">{g.id}</span></a>)}</div> : <p className="text-muted">No causal gene recorded for this term.</p>}
      </Section>

      <Section id="diagnosis" title="Diagnosis information" source="Europe PMC; Orphanet">
        <p className="mb-4 text-fg/80">RareFind doesn't summarise diagnostic criteria. Below are reference pages and the most relevant research on diagnosing this disease.</p>
        <div className="mb-4 flex flex-wrap gap-3 text-sm">
          {d.xrefs.filter((x) => x.url).map((x) => <a key={x.id} href={x.url} target="_blank" rel="noreferrer" className="rounded-sm border border-line px-3 py-2 text-fg hover:border-fg hover:text-accent-text">{x.id.split(":")[0]} reference page ↗</a>)}
        </div>
        <Papers q={`"${name}" AND (diagnosis OR diagnostic)`} size={2} />
      </Section>

      <Section id="timeline" title="After the headlines: research by year" source="Europe PMC">
        <p className="mb-5 text-fg/80">News coverage of a rare disease comes and goes. This shows how many papers about it were published each year.</p>
        <Timeline q={`"${name}"`} />
      </Section>

      <Section id="papers" title="Research papers" source="Europe PMC"><Papers q={`"${name}"`} /></Section>
      <Section id="studies" title="Clinical studies" source="ClinicalTrials.gov"><Studies name={name} /></Section>

      <Section id="related" title="Related diseases" source={monarch}>
        {related.length ? <ul className="grid gap-2 sm:grid-cols-2">{related.map((r) => <li key={r.kind + r.id}><a href={diseaseHref(r.id)} className="flex items-center justify-between gap-3 rounded-sm border border-line px-4 py-3 hover:border-fg"><span className="text-fg first-letter:uppercase">{r.name}</span><span className="shrink-0 text-xs text-muted">{r.kind}</span></a></li>)}</ul> : <p className="text-muted">No related diseases recorded.</p>}
      </Section>

      <Section id="sources" title="Source references">
        <ul className="grid gap-2 text-sm text-fg/80">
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
