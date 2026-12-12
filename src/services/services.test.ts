import { describe, expect, test } from "vitest";
import { mapDisease, toXref } from "./monarch";
import { buildQuery, mapPaper } from "./europepmc";
import { mapStudy } from "./trials";
import { parseHash } from "../lib";

// Shapes follow the real Monarch v3 entity response for MONDO:0009290 (checked 13 Dec 2026).
const entity = {
  id: "MONDO:0009290", name: "glycogen storage disease II", description: "desc",
  synonym: ["Pompe disease", "GSD2", "glycogen storage disease II"], exact_synonym: ["Pompe disease", "GSD2", "Pompe disease"],
  xref: ["Orphanet:365", "OMIM:232300", "DOID:2752"], subsets: ["rare", "orphanet_rare", "clingen"],
  has_phenotype_label: ["Cardiomegaly"], has_phenotype_count: 72,
  causal_gene: [{ id: "HGNC:4065", name: "GAA" }],
  node_hierarchy: { super_classes: [{ id: "MONDO:0002412", name: "x" }], sub_classes: [] },
};

describe("monarch", () => {
  test("maps entity, dedupes synonyms, keeps only rare subsets", () => {
    const d = mapDisease(entity);
    expect(d.synonyms).toEqual(["Pompe disease", "GSD2"]);
    expect(d.listedIn).toEqual(["Rare", "Orphanet rare"]);
    expect(mapDisease({ id: "x", name: "y", subsets: ["gard_rare", "nord_rare"] }).listedIn).toEqual(["GARD rare", "NORD rare"]);
    expect(d.genes).toEqual([{ id: "HGNC:4065", name: "GAA" }]);
    expect(d.parents?.[0].id).toBe("MONDO:0002412");
    expect(d.sourceUrl).toBe("https://monarchinitiative.org/MONDO:0009290");
  });
  test("links Orphanet and OMIM ids, leaves others unlinked", () => {
    expect(toXref("Orphanet:365").url).toBe("https://www.orpha.net/en/disease/detail/365");
    expect(toXref("OMIM:232300").url).toBe("https://omim.org/entry/232300");
    expect(toXref("DOID:2752").url).toBeUndefined();
  });
  test("search item without hierarchy still maps", () => {
    const d = mapDisease({ id: "MONDO:1", name: "x" });
    expect(d.synonyms).toEqual([]);
    expect(d.genes).toBeUndefined();
  });
});

describe("europepmc", () => {
  test("builds filtered query", () => {
    expect(buildQuery({ q: "pompe", from: 2020, to: 2024, source: "MED" })).toBe("(pompe) AND PUB_YEAR:[2020 TO 2024] AND SRC:MED");
    expect(buildQuery({ q: " " })).toBe("(rare disease)");
  });
  test("maps paper, strips markup, prefers DOI link", () => {
    const p = mapPaper({ id: "1", source: "MED", title: "A <i>GAA</i> study", authorString: "Doe J.", journalInfo: { journal: { title: "J" } }, pubYear: "2024", doi: "10.1/x" });
    expect(p).toMatchObject({ title: "A GAA study", journal: "J", year: 2024, url: "https://doi.org/10.1/x" });
    expect(mapPaper({ id: "PPR9", source: "PPR", title: "t" }).url).toBe("https://europepmc.org/article/PPR/PPR9");
  });
});

test("trials: maps study", () => {
  const s = mapStudy({ protocolSection: { identificationModule: { nctId: "NCT1", briefTitle: "T" }, statusModule: { overallStatus: "ACTIVE_NOT_RECRUITING", startDateStruct: { date: "2021-03" } }, designModule: { phases: ["PHASE_3"] } } });
  expect(s).toEqual({ id: "NCT1", title: "T", status: "active not recruiting", phase: "Phase 3", start: "2021-03", url: "https://clinicaltrials.gov/study/NCT1" });
});

test("trial phase labels", async () => {
  const { phaseLabel } = await import("./trials");
  expect(["PHASE3", "PHASE_3", "EARLY_PHASE1"].map(phaseLabel)).toEqual(["Phase 3", "Phase 3", "Early phase 1"]);
});

test("hash routing", () => {
  const r = parseHash("#/diseases?q=pompe%20disease");
  expect(r.path).toBe("/diseases");
  expect(r.params.get("q")).toBe("pompe disease");
  expect(parseHash("").path).toBe("/");
});

describe("failure handling (network blocked)", () => {
  const blocked = () => { throw new TypeError("Failed to fetch"); };
  test("search with no sample match errors instead of claiming no results", async () => {
    globalThis.fetch = (async () => blocked()) as any;
    const { searchDiseases } = await import("./monarch");
    await expect(searchDiseases("cystic fibrosis")).rejects.toThrow(/Couldn't reach Monarch Initiative/);
    await expect(searchDiseases("pompe")).resolves.toMatchObject({ sample: true });
    await expect(searchDiseases("MONDO:0009290")).resolves.toMatchObject({ sample: true });
  });
  test("map marks unreachable countries as unavailable, never zero", async () => {
    globalThis.fetch = (async () => blocked()) as any;
    const { countByCountry } = await import("./europepmc");
    expect(await countByCountry("x", ["India", "Kenya"])).toEqual({ India: null, Kenya: null });
  });
});
