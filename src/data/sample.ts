import type { Disease } from "../services/types";

/**
 * SAMPLE DATA — shown only when the live Monarch Initiative API is unreachable,
 * and always labelled "Sample data" in the UI. Values copied from the Monarch
 * record for MONDO:0009290 (checked 13 Dec 2026); not a substitute for the live source.
 */
export const SAMPLE_DISEASES: Disease[] = [
  {
    id: "MONDO:0009290",
    name: "glycogen storage disease II",
    description:
      "Glycogen storage disease due to acid maltase deficiency: an autosomal recessive metabolic myopathy affecting cardiac, respiratory and skeletal muscle, with infantile, non-classic infantile and adult onset forms.",
    synonyms: ["Pompe disease", "GSD2"],
    xrefs: [
      { id: "Orphanet:365", url: "https://www.orpha.net/en/disease/detail/365" },
      { id: "DOID:2752" },
      { id: "GARD:0005714" },
      { id: "ICD10CM:E74.02" },
      { id: "UMLS:C0017921" },
    ],
    listedIn: ["Rare", "Orphanet rare"],
    phenotypes: ["Cardiomegaly"],
    phenotypeCount: 72,
    genes: [{ id: "HGNC:4065", name: "GAA" }],
    sourceUrl: "https://monarchinitiative.org/MONDO:0009290",
  },
];
