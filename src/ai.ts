import { rules } from "./config.ts";
import {
  distance,
  free,
  house,
  waypoint,
  inside,
  type Point,
} from "./world.ts";
import type { Child } from "./child.ts";
function escape(p: Child, tag: Child, list: Child[]) {
  const danger = distance(tag, p) < rules.fearDistance;
  if (!danger && !inside(p.goal) && distance(p, p.goal) > 38 && !p.inHouse)
    return p.goal;
  let best = -Infinity,
    goal: Point = p;
  const offset = Math.random() * 0.4;
  for (let i = 0; i < 20; i++) {
    const angle = (i * Math.PI) / 10 + offset;
    for (const radius of [215, 90]) {
      const q = {
        x: p.x + Math.cos(angle) * radius,
        y: p.y + Math.sin(angle) * radius,
      };
      if (!free(q.x, q.y) || inside(q)) continue;
      const room = Math.min(
        140,
        ...list.filter((o) => o !== p).map((o) => distance(q, o)),
      );
      const score =
        (danger ? distance(q, tag) : 0) +
        room * 0.4 +
        radius * 0.23 +
        (p.vx * Math.cos(angle) + p.vy * Math.sin(angle)) * 0.35 +
        Math.random() * 35;
      if (score > best) {
        best = score;
        goal = q;
      }
    }
  }
  return goal;
}
export function think(
  p: Child,
  tag: Child,
  list: Child[],
  dt: number,
  previous?: Child,
) {
  p.decision -= dt;
  if (p === tag) {
    const targets = list
      .filter((o) => o !== tag && !o.safe)
      .sort((a, b) => distance(a, p) - distance(b, p));
    const prey = targets.find((o) => o !== previous) ?? targets[0];
    if (!prey) return p;
    const aim = { x: prey.x + prey.vx * 0.14, y: prey.y + prey.vy * 0.14 };
    p.goal = free(aim.x, aim.y) ? aim : prey;
  } else if (p.safe && p.stay) return p;
  else if (p.decision <= 0) {
    p.decision = rules.reaction * (0.8 + Math.random() * 0.4);
    if (p.inHouse || p.cooldown) p.seeking = false;
    else if (
      !p.seeking &&
      distance(p, tag) < rules.fearDistance &&
      distance(p, house) < 510 &&
      Math.random() < rules.shelterChance
    )
      p.seeking = true;
    p.goal = p.seeking ? house : escape(p, tag, list);
    if (p.inHouse) p.goal = { x: 865, y: 325 };
    if (p.goal === p) p.goal = { x: 640, y: 360 };
  }
  return waypoint(p, p.goal);
}
