import { expect, test } from "vitest";
import { allowedUrl } from "./proxy.js";

test("proxy only allows the three data sources over https", () => {
  expect(allowedUrl("https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=x")).toBeTruthy();
  expect(allowedUrl("https://api-v3.monarchinitiative.org/v3/api/entity/MONDO:0009290")).toBeTruthy();
  expect(allowedUrl("http://www.ebi.ac.uk/x")).toBeNull();
  expect(allowedUrl("https://evil.example.com/?u=www.ebi.ac.uk")).toBeNull();
  expect(allowedUrl("https://www.ebi.ac.uk.evil.com/")).toBeNull();
  expect(allowedUrl("not a url")).toBeNull();
  expect(allowedUrl(undefined)).toBeNull();
});
