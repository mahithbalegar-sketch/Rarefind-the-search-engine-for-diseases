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
  const lists = d.listedIn.filter((l) => l !== "Rare");
  out.push({
    text: `${name === d.name ? d.name.replace(/^\w/, (c) => c.toUpperCase()) : `${name} (${d.name})`} has the identifier ${d.id}${aka.length ? `, and is also called ${list(aka)}` : ""}.`,
    source: M,
  });
  if (d.listedIn.length) out.push({ text: `It is classed as a rare disease${lists.length ? ` (lists: ${list(lists)})` : ""}.`, source: M });
  if (d.description) out.push({ text: d.description.trim().replace(/^\w/, (c) => c.toUpperCase()).replace(/([^.])$/, "$1."), source: M });
  if (d.phenotypes?.length) {
    const n = d.phenotypeCount ?? d.phenotypes.length;
    out.push({ text: `The record lists ${plural(n, "clinical feature")}, including ${list(d.phenotypes.slice(0, 5).map((p) => p.toLowerCase()))}.`, source: M });
  }
  if (d.genes?.length) out.push({ text: `${d.genes.length === 1 ? "Causal gene" : "Causal genes"}: ${list(d.genes.map((g) => `${g.name} (${g.id})`))}.`, source: M });
  if (f.papers != null) {
    out.push({
      text: `Europe PMC indexes ${plural(f.papers, "paper")} mentioning ${name}${f.lastYear ? `, ${f.lastYear.n.toLocaleString("en")} of them published in ${f.lastYear.year}` : ""}.`,
      source: "Europe PMC",
    });
  }
  if (f.trials != null) out.push({ text: `ClinicalTrials.gov lists ${plural(f.trials, "registered study", "registered studies")} for this condition.`, source: "ClinicalTrials.gov" });
  return out;
}
