export function paint(c: CanvasRenderingContext2D) {
  function grad(y: number, h: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((color, i) =>
      g.addColorStop(i / (colors.length - 1), color),
    );
    return g;
  }
  type Fill = string | CanvasGradient;
  function oval(x: number, y: number, w: number, h: number, f: Fill, a = 0) {
    c.beginPath();
    c.ellipse(x, y, w, h, a, 0, Math.PI * 2);
    c.fillStyle = f;
    c.fill();
  }
  function ball(
    x: number,
    y: number,
    w: number,
    h: number,
    light: string,
    dark: string,
    a = 0,
  ) {
    const g = c.createRadialGradient(
      x - w * 0.3,
      y - h * 0.55,
      0,
      x,
      y,
      Math.max(w, h) * 1.08,
    );
    g.addColorStop(0, light);
    g.addColorStop(1, dark);
    oval(x, y, w, h, g, a);
  }
  function box(x: number, y: number, w: number, h: number, f: Fill, r = 6) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = f;
    c.fill();
  }
  function path(d: string, f: Fill, width = 0) {
    const p = new Path2D(d);
    if (width) {
      c.strokeStyle = f;
      c.lineWidth = width;
      c.lineJoin = c.lineCap = "round";
      c.stroke(p);
    } else {
      c.fillStyle = f;
      c.fill(p);
    }
  }
  return { grad, oval, ball, box, path };
}
