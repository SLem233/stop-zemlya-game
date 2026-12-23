export class Child {
  id: number;
  x: number;
  y: number;
  usedShelter = false;
  safe = 0;
  cooldown = 0;
  inHouse = false;
  stay = 0;
  seeking = false;
  decision = 0;
  goal: { x: number; y: number };
  vx = 0;
  vy = 0;
  facing = 1;
  stride = 0;
  constructor(id: number, x: number, y: number) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.goal = { x, y };
  }
}
export function children() {
  return [
    [655, 396],
    [393, 386],
    [510, 199],
    [933, 365],
    [428, 607],
    [823, 595],
  ].map(([x, y], i) => new Child(i, x, y));
}
