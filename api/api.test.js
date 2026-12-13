import { expect, test } from "vitest";
import { mapSummary } from "./pubmed.js";
import { buildMessages, readBody } from "./explain.js";

test("PubMed summaries map to papers with PubMed links", () => {
  const papers = mapSummary({ result: { uids: ["123"], 123: { title: "A <i>GAA</i> study", authors: [{ name: "Doe J" }, { name: "Roe K" }, { name: "Poe L" }, { name: "Moe M" }], fulljournalname: "Orphanet J Rare Dis", pubdate: "2025 Mar 3" } } });
  expect(papers).toEqual([{ pmid: "123", title: "A GAA study", authors: "Doe J, Roe K, Poe L et al.", journal: "Orphanet J Rare Dis", year: "2025", url: "https://pubmed.ncbi.nlm.nih.gov/123/" }]);
  expect(mapSummary({})).toEqual([]);
});

test("explain validates input and keeps the model to the given facts", () => {
  expect(readBody(null)).toBe("Invalid request");
  expect(readBody({ name: "x", facts: [] })).toBe("Missing disease facts");
  const b = readBody({ name: "Pompe disease", facts: ["It is linked to the gene GAA."], lang: "kn" });
  expect(b).toEqual({ name: "Pompe disease", facts: ["It is linked to the gene GAA."], lang: "kn" });
  expect(readBody({ name: "x", facts: ["y"], lang: "xx" }).lang).toBe("en");
  const m = buildMessages(b);
  expect(m[0].content).toMatch(/ONLY the facts/);
  expect(m[0].content).toMatch(/Kannada/);
  expect(m[1].content).toContain("- It is linked to the gene GAA.");
});
