import { expect, test } from "vitest";
import { composeBrief } from "./brief";
import { SAMPLE_DISEASES } from "../data/sample";

test("brief uses only record facts, with sources", () => {
  const b = composeBrief(SAMPLE_DISEASES[0], { papers: 4210, lastYear: { year: 2025, n: 190 }, trials: 1 });
  const text = b.map((s) => s.text).join(" ");
  expect(b[0].text).toBe("Pompe disease (glycogen storage disease II) has the identifier MONDO:0009290, and is also called GSD2.");
  expect(text).toContain("lists: Orphanet rare");
  expect(text).toContain("72 clinical features, including cardiomegaly");
  expect(text).toContain("Causal gene: GAA (HGNC:4065)");
  expect(text).toContain("4,210 papers mentioning Pompe disease, 190 of them published in 2025");
  expect(text).toContain("1 registered study");
  expect(new Set(b.map((s) => s.source))).toEqual(new Set(["Monarch Initiative", "Europe PMC", "ClinicalTrials.gov"]));
});

test("plurals and casing", () => {
  const d = { ...SAMPLE_DISEASES[0], description: "an example", listedIn: ["Rare", "GARD rare"] };
  const text = composeBrief(d, { trials: 9, papers: 1 }).map((s) => s.text).join(" ");
  expect(text).toContain("9 registered studies");
  expect(text).toContain("1 paper mentioning");
  expect(text).toContain(" An example.");
  expect(text).toContain("lists: GARD rare");
});

test("missing facts are left out, never guessed", () => {
  const b = composeBrief({ id: "MONDO:1", name: "x disease", synonyms: [], xrefs: [], listedIn: [], sourceUrl: "" });
  expect(b).toHaveLength(1);
  expect(b[0].text).toBe("X disease has the identifier MONDO:1.");
});
