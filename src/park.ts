import { paint } from "./paint";
export function park(c: CanvasRenderingContext2D) {
  const { grad, oval, ball, box, path } = paint(c);
  let seed = 194;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  box(
    -5,
    -5,
    1290,
    730,
    grad(0, 720, "#679e2d", "#abda46", "#94cf39", "#84c538", "#689e27"),
  );
  for (let i = 0; i < 16000; i++) {
    const x = random() * 1280,
      y = random() * 720;
    oval(
      x,
      y,
      random() * 13,
      random() * 5,
      random() < 0.5 ? "#ffff9517" : "#4583150f",
    );
  }
  for (let i = 0; i < 1700; i++) {
    const x = random() * 1280,
      y = random() * 720;
    c.save();
    c.translate(x, y);
    c.scale(0.4 + random(), 0.5 + random());
    path(
      "M-5 0L-9 -6L-3 -3L-2 -9L1 -3L7 -7L4 0Z",
      random() < 0.6 ? "#56972a2e" : "#f3ff8533",
    );
    c.restore();
  }
  const wood = ["#fd7054", "#37bddd", "#ffca39", "#64d8ae", "#ff9959"];
  function fence(x: number, y: number, i: number) {
    const h = 49 + random() * 12;
    box(x - 3, y - h + 5, 28, h, "#4c712c80", 10);
    box(x, y - h, 25, h, "#965329", 10);
    box(
      x + 1,
      y - h,
      23,
      h - 4,
      grad(y - h, h, "#ffeda7", wood[i % 5], wood[i % 5], "#72492d"),
      10,
    );
    box(x + 4, y - h + 5, 4, h * 0.6, "#ffffff69", 3);
  }
  for (let i = 0; i <= 52; i++) {
    const x = i * 25,
      y = 21 + Math.pow((x - 640) / 640, 6) * 103;
    fence(x, y, i);
    if (x < 480 || x > 800)
      fence(x, 758 - 62 * Math.pow((x - 640) / 640, 4), i + 1);
  }
  for (let i = 0; i < 32; i++) {
    const x = 52 * Math.pow((i - 16) / 16, 4);
    fence(x - 14, i * 19 + 133, i);
    fence(1270 - x, i * 19 + 133, i + 2);
  }
  function flowers(x: number, y: number, s = 1) {
    for (let k = 0; k < 3; k++) {
      const a = x + random() * 31,
        b = y + random() * 24;
      oval(a, b + 4, 9 * s, 4 * s, "#41792685");
      for (let j = 0; j < 6; j++)
        oval(
          a + Math.cos(j * 1.047) * 5 * s,
          b + Math.sin(j * 1.047) * 4 * s,
          3.6 * s,
          3 * s,
          "#fffef3",
        );
      oval(a, b, 3.4 * s, 2.9 * s, "#ffad12");
    }
  }
  function bush(x: number, y: number, r: number) {
    oval(x - 8, y + 13, r + 6, r * 0.78, "#2758256b");
    for (let i = 0; i < 38; i++) {
      const a = random() * 6.28,
        d = random() * r;
      ball(
        x + Math.cos(a) * d,
        y + Math.sin(a) * d * 0.76 - i * 0.38,
        12 + r * 0.11,
        10 + r * 0.18,
        i > 24 ? "#daef46" : "#91d337",
        i > 24 ? "#539521" : "#247132",
        a,
      );
    }
    flowers(x - 20, y - 25, 0.86);
  }
  for (const [x, y, r] of [
    [43, 65, 88],
    [91, 167, 32],
    [408, 7, 43],
    [813, 8, 37],
    [1244, 47, 79],
    [1259, 297, 34],
    [1270, 454, 49],
    [1244, 703, 76],
    [979, 729, 54],
    [29, 498, 51],
    [65, 703, 83],
    [253, 710, 39],
  ])
    bush(x, y, r);
  for (const [x, y] of [
    [360, 85],
    [571, 279],
    [204, 448],
    [1140, 358],
    [853, 628],
    [752, 171],
    [301, 590],
    [610, 665],
    [97, 192],
    [1190, 422],
    [468, 321],
  ])
    flowers(x, y, 0.72);
  // Sandbox
  oval(639, 96, 125, 40, "#4c7b2480");
  box(550, 27, 198, 91, "#ad572c", 15);
  box(550, 14, 198, 94, grad(14, 94, "#ffdf83", "#f39235"), 12);
  box(561, 25, 176, 72, grad(25, 72, "#d69446", "#ffe599", "#ffca6a"));
  for (const x of [549, 724])
    for (const y of [12, 89])
      box(x, y, 25, 24, grad(y, 24, "#62e4ff", "#1474d2"), 9);
  for (const [x, y] of [
    [677, 59],
    [658, 73],
    [695, 78],
  ]) {
    box(x - 14, y - 26, 28, 34, grad(y - 26, 34, "#ffe393", "#c57c29"));
    oval(x, y - 25, 14, 6, "#fff2ae");
    oval(x, y - 25, 9, 3, "#cd8538");
    oval(x, y + 1, 4, 7, "#a96422");
  }
  path("M677 31V5", "#a66031", 3);
  path("M678 5l19 6 -19 6Z", "#ff4024");
  box(585, 48, 31, 29, grad(48, 29, "#ff7736", "#c52a17"), 10);
  oval(600, 49, 18, 7, "#ff5728");
  oval(600, 49, 14, 5, "#a62220");
  path("M603 50l18 -21", "#179beb", 6);
  // Slide
  oval(244, 132, 106, 37, "#44732177");
  for (const x of [145, 193]) {
    path("M" + x + " 137l40 -108 16 106", "#134a92", 14);
    path("M" + x + " 133l40 -108 16 106", "#268be5", 9);
  }
  for (let i = 0; i < 5; i++)
    box(
      152 + i * 7,
      111 - i * 20,
      55,
      9,
      grad(111 - i * 20, 9, "#6bdcff", "#1869bc"),
    );
  const slide =
    "M186 32 Q221 22 246 69 T306 129 Q334 135 334 153 L288 163 Q284 149 271 146 Q236 134 211 88 Q197 56 172 55Z";
  c.translate(0, 10);
  path(slide, "#cc670f");
  c.translate(0, -10);
  path(slide, grad(30, 130, "#fff372", "#ffad0a", "#ffdf22", "#fff993"));
  for (const d of [
    "M185 26 Q224 13 251 66 T307 121 Q338 128 338 151",
    "M172 51Q201 47 220 87T272 140 Q288 145 289 160",
  ]) {
    path(d, "#ed8714", 15);
    path(d, "#ffcc17", 11);
    path(d, "#fff68a", 4);
  }
  // Swings
  oval(94, 382, 99, 42, "#53772577");
  for (const d of [
    "M18 394L50 249L92 422",
    "M108 342L140 198L177 353",
    "M49 249L140 198",
  ]) {
    path(d, "#a63529", 16);
    path(d, "#ff5638", 12);
    path(d, "#ff9870", 4);
  }
  for (const x of [65, 108]) {
    const y = 240 - (x - 65) * 0.56;
    for (const dx of [0, 28])
      path("M" + (x + dx) + " " + (y - dx * 0.56) + "l13 123", "#ffedbc", 4);
    c.save();
    c.translate(x + 26, y + 116);
    c.rotate(-0.45);
    box(-23, -5, 48, 17, "#ce6114");
    box(-23, -9, 48, 15, "#ffcd24");
    c.restore();
  }
  for (const [x, y] of [
    [50, 249],
    [140, 198],
  ])
    ball(x, y, 14, 14, "#63dffa", "#0841a3");
  // Open playhouse
  oval(1033, 197, 165, 75, "#32663366");
  c.shadowColor = "#00ffe0";
  c.shadowBlur = 20;
  oval(1052, 196, 155, 92, "#16ffcf49");
  c.strokeStyle = "#acffef";
  c.lineWidth = 6;
  c.stroke();
  c.stroke();
  c.shadowBlur = 0;
  box(934, 63, 238, 144, "#167061");
  for (let i = 0; i < 6; i++)
    box(945, 158 + i * 10, 221, 13, i % 2 ? "#db9255" : "#efab67");
  box(953, 91, 198, 80, grad(91, 80, "#493426", "#976139"));
  box(974, 114, 41, 37, "#f3b73a", 10);
  ball(1116, 153, 16, 15, "#ffde56", "#fe5825");
  oval(1052, 181, 64, 20, "#5fc9da");
  oval(1052, 181, 54, 15, "#237fb5");
  for (const x of [933, 1142]) {
    box(x, 67, 28, 149, "#499f87");
    box(x, 67, 16, 144, "#fff5da");
  }
  path("M923 86L1051 -3L1183 86Z", "#37bc97");
  for (let i = 0; i < 4; i++) {
    const y = 81 - i * 11;
    path(
      "M917 " + y + "L1051 " + (y - 87) + "L1188 " + y,
      grad(y - 74, 84, "#66caff", "#328ff3", "#114596"),
      22,
    );
  }
  box(961, 56, 183, 48, "#5f4c34", 16);
  box(961, 50, 183, 48, "#fff7dc", 16);
  c.font = "900 29px Nunito,sans-serif";
  c.textAlign = "center";
  c.fillStyle = "#115958";
  c.fillText("ЗАЩИТКА", 1052, 84);
  path("M1029 13L1052 5L1075 13Q1077 44 1052 54Q1027 44 1029 13", "#fffced", 8);
  path("M1029 13L1052 5L1075 13Q1077 44 1052 54Q1027 44 1029 13", "#10ba92");
  path("M1041 27l9 9 13 -15", "white", 6);
}

// A repeating canopy beyond the fence fills extra space on wide phones.
export function canopy() {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 512;
  const c = tile.getContext("2d")!;
  const { ball, oval } = paint(c);
  let seed = 721;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.fillStyle = "#38681b";
  c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 120; i++) {
    const cx = rand() * 512,
      cy = rand() * 512;
    for (let j = 0; j < 14; j++) {
      const angle = j * 2.4,
        dist = 50 - j * 3;
      const x = cx + dist * Math.cos(angle),
        y = cy + dist * Math.sin(angle);
      for (const dx of [-512, 0, 512])
        for (const dy of [-512, 0, 512]) {
          if (x + dx < -44 || x + dx > 556 || y + dy < -44 || y + dy > 556)
            continue;
          oval(x + dx, y + dy + 6, 17, 28, "#19461c77", angle);
          ball(
            x + dx,
            y + dy,
            17,
            28,
            j > 9 ? "#beda39" : "#8bba20",
            j > 9 ? "#47801c" : "#25591b",
            angle,
          );
        }
    }
  }
  document.querySelector("main")!.style.backgroundImage =
    "linear-gradient(#22552050,#1b4a2566),url(" +
    tile.toDataURL("image/webp") +
    ")";
}
