export type Point = { x: number; y: number };
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (v: number, l: number, h: number) =>
  Math.max(l, Math.min(h, v));
export const house = { x: 1052, y: 196 };
export const inside = (p: Point) =>
  Math.hypot((p.x - house.x) / 155, (p.y - house.y) / 92) <= 1;
// Expanded footprints for feet, including the two control corners
export const blocks = [
  [0, 0, 346, 173],
  [551, 0, 750, 126],
  [0, 210, 182, 425],
  [0, 452, 249, 720],
  [1009, 440, 1280, 720],
];
export function free(x: number, y: number) {
  return (
    x >= 61 &&
    x <= 1210 &&
    y >= 107 &&
    y <= 656 &&
    !blocks.some(([l, t, r, b]) => x >= l && x <= r && y >= t && y <= b)
  );
}
export function move(p: Point, dx: number, dy: number) {
  if (free(p.x + dx, p.y)) p.x += dx;
  if (free(p.x, p.y + dy)) p.y += dy;
}
export function clear(a: Point, b: Point) {
  const n = Math.ceil(distance(a, b) / 7);
  for (let i = 1; i < n; i++)
    if (!free(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n))
      return false;
  return true;
}
// Visibility graph around the inside corners of the playground
const corners = blocks
  .flatMap(([l, t, r, b]) =>
    [l - 9, r + 9].flatMap((x) => [t - 9, b + 9].map((y) => ({ x, y }))),
  )
  .filter((p) => free(p.x, p.y));
const edges = corners.map((a) =>
  corners.map((b) => (clear(a, b) ? distance(a, b) : Infinity)),
);
export function waypoint(a: Point, b: Point) {
  if (clear(a, b)) return b;
  const costs = corners.map((p) => (clear(p, b) ? distance(p, b) : Infinity));
  const done = new Set<number>();
  for (let k = 0; k < corners.length; k++) {
    let i = -1;
    costs.forEach((v, j) => {
      if (!done.has(j) && (i < 0 || v < costs[i])) i = j;
    });
    done.add(i);
    costs.forEach((v, j) => (costs[j] = Math.min(v, costs[i] + edges[i][j])));
  }
  let best = Infinity,
    result = b;
  corners.forEach((p, i) => {
    const cost = costs[i] + distance(a, p);
    if (cost < best && clear(a, p)) {
      best = cost;
      result = p;
    }
  });
  return result;
}
