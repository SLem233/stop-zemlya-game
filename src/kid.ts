import { paint } from "./paint";
const outfits = [
  ["#39adff", "#1746c8", "#633021"],
  ["#ff6654", "#c41025", "#502119"],
  ["#c86aff", "#7221ad", "#522039"],
  ["#ffba1b", "#eb510c", "#7c3720"],
  ["#ff87ce", "#e21679", "#e88a23"],
  ["#62dc77", "#067346", "#502621"],
];
export function kid(
  c: CanvasRenderingContext2D,
  id: number,
  phase: number,
  tag: boolean,
) {
  const { oval, ball, path, box, grad } = paint(c);
  const [light, dark, hair] = outfits[id],
    skin = id === 3 ? "#d98b50" : "#ffc087";
  const cap = id === 0 || id === 3,
    girl = id === 2 || id === 4;
  const swing = Math.sin(phase);
  c.save();
  c.translate(80, 136);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(0, -29);
    c.rotate(side * swing * 1.03);
    path("M0 0L2 13L-3 22", dark, 14);
    path("M-3 4L-5 18", light, 3);
    box(-10, 17, 25, 12, "#fffbeb");
    box(-10, 15, 24, 10, side === 1 ? light : dark);
    box(1, 16, 4, 6, "#fff");
    c.restore();
  }
  c.translate(0, -Math.abs(swing) * 4);
  function arm(s: number) {
    c.save();
    c.translate(s * 10, -52);
    c.rotate(s * swing * 1.12);
    path("M0 0L0 15L6 19", dark, 14);
    path("M0 0L1 14", light, 9);
    ball(7, 20, 8, 8, "#ffe3af", skin);
    c.restore();
  }
  arm(1);
  box(-18, -61, 40, 37, grad(-61, 37, light, dark), 14);
  path("M7 -55l3 6 7 1 -5 5 1 7 -6 -4 -6 4 1 -7 -5 -5 7 -1Z", "#fffbee");
  arm(-1);
  if (girl) {
    ball(-33, -108, 19, 23, hair, "#50221c", -0.6);
    ball(-45, -98, 17, 11, hair, "#602926", -0.5);
    ball(-25, -106, 9, 10, light, dark);
  }
  ball(-1, -89, 37, 35, id === 4 ? "#ffda64" : "#a65934", hair);
  ball(7, -85, 31, 29, "#ffdea1", skin);
  ball(-22, -79, 9, 10, "#ffd89d", "#e18b53");
  oval(-22, -79, 4, 5, "#ec915f");
  for (const x of [-21, -9, 4, 16, 25]) {
    const y = -109 + Math.abs(x - 7) * 0.22;
    ball(x, y, 13, 12, id === 4 ? "#ffdc65" : "#995332", hair, -0.45);
  }
  oval(-15, -93, 6, 10, hair, 0.34);
  if (cap) {
    path(
      "M-39 -99Q-38 -138 2 -130Q27 -125 31 -106Z",
      grad(-132, 32, light, dark),
    );
    path("M-38 -99L31 -106", dark, 7);
    oval(-32, -98, 24, 6, dark, -0.22);
    path("M-4 -127Q9 -119 10 -105", light, 3);
    ball(-6, -130, 5, 4, light, dark);
  }
  if (tag) {
    path(
      "M-31 -89Q-50 -106 -62 -93L-44 -85L-61 -72Q-42 -68 -31 -89",
      "#202032",
    );
    path("M-32 -91Q-4 -84 38 -91", "#241f31", 15);
    path("M-27 -95Q12 -90 36 -95", "#474053", 3);
  } else
    for (const x of [4, 28]) {
      oval(x, -87, 6, 9, "#fff");
      oval(x + 1, -87, 4.6, 7, "#3b1d20");
      oval(x + 2, -90, 2, 2, "#fff");
      if (id === 5) {
        c.beginPath();
        c.arc(x, -87, 11, 0, Math.PI * 2);
        c.lineWidth = 3;
        c.strokeStyle = "#242330";
        c.stroke();
        path("M-17 -88L-7 -88M14 -87L18 -87", "#242330", 3);
      }
    }
  oval(-3, -76, 6, 3, "#f48d69");
  path("M9 -76Q17 -72 25 -77Q19 -58 9 -76", "#772035");
  oval(17, -71, 4, 2, "#ff746d");
  c.restore();
}
