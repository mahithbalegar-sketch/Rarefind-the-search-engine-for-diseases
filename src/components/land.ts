import { feature } from "topojson-client";
import land110 from "world-atlas/land-110m.json";

type Ring = number[][];
const POLYS: Ring[][] = (() => {
  const g: any = (feature(land110 as any, (land110 as any).objects.land) as any).features?.[0]?.geometry ?? (feature(land110 as any, (land110 as any).objects.land) as any).geometry;
  return g.type === "Polygon" ? [g.coordinates] : g.coordinates;
})();

function inRing([x, y]: number[], ring: Ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** True if [lon, lat] is on land (Natural Earth 1:110m, via world-atlas). */
export const isLand = (lon: number, lat: number) =>
  POLYS.some(([outer, ...holes]) => inRing([lon, lat], outer) && !holes.some((h) => inRing([lon, lat], h)));

/** Evenly spread points on the unit sphere that fall on land, as [lat, lon]. */
export function landPoints(n = 9000): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, t = i * Math.PI * (3 - Math.sqrt(5));
    const lat = (Math.asin(y) * 180) / Math.PI;
    const lon = ((((t * 180) / Math.PI) % 360) + 540) % 360 - 180;
    if (isLand(lon, lat)) out.push([lat, lon]);
  }
  return out;
}
