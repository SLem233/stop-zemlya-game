import type { Child } from "./child.ts";
import { rules } from "./config.ts";
import { distance, move } from "./world.ts";
export class Freeze {
  elapsed = 0;
  offender?: Child;
  candidate?: Child;
  start?: { x: number; y: number };
  constructor(list: Child[]) {
    if (Math.random() < rules.stop.errorChance) {
      this.candidate = list[1 + Math.floor(Math.random() * (list.length - 1))];
      this.start = { x: this.candidate.x, y: this.candidate.y };
    }
  }
  tick(dt: number) {
    const c = rules.stop,
      p = this.candidate;
    this.elapsed += dt;
    const t = this.elapsed - c.duration * 0.48;
    if (p && this.start && t > 0 && t <= c.slipDuration) {
      const d = c.slipSpeed * dt;
      move(p, p.x > 640 ? -d : d, 0);
      if (distance(p, this.start) >= c.threshold) this.offender = p;
    }
    return this.elapsed >= c.duration + c.resumeDelay;
  }
}
