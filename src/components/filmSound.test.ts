import { expect, test } from "vitest";
import { CHORDS, CUES, upcoming } from "./filmSound";

test("turning sound on mid-film only schedules what is still to come", () => {
  expect(upcoming(CUES, 0)).toHaveLength(CUES.length);
  const late = upcoming(CUES, 13.6);
  expect(late.map((c) => c.kind)).toEqual(["whoosh", "chime", "chime"]);
  expect(late[0].in).toBeCloseTo(0.3);
  expect(upcoming(CUES, 99)).toEqual([]);
});

test("every cue and chord sits inside the 18 s film", () => {
  for (const c of CUES) expect(c.t).toBeLessThan(18);
  expect(CHORDS.map(([t]) => t)).toEqual([0, 4.5, 9, 13.5]);
});
