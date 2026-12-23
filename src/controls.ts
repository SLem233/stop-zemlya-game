export const el = (id: string) => document.getElementById(id)!;
export class Controls {
  keys = new Set<string>();
  stick = el("stick");
  finger?: number;
  axis = { x: 0, y: 0 };
  constructor(pause: () => void, stop: () => void, restart: () => void) {
    el("pause").onclick = pause;
    el("resume").onclick = pause;
    el("restart").onclick = restart;
    el("stop").onpointerdown = stop;
    window.onkeydown = (e) => {
      if (e.repeat) return;
      this.keys.add(e.code);
      if (e.code === "Escape") pause();
      if (e.code === "Space") {
        e.preventDefault();
        stop();
      }
    };
    window.onkeyup = (e) => this.keys.delete(e.code);
    this.stick.onpointerdown = (e) => {
      if (this.finger !== undefined) return;
      this.stick.setPointerCapture(e.pointerId);
      this.finger = e.pointerId;
      this.drag(e);
    };
    this.stick.onpointermove = (e) => this.drag(e);
    this.stick.onpointercancel =
      this.stick.onpointerup =
      this.stick.onlostpointercapture =
        (e) => {
          if (e.pointerId === this.finger) this.release();
        };
    window.oncontextmenu = (e) => e.preventDefault();
  }
  drag(e: PointerEvent) {
    if (e.pointerId !== this.finger) return;
    const r = this.stick.getBoundingClientRect();
    const dx = e.clientX - r.left - r.width / 2,
      dy = e.clientY - r.top - r.height / 2;
    const radius = r.width * 0.27,
      n = Math.max(radius, Math.hypot(dx, dy));
    this.axis = { x: dx / n, y: dy / n };
    this.stick.lastElementChild!.setAttribute(
      "style",
      "transform:translate(" +
        (dx * radius) / n +
        "px," +
        (dy * radius) / n +
        "px)",
    );
  }
  release() {
    this.finger = undefined;
    this.axis = { x: 0, y: 0 };
    this.stick.lastElementChild!.removeAttribute("style");
  }
  get vector() {
    if (this.finger !== undefined) return this.axis;
    const key = (a: string, b: string) =>
      Number(this.keys.has(a) || this.keys.has(b));
    const x = key("KeyD", "ArrowRight") - key("KeyA", "ArrowLeft"),
      y = key("KeyS", "ArrowDown") - key("KeyW", "ArrowUp"),
      n = Math.max(1, Math.hypot(x, y));
    return { x: x / n, y: y / n };
  }
}
