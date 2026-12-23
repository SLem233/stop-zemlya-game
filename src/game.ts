import { rules } from "./config.ts";
import { distance, move, clear, type Point } from "./world.ts";
import { children, type Child } from "./child.ts";
import { think } from "./ai.ts";
import { Freeze } from "./stop.ts";
import { shelter } from "./shelter.ts";
export class Round {
  list = children();
  tag = this.list[1 + Math.floor(Math.random() * 5)];
  grace = 0;
  previous?: Child;
  avoidTime = 0;
  freeze?: Freeze;
  paused = false;
  stop() {
    if (!this.paused && !this.freeze && this.tag.id === 0)
      this.freeze = new Freeze(this.list);
  }
  transfer(next: Child) {
    this.previous = this.tag;
    this.avoidTime = rules.avoidPrevious;
    this.tag = next;
    this.grace = rules.handover;
    next.safe = 0;
    for (const p of this.list) {
      p.decision = 0;
      p.seeking = false;
      p.goal = { x: p.x, y: p.y };
      p.vx = p.vy = 0;
    }
  }
  tick(dt: number, input: Point) {
    if (this.paused) return;
    if (this.freeze) {
      const done = this.freeze.tick(dt);
      for (const p of this.list) shelter(p, p === this.tag, dt);
      if (done) {
        if (this.freeze.offender) this.transfer(this.freeze.offender);
        this.freeze = undefined;
      }
      return;
    }
    this.avoidTime = Math.max(0, this.avoidTime - dt);
    this.grace = Math.max(0, this.grace - dt);
    for (const p of this.list) {
      if (!p.id) {
        p.vx = input.x * rules.playerSpeed;
        p.vy = input.y * rules.playerSpeed;
      } else {
        const goal = think(
          p,
          this.tag,
          this.list,
          dt,
          this.avoidTime ? this.previous : undefined,
        );
        const speed = p === this.tag ? rules.chaserSpeed : rules.runnerSpeed;
        const factor = speed / Math.max(10, distance(goal, p));
        const blend = Math.min(1, dt * 13);
        p.vx += ((goal.x - p.x) * factor - p.vx) * blend;
        p.vy += ((goal.y - p.y) * factor - p.vy) * blend;
      }
      const { x, y } = p;
      move(p, p.vx * dt, p.vy * dt);
      if (Math.abs(p.vx) > 22) p.facing = Math.sign(p.vx);
      const travel = distance(p, { x, y });
      p.stride = travel > 0.02 ? p.stride + travel * 0.071 : 0;
      shelter(p, p === this.tag, dt);
    }
    if (!this.grace) {
      const hit = this.list.find(
        (p) =>
          p !== this.tag &&
          !p.safe &&
          distance(this.tag, p) <= rules.touch &&
          clear(this.tag, p),
      );
      if (hit) this.transfer(hit);
    }
  }
}
