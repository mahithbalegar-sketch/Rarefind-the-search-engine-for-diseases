import type { Disease } from "./types";
import { commonName } from "./monarch";

export interface Sentence { text: string; source: string }
export interface BriefFacts { papers?: number | null; lastYear?: { year: number; n: number } | null; trials?: number | null }

const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en")} ${n === 1 ? one : many}`;

/** A plain-language summary built only from the source records. Nothing is inferred or generated. */
export function composeBrief(d: Disease, f: BriefFacts = {}): Sentence[] {
  const M = "Monarch Initiative";
  const name = commonName(d);
  const out: Sentence[] = [];
  const aka = d.synonyms.filter((s) => s !== name).slice(0, 3);
  const others = name === d.name ? aka : [d.name, ...aka];
  if (others.length) out.push({ text: `${name.replace(/^\w/, (c) => c.toUpperCase())} is also called ${list(others)}.`, source: M });
  if (d.listedIn.length) out.push({ text: "It is classed as a rare disease.", source: M });
  if (d.description) out.push({ text: d.description.trim().replace(/^\w/, (c) => c.toUpperCase()).replace(/([^.])$/, "$1."), source: M });
  if (d.phenotypes?.length) {
    const n = d.phenotypeCount ?? d.phenotypes.length;
    out.push({ text: `${plural(n, "symptom")} ${n === 1 ? "is" : "are"} recorded, including ${list(d.phenotypes.slice(0, 5).map((p) => p.toLowerCase()))}.`, source: M });
  }
  if (d.genes?.length) out.push({ text: `It is linked to the ${d.genes.length === 1 ? "gene" : "genes"} ${list(d.genes.map((g) => g.name))}.`, source: M });
  if (f.papers != null) {
    out.push({
      text: `There ${f.papers === 1 ? "is" : "are"} ${plural(f.papers, "research paper")} about it${f.lastYear ? `, ${f.lastYear.n.toLocaleString("en")} of them published in ${f.lastYear.year}` : ""}.`,
      source: "Europe PMC",
    });
  }
  if (f.trials != null) out.push({ text: `${plural(f.trials, "clinical study", "clinical studies")} ${f.trials === 1 ? "is" : "are"} registered for it.`, source: "ClinicalTrials.gov" });
  return out;
}
