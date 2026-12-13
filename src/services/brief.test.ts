import { expect, test } from "vitest";
import { composeBrief } from "./brief";
import { SAMPLE_DISEASES } from "../data/sample";

test("summary is plain language built only from record facts", () => {
  const b = composeBrief(SAMPLE_DISEASES[0], { papers: 4210, lastYear: { year: 2025, n: 190 }, trials: 1 });
  const text = b.map((s) => s.text).join(" ");
  expect(b[0].text).toBe("Pompe disease is also called glycogen storage disease II and GSD2.");
  expect(text).toContain("It is classed as a rare disease.");
  expect(text).toContain("72 symptoms are recorded, including cardiomegaly.");
  expect(text).toContain("It is linked to the gene GAA.");
  expect(text).toContain("There are 4,210 research papers about it, 190 of them published in 2025.");
  expect(text).toContain("1 clinical study is registered for it.");
  expect(text).not.toMatch(/MONDO|HGNC|Orphanet/);
  expect(new Set(b.map((s) => s.source))).toEqual(new Set(["Monarch Initiative", "Europe PMC", "ClinicalTrials.gov"]));
});

test("plurals and casing", () => {
  const d = { ...SAMPLE_DISEASES[0], description: "an example" };
  const text = composeBrief(d, { trials: 9, papers: 1 }).map((s) => s.text).join(" ");
  expect(text).toContain("9 clinical studies are registered");
  expect(text).toContain("There is 1 research paper about it.");
  expect(text).toContain(" An example.");
});

test("missing facts are left out, never guessed", () => {
  expect(composeBrief({ id: "MONDO:1", name: "x disease", synonyms: [], xrefs: [], listedIn: [], sourceUrl: "" })).toEqual([]);
});
