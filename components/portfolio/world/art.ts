import { river, sites, type Room, type Point, gems } from "./map";

export type Direction = "up" | "down" | "left" | "right";
const ink = "#252843",
  wood = "#78413b",
  cream = "#ffe8aa",
  gold = "#ffc451";
function brush(c: CanvasRenderingContext2D) {
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const oval = (x: number, y: number, w: number, h: number, col: string) => {
    for (let i = -h; i <= h; i += 2) {
      const a = Math.round(w * Math.sqrt(1 - (i / (h + 1)) ** 2));
      rect(x - a, y + i, a * 2, 2, col);
    }
  };
  const box = (
    x: number,
    y: number,
    w: number,
    h: number,
    col: string,
    border = ink,
  ) => {
    rect(x - 1, y - 1, w + 2, h + 2, border);
    rect(x, y, w, h, col);
  };
  return { rect, oval, box };
}
export const margin = 320;
export function backdrop(room: Room) {
  const el = document.createElement("canvas");
  el.width = 1280;
  el.height = 800;
  const c = el.getContext("2d")!;
  c.translate(margin, 200);
  const { rect: r, oval: o, box: b } = brush(c);
  let seed = 173;
  const rand = (n: number) => {
    seed = (seed * 16807) % 2147483647;
    return Math.floor((seed / 2147483647) * n);
  };
  function tree(x: number, y: number, k = 1) {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    o(1, -2, 17, 4, "#22574c69");
    b(-3, -13, 6, 13, "#674036");
    r(-2, -9, 2, 8, "#ad6750");
    const pine = rand(3) === 0;
    const colors = rand(2)
      ? ["#114b46", "#157153", "#22915b", "#53b957", "#9ad957"]
      : ["#104544", "#106b51", "#279256", "#65c84e", "#b4e557"];
    if (pine) {
      for (let i = 0; i < 3; i++) {
        const w = 16 - 3 * i;
        for (let j = 0; j < w; j += 2) {
          const a = 1 + j;
          r(-a, -28 - i * 8 + j * 1.5, a * 2, 5, colors[0]);
          r(-a, -28 - i * 8 + j * 1.5, a + 3, 3, colors[2]);
          r(-a, -28 - i * 8 + j * 1.5, 4, 2, colors[4]);
        }
      }
    } else {
      for (const [u, v, a] of [
        [-8, -16, 10],
        [7, -17, 12],
        [0, -28, 12],
        [-10, -25, 8],
        [9, -27, 8],
        [1, -35, 9],
        [0, -19, 11],
      ]) {
        o(u, v, a, a - 1, colors[0]);
        o(u, v - 2, a - 1, a - 2, colors[1]);
        o(u - 2, v - 4, a - 3, a - 4, colors[2]);
        o(u - 3, v - 6, a - 5, 3, colors[3]);
        r(u - 4, v - 9, 4, 2, colors[4]);
        r(u - 6, v - 7, 2, 2, colors[4]);
      }
      for (let i = 0; i < 8; i++)
        r(rand(22) - 12, -25 + rand(12), 3, 2, colors[rand(3) + 1]);
    }
    c.restore();
  }
  function bush(x: number, y: number) {
    o(x, y, 10, 4, "#306343");
    o(x, y - 3, 10, 5, "#168456");
    o(x - 3, y - 6, 6, 4, "#64b840");
    r(x - 6, y - 9, 5, 2, "#c2e962");
    for (let i = 0; i < 3; i++)
      r(
        x - 6 + rand(12),
        y - rand(6) - 2,
        2,
        2,
        rand(2) ? "#fffabc" : "#ff7882",
      );
  }
  function fence(x: number, y: number, n: number) {
    b(x, y - 7, n * 12, 4, "#b4673e");
    r(x, y - 7, n * 12, 1, cream);
    for (let i = 0; i <= n; i++) {
      b(x + i * 12 - 2, y - 10, 5, 12, "#b86d42");
      r(x + i * 12 - 2, y - 10, 5, 2, cream);
      r(x + i * 12 - 2, y - 8, 2, 7, "#eda759");
    }
  }
  function building(x: number, y: number, i: number) {
    c.save();
    c.translate(x, y);
    const palette = [
      ["#983c3a", "#da5141", "#f97844", "#ffb04f"],
      ["#254275", "#3466ac", "#4989d2", "#7bd4f2"],
      ["#166271", "#12868b", "#1eb49a", "#80ecc2"],
      ["#773758", "#9e537b", "#d46c8b", "#ffa486"],
      ["#47326e", "#7649a5", "#9864d2", "#cb9bff"],
      ["#a74132", "#d45533", "#f99038", "#ffce5d"],
    ][i];
    const [dark, mid, light, shine] = palette;
    o(3, 1, 58, 8, "#21594365");
    b(-46, -40, 92, 40, wood);
    r(-43, -36, 86, 32, cream);
    r(-43, -32, 86, 6, "#d29162");
    r(-42, -8, 84, 6, "#be7860");
    for (let j = 0; j < 10; j++) {
      r(j * 9 - 44, -6, 7, 3, "#f4b97e");
      r(j * 9 - 42, -2, 6, 2, "#905358");
    }
    for (const a of [-43, -18, 15, 40]) {
      r(a, -37, 4, 29, wood);
      r(a + 1, -32, 1, 22, "#eda55e");
    }
    function window(u: number, h: number) {
      b(u - 8, h, 16, 14, wood);
      r(u - 6, h + 1, 12, 11, "#305073");
      r(u - 5, h + 2, 10, 9, "#68cced");
      r(u - 5, h + 2, 4, 3, "#f5fffb");
      r(u - 1, h + 1, 2, 12, wood);
      r(u - 6, h + 6, 13, 2, wood);
      b(u - 10, h + 14, 20, 2, "#f4b963");
    }
    window(-30, -25);
    window(29, -25);
    function roof(u: number, v: number, w: number, n: number) {
      for (let j = 0; j < n; j++) {
        const width = w + j * 3;
        r(u - width - 2, v + j * 5 - 2, width * 2 + 4, 9, ink);
        r(u - width, v + j * 5, width * 2, 5, mid);
        for (let a = 0; a < width * 2 - 5; a += 7) {
          r(u - width + a, v + j * 5, 6, 4, light);
          r(u - width + a, v + j * 5 + 3, 6, 1, mid);
          if (rand(4) === 0) r(u - width + a, v + j * 5, 6, 1, shine);
        }
        r(u - width, v + j * 5, 2, 5, shine);
        r(u - width, v + j * 5 + 4, width * 2, 1, dark);
      }
      b(u - w - 2, v - 4, w * 2 + 4, 4, mid);
      r(u - w - 1, v - 4, 2 * w + 2, 2, shine);
    }
    if (i === 4) {
      b(-49, -53, 98, 22, "#453c70");
      r(-47, -50, 94, 16, "#19274b");
      for (let j = 0; j < 10; j++)
        r(-43 + j * 9, -48, 5, 3, j % 2 ? "#70ffdb" : "#ffcc4c");
      r(-44, -37, 88, 3, "#ffc6ee");
      b(-20, -65, 40, 21, "#533d95");
      r(-18, -63, 36, 17, "#291c57");
      b(-10, -59, 20, 9, "#9d77ff", "#c7b1ff");
      r(-7, -58, 2, 7, ink);
      r(-9, -56, 6, 2, ink);
      r(4, -57, 3, 3, "#ffdd53");
    } else {
      b(23, -65, 11, 22, wood);
      r(25, -64, 7, 19, "#da7950");
      b(21, -66, 15, 5, "#f6b774");
      roof(0, -57, 38, 6);
    }
    b(-11, -23, 22, 24, wood);
    r(-9, -21, 18, 22, "#452e3d");
    for (let j = 0; j < 4; j++) r(-8 + j * 4, -19, 3, 19, "#a35738");
    r(-8, -17, 16, 3, "#d88542");
    r(4, -10, 3, 3, gold);
    b(-13, 0, 26, 3, "#c59666", wood);
    r(-12, 0, 24, 1, cream);
    if (i === 1) {
      b(-13, -64, 26, 35, cream);
      roof(0, -71, 10, 4);
      o(0, -48, 10, 10, ink);
      o(0, -48, 8, 8, "#fff8cd");
      r(-1, -54, 2, 7, ink);
      r(0, -48, 5, 2, ink);
    } else if (i === 2) {
      b(-16, -52, 32, 27, wood);
      roof(0, -60, 9, 4);
      b(-9, -43, 18, 10, "#202e45");
      r(-6, -40, 12, 2, "#7efffa");
      r(-6, -36, 7, 1, "#7efffa");
      for (let a = 0; a < 2; a++) {
        b(32 + a * 7, -48 - a * 4, 4, 17 + a * 4, "#789eab");
        r(33 + a * 7, -47 - a * 4, 1, 14, "#e2f7fb");
      }
    } else if (i !== 4) {
      b(-15, -44, 30, 17, cream);
      roof(0, -54, 8, 5);
      if (i === 0) {
        b(-9, -42, 18, 11, "#18345c");
        r(-6, -39, 5, 2, "#78ffdf");
        r(-3, -37, 2, 2, "#78ffdf");
        r(1, -35, 5, 1, "#78ffdf");
      }
      if (i === 3) {
        b(-9, -42, 18, 11, "#fffbe1", wood);
        r(-1, -42, 2, 11, wood);
        r(-7, -39, 4, 1, wood);
        r(3, -39, 4, 1, wood);
      }
      if (i === 5) {
        b(-9, -42, 18, 11, "#fffbe1", wood);
        for (let j = 0; j < 8; j++) {
          r(-8 + j, -42 + j, 2, 2, wood);
          r(7 - j, -42 + j, 2, 2, wood);
        }
      }
    }
    if (i === 3 || i === 5) {
      for (let j = 0; j < 12; j++) {
        r(-48 + j * 8, -32, 8, 9, j % 2 ? "#fff6c9" : light);
        r(-48 + j * 8, -23, 8, 2, j % 2 ? "#e4ad87" : dark);
      }
    }
    if (i === 4) {
      for (const u of [-38, 21]) {
        b(u, -27, 16, 23, "#392e66");
        r(u + 2, -25, 12, 3, "#ff76d7");
        r(u + 2, -20, 12, 8, "#5af6ff");
        r(u + 4, -20, 10, 5, "#415bd5");
        r(u + 3, -9, 4, 2, gold);
      }
    }
    if (i === 0 || i === 2) {
      b(-34, -73, 1, 21, wood);
      r(-32, -73, 12, 8, gold);
      r(-20, -71, 5, 7, "#f57f38");
    }
    bush(-44, 1);
    bush(46, 1);
    if (i === 5) {
      b(24, -9, 2, 14, wood);
      b(19, -13, 12, 9, "#ef5846");
      r(20, -11, 9, 2, cream);
    }
    c.restore();
  }
  if (room === "village") {
    r(-320, -200, 1280, 800, "#8fd557");
    for (let i = 0; i < 5800; i++) {
      const x = rand(715) - 40,
        y = rand(416);
      r(x, y, rand(5) + 1, rand(2) + 1, rand(2) ? "#abdf5b" : "#7cc74e");
      if (i % 20 === 0) {
        r(x, y, 2, 3, "#58a54e");
        r(x + 3, y - 2, 2, 4, "#67b74d");
      }
    }
    function lane(x: number, y: number, w: number, h: number) {
      r(x - 2, y - 2, w + 4, h + 4, "#b9c358");
      r(x, y, w, h, "#e1b364");
      r(x + 1, y + 1, w - 2, h - 2, "#f6d48a");
      for (let i = 0; i < (w * h) / 42; i++)
        r(
          x + rand(w - 3),
          y + rand(h - 1),
          rand(3) + 1,
          2,
          rand(2) ? "#efc37d" : "#ffe19c",
        );
    }
    for (const x of [132, 316, 508]) {
      lane(x - 10, 149, 20, 64);
      lane(x - 10, 240, 20, 103);
    }
    lane(54, 195, 533, 24);

    lane(127, 323, 194, 14);
    lane(210, 165, 19, 168);
    lane(557, 205, 18, 134);
    lane(120, 161, 204, 14);
    lane(498, 323, 73, 14);
    lane(505, 162, 71, 14);
    for (let i = 0; i < 230; i++) {
      const x = rand(556) + 42,
        y = rand(250) + 98;
      if (
        Math.abs(y - 207) < 16 ||
        Math.abs(y - 168) < 11 ||
        Math.abs(y - 330) < 10 ||
        [132, 218, 316, 508, 565].some((a) => Math.abs(x - a) < 14)
      )
        continue;
      r(x, y, 1, 4, "#268051");
      r(x - 1, y, 4, 2, ["#fff9cb", "#ff7c8a", "#ffe048"][rand(3)]);
      r(x, y - 1, 2, 2, "#fff5b1");
    }
    for (let y = -200; y < 600; y += 2) {
      const x = river(y);
      for (const [a, col] of [
        [24, "#59ad49"],
        [22, "#99654e"],
        [20, "#efb467"],
        [19, "#bdf1c6"],
        [17, "#4cdace"],
        [14, "#20bac6"],
        [10, "#1cabc1"],
      ] as const)
        r(x - a, y, a * 2, 2, col);
      if (rand(4) === 0) r(x + rand(26) - 15, y, rand(5) + 2, 1, "#89f8ee");
    }
    for (let j = 0; j < 10; j++) {
      b(377 + j * 6, 192, 6, 29, "#9b563c", wood);
      r(378 + j * 6, 193, 4, 25, "#e99c55");
      r(378 + j * 6, 193, 1, 25, cream);
    }
    for (const y of [191, 220]) {
      b(375, y - 4, 65, 4, "#b16642");
      r(375, y - 4, 65, 1, cream);
      for (let j = 0; j < 5; j++) b(374 + j * 15, y - 6, 5, 9, "#d38b49");
    }
    for (let y = -170; y < 600; y += 21)
      for (let x = -315; x < 975; x += 23) {
        if (
          (y < 91 || y > 394 || x < 28 || x > 618) &&
          Math.abs(x - river(y)) > 32
        )
          tree(x + rand(14), y + rand(10), 1 + rand(3) * 0.12);
      }
    for (const x of [54, 192, 234, 358, 450, 546]) {
      for (let i = 0; i < 2; i++) tree(x + rand(18), 93 + rand(8));
    }
    for (const x of [51, 193, 244, 350, 449, 549]) fence(x, 357, 3);
    for (let x = 30; x < 614; x += 19)
      if (Math.abs(x - river(358)) > 33) tree(x, 395 + rand(16));
    for (const [x, y] of [
      [49, 149],
      [67, 117],
      [213, 112],
      [258, 137],
      [373, 117],
      [580, 120],
      [50, 300],
      [65, 276],
      [187, 282],
      [251, 283],
      [372, 312],
      [445, 284],
      [580, 273],
      [592, 301],
    ]) {
      tree(x, y);
      bush(x + 8, y + 3);
    }
    for (const [x, y, n] of [
      [55, 161, 2],
      [185, 152, 3],
      [339, 172, 3],
      [528, 152, 3],
      [59, 320, 2],
      [233, 310, 2],
      [450, 323, 2],
    ])
      fence(x, y, n);
    for (const [x, y] of [
      [95, 187],
      [279, 187],
      [469, 187],
      [177, 239],
      [348, 243],
      [544, 244],
    ]) {
      b(x, y - 16, 2, 16, wood);
      b(x - 2, y - 21, 6, 7, gold);
      r(x - 1, y - 20, 3, 5, cream);
      r(x - 3, y - 23, 8, 3, ink);
      r(x, y - 25, 2, 3, ink);
    }
    sites(room).forEach((p, i) => building(p.x, p.y, i));
  } else {
    const accent = {
      projects: "#61e7f7",
      experience: "#ffd173",
      skills: "#aafa73",
    }[room];
    r(-320, -200, 1280, 800, "#111731");
    b(64, 55, 504, 310, "#3a3661");
    b(72, 62, 488, 292, "#252745");
    for (let j = 0; j < 25; j++)
      for (let i = 0; i < 13; i++) {
        r(
          76 + i * 38 + (j % 2) * 5,
          65 + j * 11,
          37,
          10,
          ["#936052", "#9d6851", "#a86c50"][rand(3)],
        );
        r(78 + i * 38 + (j % 2) * 5, 66 + j * 11, 33, 1, "#c0865b");
      }
    for (let j = 0; j < 3; j++) {
      b(104 + 160 * j, 110, 104, 226, "#344162");
      r(
        106 + 160 * j,
        113,
        100,
        220,
        room === "projects"
          ? "#425679"
          : room === "experience"
            ? "#9a4356"
            : "#2d6862",
      );
      for (const dx of [109, 202]) r(dx + 160 * j, 115, 1, 215, accent);
    }
    b(82, 181, 468, 38, "#2e355e");
    r(
      84,
      183,
      464,
      34,
      room === "projects"
        ? "#4a4f86"
        : room === "experience"
          ? "#b94c58"
          : "#25655f",
    );
    for (const y of [184, 214]) r(86, y, 460, 1, accent);
    for (let j = 0; j < 14; j++) {
      b(76 + j * 35, 60, 30, 28, "#413556");
      for (let k = 0; k < 7; k++)
        r(
          78 + j * 35 + k * 4,
          64 + rand(4),
          3,
          17,
          ["#ec7762", "#ffc578", "#8bce8d", "#9f7cb2"][rand(4)],
        );
    }
    for (const x of [78, 550])
      for (const y of [128, 298]) {
        b(x - 5, y - 8, 10, 13, wood);
        bush(x, y - 8);
      }
    for (const side of [0, 1]) {
      const cx = side ? 545 : 85;
      b(cx - 13, 181, 26, 38, "#1a223a");
      for (let n = 0; n < 3; n++) r(cx - 12 + n * 8, 183, 6, 34, "#62678e");
      for (let h = 0; h < 2; h++)
        for (let j = 0; j < 7; j++) {
          const x = cx + (side ? 1 : -1) * (j - 7 + h * 7);
          r(x, 192 + j, 2, 3, accent);
          r(x, 206 - j, 2, 3, accent);
        }
    }
    sites(room).forEach(({ x, y }, i) => {
      o(x, y, 43, 6, "#181a3e88");
      if (room === "experience") {
        // Milestones stand on individual plinths along the gallery carpet.
        b(x - 30, y - 36, 60, 36, "#704235");
        b(x - 32, y - 37, 64, 6, cream);
        b(x - 26, y - 27, 52, 21, "#352835", gold);
        c.fillStyle = cream;
        c.font = "bold 10px monospace";
        c.textAlign = "center";
        c.fillText(
          ["2026", "2024", "2022", "2020", "2018", "2017"][i],
          x,
          y - 13,
        );
        b(x - 16, y - 53, 32, 6, gold);
        r(x - 13, y - 52, 26, 5, "#68413e");
        b(x - 10, y - 54, 20, 14, gold);
        for (let j = 0; j < 5; j++)
          r(x - 9 + j, y - 41 + j, 19 - 2 * j, 1, gold);
        r(x - 3, y - 40, 7, 5, gold);
        r(x - 7, y - 53, 3, 8, "#fff7b7");
        r(x + 6, y - 53, 3, 11, "#d87b35");
        for (const dx of [-39, 32]) {
          b(x + dx, y - 28, 7, 27, "#d09762");
          b(x + dx - 1, y - 30, 9, 3, cream);
        }
        return;
      }
      if (room === "skills") {
        b(x - 32, y - 12, 64, 13, "#2b4657");
        b(x - 36, y - 18, 72, 8, "#598d8a");
        r(x - 33, y - 16, 66, 2, accent);
        for (let j = 0; j < 8; j++) r(x - 29 + j * 8, y - 6, 4, 3, "#92d28e");
        const color = [
          "#4ce5ff",
          "#ff7b60",
          "#ffd84c",
          "#77aaff",
          "#f898fe",
          "#aafa73",
        ][i];
        for (let y1 = -15; y1 <= 15; y1++) {
          const w = 14 - Math.round(Math.abs(y1) * 0.8);
          r(x - w - 2, y - 37 + y1, w * 2 + 4, 1, ink);
          r(x - w, y - 37 + y1, w * 2, 1, color);
          r(x - w, y - 37 + y1, w, 1, "#ffffff45");
          r(
            x + Math.floor(w / 2),
            y - 37 + y1,
            Math.ceil(w / 2),
            1,
            "#36287355",
          );
        }
        r(x - 6, y - 44, 4, 5, "#fffbe6");
        for (let j = 0; j < 2; j++) {
          b(x - 33 + j * 58, y - 31, 7, 12, "#354561");
          r(x - 31 + j * 58, y - 29, 3, 6, color);
        }
        return;
      }
      b(x - 35, y - 18, 70, 18, wood);
      b(x - 38, y - 24, 76, 13, "#ffbd70");
      r(x - 33, y - 8, 66, 2, "#d48548");
      b(x - 6, y - 24, 12, 5, ink);
      b(x - 23, y - 52, 46, 30, ink);
      r(x - 20, y - 49, 40, 23, "#262e4e");
      for (let j = 0; j < 6; j++)
        r(
          x - 16 + 6 * j,
          y - 29 - ((j * 7 + i * 9) % 15),
          4,
          2 + ((j * 7 + i * 9) % 15),
          accent,
        );
      r(x - 14, y - 18, 28, 4, "#ffe9c1");
      r(x - 11, y - 17, 21, 1, "#a5a1ab");
      b(x + 26, y - 27, 6, 7, accent);
    });
  }
  return el;
}

const hair = [
  "     #######     ",
  "   ##bbbbbbb##   ",
  "  #bbhhhhbbbbb#  ",
  "  #bhhbbbbbbbb#  ",
  " #bbbbbbbbbbbbb# ",
  " #bbbsssbbsssbb# ",
  "  #bsssssBssss#  ",
  "  #ss#ssssss#s#  ",
  "  #ss#ssssss#s#  ",
  "  #Sssssssssss#  ",
  "   ##sssssSs##   ",
  "    #rrrrrrr#    ",
  "   #uUUrwUUUu#   ",
  "  #uUUUwwUUUUu#  ",
  "  #suUUwwUUUus#  ",
  "  #SsuuuuuuuSs#  ",
  "   ##ddddddd##   ",
];
const swatch: Record<string, string> = {
  "#": "#192037",
  b: "#362637",
  h: "#704039",
  s: "#ffcf89",
  S: "#f1965b",
  B: "#603437",
  r: "#f53d43",
  U: "#357df3",
  u: "#2848b7",
  w: "#fff9e5",
  d: "#233158",
};
export function avatar(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: Direction,
  walk: number,
  time: number,
  hero = false,
) {
  const { rect: r, oval: o } = brush(c);
  c.save();
  c.translate(Math.round(x), Math.round(y));
  if (facing === "left") c.scale(-1, 1);
  if (!hero) o(0, -1, 12, 3, "#24284255");
  const stride = walk ? Math.round(Math.sin(walk) * 2) : 0;
  for (const side of [-1, 1]) {
    r(3 * side - 2, -6 + side * stride, 5, 5, ink);
    r(3 * side - 2, -2 + side * stride, 5, 2, "#fffce1");
  }
  c.translate(-8, -21 - (Math.abs(stride) > 1 ? 1 : 0));
  for (let j = 0; j < 6; j++)
    r(4 - j, 11 + Math.round(Math.sin(time * 4 + j * 0.6)), 1, 3, swatch.r);
  hair.forEach((row, j) =>
    Array.from(row).forEach((v, i) => {
      if (facing === "up" && j > 4 && j < 11 && i > 2 && i < 14) v = "b";
      if (facing === "up" && j > 11 && v === "w") v = "U";
      if (
        (facing === "left" || facing === "right") &&
        i < 8 &&
        j < 10 &&
        v !== " " &&
        i > 2
      )
        v = "b";
      if (
        (j === 7 || j === 8) &&
        i > 2 &&
        i < 13 &&
        v === "#" &&
        time % 4.3 > 4.15
      )
        v = "s";
      if (swatch[v]) r(i, j, 1, 1, swatch[v]);
    }),
  );
  if (facing === "up") {
    r(5, 12, 7, 5, "#7c402f");
    r(6, 13, 5, 2, "#ec9645");
  }
  c.restore();
}
export function foreground(
  c: CanvasRenderingContext2D,
  room: Room,
  p: Point,
  dir: Direction,
  walk: number,
  t: number,
  found: number,
  night: boolean,
  trail: Point[],
) {
  const { rect: r, oval: o } = brush(c);
  if (room === "village") {
    for (let j = 0; j < 57; j++) {
      const y = ((j * 31 + t * 10) % 540) - 70;
      if (y < 189 || y > 221)
        r(river(y) - 12 + ((j * 7) % 23), y, 2 + (j % 4), 1, "#acfff4b0");
    }
    for (const x of [132, 316, 508]) {
      for (let j = 0; j < 4; j++) {
        const a = (t * 8 + j * 7) % 29;
        r(
          x + 30 + Math.sin(a * 0.23) * 3,
          82 - a,
          4 + a * 0.15,
          4 + a * 0.12,
          "#ffffff66",
        );
      }
    }
    for (let i = 0; i < 6; i++) {
      const a = 21 + Math.sin(t + i) * 15;
      const x = 71 + i * 92 + a,
        y = 175 + Math.sin(t * 1.5 + i) * 10;
      r(x, y, 1, 3, ink);
      r(x - 2, y - 1, 2, Math.sin(t * 12) > 0 ? 3 : 1, "#fff6bb");
      r(x + 1, y - 1, 2, Math.sin(t * 12) > 0 ? 3 : 1, "#ff9cd1");
    }
    if (night) {
      r(-320, -200, 1280, 800, "#1515528a");
      for (const q of sites(room)) {
        const g = c.createRadialGradient(q.x, q.y, 2, q.x, q.y, 54);
        g.addColorStop(0, "#ffd962a6");
        g.addColorStop(1, "#ffac4200");
        c.fillStyle = g;
        c.fillRect(q.x - 54, q.y - 54, 108, 108);
        for (const a of [-30, 29]) {
          r(q.x + a - 5, q.y - 21, 4, 6, "#ffe485");
          r(q.x + a + 1, q.y - 21, 4, 6, "#ffe485");
        }
      }
      for (let i = 0; i < 50; i++)
        if (Math.sin(i * 21 + t * 2) > 0)
          r(
            35 + ((i * 73) % 570) + Math.sin(t + i) * 4,
            98 + ((i * 11) % 257),
            2,
            2,
            "#fffba6",
          );
    }
    gems.forEach(({ x, y }, i) => {
      if (found & (1 << i)) return;
      o(x, y, 5, 1, "#66542b60");
      const v = y - 9 + Math.round(Math.sin(t * 3 + i) * 2);
      for (let j = -6; j <= 6; j++) {
        const w = 5 - Math.floor(Math.abs(j) * 0.76);
        r(x - w - 1, v + j, w * 2 + 2, 1, "#a65722");
        r(x - w, v + j, w * 2, 1, "#ffb41f");
        r(x - w, v + j, w, 1, "#ffe660");
      }
      r(x - 2, v - 3, 2, 3, "white");
      r(x + 6, v - 6, 3, 1, "white");
      r(x + 7, v - 7, 1, 3, "white");
    });
  }
  if (found === 63 && walk)
    for (let j = 1; j <= 6; j++)
      r(p.x - Math.cos(t * 7 + j) * j * 2, p.y - j * 3, 2, 2, gold);
  for (let i = 0; i < trail.length; i += 3)
    o(trail[i].x, trail[i].y, 2, 1, "#ffffdbce");
  avatar(c, p.x, p.y, dir, walk, t);
  const v = p.y - 31 + Math.round(Math.sin(t * 4) * 1.4);
  for (let j = 0; j < 6; j++) {
    r(p.x - 6 + j, v + j, 13 - 2 * j, 2, ink);
  }
  for (let j = 0; j < 5; j++)
    r(p.x - 4 + j, v + j + 1, 9 - 2 * j, 1, "#ffed59");
}
