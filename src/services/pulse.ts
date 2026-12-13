/** Papers in the last 3 full years vs the 3 years before. null when any year is unavailable or the base is 0. */
export function momentum(byYear: Record<number, number | null>, now = new Date().getFullYear()) {
  const sum = (from: number) => {
    let s = 0;
    for (let y = from; y < from + 3; y++) {
      const n = byYear[y];
      if (n == null) return null;
      s += n;
    }
    return s;
  };
  const recent = sum(now - 3), previous = sum(now - 6);
  if (recent == null || previous == null || previous === 0) return null;
  return { recent, previous, change: Math.round(((recent - previous) / previous) * 100), from: now - 6, to: now - 1 };
}

export const daysSince = (iso: string, today = new Date()) =>
  Math.max(0, Math.floor((Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) - Date.parse(`${iso.slice(0, 10)}T00:00:00Z`)) / 864e5));

export function momentumLabel(change: number) {
  if (change >= 10) return "Research output is growing";
  if (change <= -10) return "Research output is slowing";
  return "Research output is steady";
}
