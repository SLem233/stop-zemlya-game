import { rules } from "./config.ts";
import { inside } from "./world.ts";
import type { Child } from "./child.ts";
export function shelter(p: Child, tagger: boolean, dt: number) {
  const now = inside(p);
  p.cooldown = Math.max(0, p.cooldown - dt);
  if (!now && p.inHouse) {
    if (p.usedShelter) p.cooldown = rules.cooldown;
    p.usedShelter = false;
    p.safe = 0;
    p.stay = 0;
  }
  if (now && !p.inHouse && !tagger && !p.cooldown) {
    p.usedShelter = true;
    p.safe = rules.protection;
    p.stay = 2 + Math.random() * 5;
  } else if (now) {
    p.safe = Math.max(0, p.safe - dt);
    p.stay = Math.max(0, p.stay - dt);
  }
  if (tagger) p.safe = 0;
  p.inHouse = now;
}
