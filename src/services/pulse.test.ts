import { expect, test } from "vitest";
import { daysSince, momentum, momentumLabel } from "./pulse";

test("momentum compares last 3 full years with the 3 before", () => {
  const y = { 2020: 10, 2021: 10, 2022: 10, 2023: 15, 2024: 15, 2025: 15, 2026: 3 };
  expect(momentum(y, 2026)).toEqual({ recent: 45, previous: 30, change: 50, from: 2020, to: 2025 });
});
test("momentum is unknown, not zero, when a year is missing or the base is empty", () => {
  expect(momentum({ 2020: 1, 2021: null, 2022: 1, 2023: 1, 2024: 1, 2025: 1 }, 2026)).toBeNull();
  expect(momentum({ 2020: 0, 2021: 0, 2022: 0, 2023: 4, 2024: 1, 2025: 1 }, 2026)).toBeNull();
});
test("labels and day counts", () => {
  expect([momentumLabel(50), momentumLabel(-30), momentumLabel(4)]).toEqual(["Research output is growing", "Research output is slowing", "Research output is steady"]);
  expect(daysSince("2026-12-10", new Date(2026, 11, 13))).toBe(3);
  expect(daysSince("2026-12-13T08:00:00Z", new Date(2026, 11, 13))).toBe(0);
});
