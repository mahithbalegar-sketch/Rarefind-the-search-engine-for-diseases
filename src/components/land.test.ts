import { expect, test } from "vitest";
import { isLand, landPoints } from "./land";

test("land mask: known land and ocean points", () => {
  for (const [lon, lat] of [[78, 20], [-0.1, 51.5], [-60, -10], [134, -25], [20, 0], [0, -80]]) expect(isLand(lon, lat), `${lon},${lat}`).toBe(true);
  for (const [lon, lat] of [[-150, 0], [-30, -30], [70, -10], [-40, 35], [160, 30]]) expect(isLand(lon, lat), `${lon},${lat}`).toBe(false);
});

test("about 29% of the sphere is land", () => {
  const share = landPoints(4000).length / 4000;
  expect(share).toBeGreaterThan(0.22);
  expect(share).toBeLessThan(0.36);
});
