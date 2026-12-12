import { Card, DISCLAIMER } from "../components/ui";

const BLOCKS: [string, string][] = [
  ["What RareFind is", "A free research and evidence explorer for rare diseases. It brings disease records, published research, clinical studies and the global spread of evidence into one searchable place. It is not a diagnosis tool."],
  ["Why rare-disease research matters", "Each rare disease affects few people, but together they affect many. Small patient numbers make every published study, case report and trial especially valuable — and easy to lose."],
  ["Why fragmentation is a problem", "Knowledge sits in separate ontologies, journals, preprint servers and trial registries, in different countries and languages. Families and clinicians often don't know what already exists or where to look."],
  ["How RareFind connects the evidence", "Disease records come from the Monarch Initiative, which integrates MONDO, Orphanet, OMIM and the Human Phenotype Ontology. Papers come from Europe PMC and studies from ClinicalTrials.gov. Each disease page joins them together."],
  ["Our commitment to reliable sources", "Every fact links to its source. We don't write medical content ourselves. When a live source can't be reached, anything shown instead is clearly labelled as sample data."],
];

export default function About() {
  return (
    <div className="grid gap-8">
      <header className="max-w-3xl">
        <p className="mb-3 text-sm font-semibold text-teal">About RareFind</p>
        <h1 className="font-display text-4xl font-bold leading-tight text-white md:text-5xl">Beyond the headlines. Into the evidence.</h1>
        <p className="mt-4 text-lg text-slate-300">Rare diseases make the news for a moment. The patients, the families and the research don't go away when the coverage does.</p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        {BLOCKS.map(([t, b], i) => (
          <Card key={t} className={i === 0 ? "md:col-span-2" : ""}>
            <h2 className="font-display text-xl font-semibold text-white">{t}</h2>
            <p className="mt-2 text-slate-300">{b}</p>
          </Card>
        ))}
      </div>
      <p className="rounded-xl border border-amber-300/20 bg-amber-300/[0.06] px-4 py-3 text-sm text-amber-100">{DISCLAIMER}</p>
    </div>
  );
}
