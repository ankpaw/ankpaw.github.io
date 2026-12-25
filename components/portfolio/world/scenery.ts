import { Model, PI, sin, cos, tint } from "./render";
import { rooms, sites, river, type Room } from "./map";
const cream = 0xffedbb,
  wood = 0x784134,
  ink = 0x283050,
  gold = 0xffc349,
  leaf = 0x3b9870;
const colors = [0x247eab, 0xd75039, 0x398e75, 0x975082, 0x504bad, 0xdb743c];
export function ground() {
  const m = new Model();
  let seed = 431;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const X = (y: number) => (river(y * 16 + 208) - 316) / 16;
  for (let z = -22; z < 22; z += 0.5) {
    const a = X(z),
      b = X(z + 0.5);
    function strip(
      x: number,
      u: number,
      y: number,
      v: number,
      c: number,
      h = 0,
    ) {
      m.quad([x, h, z], [u, h, z], [v, h, z + 0.5], [y, h, z + 0.5], c);
    }
    strip(-42, a - 1.18, -42, b - 1.18, 0x86c855);
    strip(a + 1.18, 42, b + 1.18, 42, 0x86c855);
    strip(a - 1.2, a + 1.2, b - 1.2, b + 1.2, 0x36bccc, -0.01);
    for (const i of [-1, 1])
      strip(
        a + i * 1.15,
        a + i * 1.42,
        b + i * 1.15,
        b + i * 1.42,
        0xe3cd87,
        0.005,
      );
    m.box(a + rand() * 1.7 - 0.85, 0.004, z, 0.34, 0.003, 0.045, 0xb6fbeb);
  }
  for (const x of [-11.5, 0, 12]) m.box(x, 0.006, 0, 2.7, 0.016, 12, 0xe5bb7e);
  m.box(-5.6, 0.013, 0, 17.8, 0.016, 2.85, 0xe9c188);
  m.box(12.2, 0.013, 0, 8.6, 0.016, 2.85, 0xe9c188);
  m.disc(0, 0.024, 0, 3.2, 3.2, 0xf1cd96, 24);
  for (let i = 0; i < 17; i++)
    m.box(
      3.25 + i * 0.29,
      0.04,
      0,
      0.277,
      0.075,
      2.3,
      i % 2 ? 0xb16840 : 0xc47d48,
    );
  for (const s of [-1, 1]) {
    m.box(5.6, 0.68, s * 1.08, 4.8, 0.1, 0.12, wood);
    for (let i = 0; i <= 4; i++) {
      m.box(3.25 + i * 1.175, 0.41, s * 1.08, 0.18, 0.89, 0.18, wood);
      m.box(3.25 + i * 1.175, 0.9, s * 1.08, 0.19, 0.1, 0.19, gold);
    }
  }
  for (let i = 0; i < 48; i++) {
    const a = (PI * i) / 24,
      x = sin(a),
      z = cos(a),
      h = 4 + rand() * 7;
    m.lathe(
      x * 37,
      -1,
      z * 32,
      8,
      h,
      8,
      i % 3 ? 0x81b3bd : 0x96c7cc,
      [
        [0, 1, 0],
        [0.7, 0.46, 1],
        [1, 0, 1.2],
      ],
      7,
    );
    if (i % 4 === 0)
      for (let j = -1; j <= 1; j++)
        m.ball(
          x * 30 + j * 2.2,
          8.6 + rand() * 1.6,
          z * 29,
          2.8,
          j ? 1 : 1.66,
          2,
          0xfffdf8,
          7,
        );
  }
  for (let i = 0; i < 94; i++) {
    const a = (2 * PI * i) / 94,
      x = sin(a) * (20 + rand() * 7),
      z = cos(a) * (15 + rand() * 4);
    tree(m, x, z, 0.8 + rand(), i % 3);
  }
  const trees: Model[] = [];
  for (const x of [-16, -7.6, -4.45, 3.92, 8.12, 16])
    for (const z of [-5.9, 6.4]) {
      const t = new Model(x, z);
      tree(t, 0, 0, 0.71 + rand() * 0.37, z < 0 ? 1 : 0);
      trees.push(t);
    }
  for (let j = 0; j < 850; j++) {
    const x = rand() * 34 - 17,
      z = rand() * 15 - 7;
    if (Math.abs(x - X(z)) < 1.5) continue;
    if (
      Math.abs(z) < 1.48 ||
      Math.min(Math.abs(x + 11.5), Math.abs(x), Math.abs(x - 12)) < 1.45 ||
      Math.hypot(x, z) < 3.2
    ) {
      m.disc(
        x,
        0.028,
        z,
        0.03 + rand() * 0.14,
        0.064,
        j % 2 ? 0xe2b579 : 0xffdaa0,
        5,
      );
      continue;
    }
    m.disc(
      x,
      0.009,
      z,
      0.08 + rand() * 0.19,
      0.12,
      j % 2 ? 0x71b550 : 0x9dd35b,
      5,
    );
    if (j % 4 === 0) {
      m.tri([x - 0.05, 0, z], [x, 0.22, z], [x + 0.04, 0, z], leaf);
      m.disc(
        x,
        0.175,
        z,
        0.085,
        0.09,
        [0xffefaf, 0xff9482, 0xffcc3d][j % 3],
        6,
      );
    }
  }
  return { m, trees };
}
function tree(m: Model, x: number, z: number, s: number, type: number) {
  m.disc(x + 0.25, 0.014, z, s * 1.5, s * 0.95, 0x5ca44b);
  m.box(x, s, z, 0.34 * s, 2 * s, 0.34 * s, wood);
  if (type === 0)
    for (let j = 0; j < 3; j++)
      m.lathe(
        x,
        s * (1 + j * 0.8),
        z,
        s * (1.3 - j * 0.21),
        s * 1.9,
        s * (1.3 - j * 0.21),
        [0x267e63, 0x399563, 0x5db35f][j],
        [
          [0, 0, 0],
          [0.12, 1, 0.65],
          [1, 0, 1],
        ],
        8,
      );
  else
    for (let j = -1; j <= 1; j++)
      m.ball(
        x + j * s * 0.82,
        (j === 0 ? 3.2 : 2.28) * s,
        z + j * 0.33,
        s * 1.24,
        s * 1.42,
        s * 1.35,
        j === 0 ? 0x94cd45 : j === 1 ? 0x64b545 : 0x56af5d,
        7,
      );
}
export function house(x: number, z: number, i: number) {
  const m = new Model(x, z, i >= 3 ? PI : 0),
    c = colors[i],
    dark = tint(c, 0.6);
  const b = m.box.bind(m);
  b(0, 1.63, -2, 5.85, 3.26, 4, i === 0 ? 0xc3e5df : cream);
  b(0, 0.28, -2, 6, 0.54, 4.1, dark);
  for (const s of [-1, 1]) {
    b(2.82 * s, 1.65, 0.025, 0.23, 3.3, 0.21, wood);
    b(1.86 * s, 1.62, 0.07, 1.32, 1.52, 0.14, wood);
    b(1.86 * s, 1.62, 0.16, 1.13, 1.31, 0.08, 0xffd77a);
    b(1.86 * s, 1.62, 0.22, 0.09, 1.32, 0.07, wood);
    b(1.86 * s, 1.68, 0.22, 1.16, 0.085, 0.07, wood);
    b(1.86 * s, 0.89, 0.28, 1.52, 0.16, 0.52, cream);
    b(1.86 * s, 0.74, 0.37, 1.46, 0.25, 0.45, c);
    for (let j = -2; j <= 2; j++) {
      m.ball(1.86 * s + j * 0.26, 1, 0.4, 0.21, 0.15, 0.2, leaf, 5);
      m.ball(
        1.86 * s + j * 0.26,
        1.13,
        0.41,
        0.097,
        0.115,
        0.09,
        j % 2 ? 0xff675a : gold,
        5,
      );
    }
    b(s * 0.79, 1.22, 0.08, 0.18, 2.5, 0.28, wood);
    b(s * 0.98, 2.4, 0.22, 0.19, 0.38, 0.18, gold);
    b(s * 0.98, 2.62, 0.22, 0.29, 0.1, 0.29, ink);
  }
  b(0, 1.21, 0.046, 1.48, 2.43, 0.1, 0x30273a);
  b(0, 2.48, 0.19, 1.89, 0.19, 0.49, wood);
  b(0, 0.072, 0.27, 1.88, 0.145, 0.67, 0xc29a78);
  b(0, 3.12, -2, 6.32, 0.29, 4.5, wood);
  if (i === 0 || i === 4) {
    b(0, 3.5, -2, 6.45, 0.56, 4.62, c);
    b(0, 3.85, -2, 6.63, 0.18, 4.7, dark);
    for (let j = -2; j <= 2; j++)
      b(j * 1.18, 3.52, 0.326, 0.85, 0.12, 0.07, cream);
    m.ball(0, 3.96, -2, 1.43, 1.25, 1.43, 0x76d3ed, 12);
    b(0, 5.27, -2, 0.08, 0.94, 0.08, ink);
    m.ball(0, 5.76, -2, 0.17, 0.17, 0.17, gold);
  } else {
    for (let j = 0; j < 6; j++)
      b(
        0,
        3.37 + j * 0.28,
        -2,
        6.65 - j * 0.64,
        0.33,
        4.96 - j * 0.65,
        j % 2 ? c : tint(c, 0.93),
      );
    b(-1.79, 4.66, -2.6, 0.56, 1.52, 0.69, wood);
    b(-1.79, 5.43, -2.6, 0.73, 0.22, 0.87, cream);
  }
  if (i === 1) {
    b(0, 4.68, -1.52, 1.69, 2.07, 1.74, cream);
    m.lathe(
      0,
      5.68,
      -1.52,
      1.52,
      1.38,
      1.52,
      c,
      [
        [0, 1, 0],
        [1, 0, 1],
      ],
      4,
      PI / 4,
    );
    m.ball(0, 7.07, -1.52, 0.16, 0.19, 0.16, gold);
    m.ball(0, 5.02, -0.61, 0.59, 0.59, 0.088, wood, 14);
    m.ball(0, 5.02, -0.54, 0.48, 0.48, 0.08, cream, 14);
    b(0, 5.18, -0.445, 0.056, 0.32, 0.05, ink);
    b(0.11, 5.02, -0.445, 0.25, 0.06, 0.05, ink);
  }
  return m;
}
export function hall(room: Room) {
  const m = new Model(),
    c = colors[rooms.indexOf(room)];
  for (let i = 0; i < 34; i++)
    m.box(
      i * 0.5 - 8.25,
      -0.075,
      0.65,
      0.492,
      0.15,
      10.95,
      i % 3 ? 0xbf8159 : 0xcf9265,
    );
  m.box(0, 0.01, 0.45, 3.5, 0.02, 10, cream);
  m.box(0, 0.025, 0.45, 3.21, 0.013, 10, c);
  for (const s of [-1, 1])
    m.box(0, 0.036, s * 4.7 + 0.45, 3.19, 0.008, 0.09, gold);
  const walls = [];
  for (let i = 0; i < 4; i++) {
    const wall = new Model(0, 0.65, (i * PI) / 2),
      r = i % 2 ? 8.45 : 5.44,
      w = i % 2 ? 11 : 17;
    walls.push(wall);
    wall.box(0, 3, -r, w, 6, 0.25, room === "arcade" ? ink : 0xffdfaa);
    for (const h of [0.19, 3.85, 5.4])
      wall.box(0, h, -r + 0.14, w, 0.24, 0.29, wood);
    for (let j = -2; j <= 2; j++) {
      const x = (j * w) / 5;
      if ((i === 2 && j === 0) || (i % 2 && j === 0)) {
        wall.box(x, 1.41, -r + 0.16, 1.98, 2.82, 0.19, ink);
        wall.box(x, 2.84, -r + 0.32, 2.21, 0.14, 0.45, gold);
        continue;
      }
      wall.box(x, 2.11, -r + 0.16, 1.85, 2.91, 0.2, wood);
      if (room === "writing" || j % 2) {
        for (let k = 0; k < 4; k++) {
          wall.box(x, 0.78 + k * 0.68, -r + 0.34, 1.86, 0.09, 0.47, wood);
          for (let l = 0; l < 7; l++)
            wall.box(
              x - 0.71 + l * 0.235,
              1.1 + k * 0.68,
              -r + 0.32,
              0.21,
              0.46 + 0.09 * (l % 3),
              0.32,
              colors[(l + k) % 6],
            );
        }
      } else {
        wall.box(x, 2.11, -r + 0.29, 1.62, 2.7, 0.08, 0x99dded);
        wall.box(x, 2.11, -r + 0.35, 0.12, 2.71, 0.1, wood);
        wall.box(x, 2.11, -r + 0.35, 1.68, 0.11, 0.11, wood);
      }
    }
  }
  return { m, walls };
}
export function exhibit(room: Room, i: number, x: number, z: number) {
  const m = new Model(x, z),
    b = m.box.bind(m),
    c = colors[i];
  m.disc(0.08, 0.043, -0.47, 1, 0.76, 0x865641);
  b(0, 0.09, -0.46, 1.71, 0.18, 1.14, ink);
  b(0, 0.53, -0.46, 1.46, 0.86, 0.92, room === "experience" ? wood : ink);
  b(0, 0.74, 0.006, 1.42, 0.075, 0.05, c);
  b(0, 1, -0.46, 1.68, 0.14, 1.1, cream);
  if (room === "experience") {
    b(0, 1.15, -0.45, 0.61, 0.17, 0.61, ink);
    b(0, 1.44, -0.45, 0.17, 0.52, 0.17, gold);
    m.lathe(
      0,
      1.55,
      -0.45,
      0.46,
      0.66,
      0.46,
      gold,
      [
        [0, 0.27, 0],
        [0.38, 0.83, 1],
        [1, 1, 1.15],
        [1, 0, 0.85],
      ],
      12,
    );
    for (const s of [-1, 1]) {
      b(s * 0.52, 2.04, -0.45, 0.33, 0.07, 0.08, gold);
      b(s * 0.67, 1.91, -0.45, 0.075, 0.31, 0.08, gold);
      b(s * 0.51, 1.76, -0.45, 0.36, 0.08, 0.08, gold);
    }
  } else if (room === "skills") {
    m.lathe(
      0,
      1.23,
      -0.46,
      0.5,
      1.2,
      0.48,
      [0x56d4ff, 0xff5961, 0x7b5afe, 0x3fdda1, 0xff8cd1, 0xffbc40][i],
      [
        [0, 0, 0],
        [0.59, 1, 0.88],
        [0.78, 0.84, 1.18],
        [1, 0, 1.27],
      ],
      6,
    );
  } else if (room === "writing") {
    for (let j = -1; j <= 1; j++)
      b(j * 0.4, 1.18, -0.42, 0.33, 0.13, 0.68, colors[j + 1]);
  } else if (room === "contact" && !i) {
    b(0, 1.58, -0.45, 1.04, 1, 0.77, 0xd63737);
    b(0, 1.74, -0.047, 0.8, 0.12, 0.06, ink);
    b(0, 1.58, -0.004, 0.65, 0.24, 0.06, cream, 0.3);
  } else {
    b(0, 1.37, -0.54, 0.22, 0.65, 0.16, ink);
    b(0, 1.87, -0.5, 1.51, 0.99, 0.21, ink);
    b(0, 1.87, -0.381, 1.36, 0.85, 0.04, 0x2f4661);
    for (let j = 0; j < 5; j++) {
      const w = 0.34 + ((i + j * 3) % 5) * 0.16;
      b(
        -0.53 + w / 2,
        2.13 - j * 0.128,
        -0.35,
        w,
        0.052,
        0.04,
        j % 2 ? 0x62fbe3 : gold,
      );
    }
    b(0, 1.1, -0.1, 0.97, 0.06, 0.23, ink);
    if (room === "arcade") {
      b(0, 2.47, -0.46, 1.55, 0.24, 0.52, c);
      m.ball(0.44, 1.24, 0, 0.09, 0.115, 0.09, 0xff4352);
    }
  }
  return m;
}
export function hero(
  x: number,
  z: number,
  angle: number,
  phase: number,
  moving: boolean,
  time: number,
) {
  const m = new Model(x, z, angle),
    b = m.box.bind(m),
    skin = 0xd88753,
    hair = 0x301f2b,
    blue = 0x296cd2;
  const step = moving ? sin(phase) : 0,
    y = 0.09 + 0.07 * Math.abs(step) + 0.012 * sin(time * 2.7);
  m.disc(0.05, 0.085, 0.04, 0.46, 0.31, 0x885f4e, 17);
  for (const s of [-1, 1]) {
    const stride = s * step,
      up = 0.14 * Math.max(0, s * cos(phase)) * Number(moving);
    b(
      s * 0.167,
      0.33 + y + up,
      stride * 0.135,
      0.252,
      0.55,
      0.28,
      ink,
      -stride * 0.53,
    );
    b(
      s * 0.167,
      0.141 + y + up,
      stride * 0.25 + 0.042,
      0.293,
      0.207,
      0.426,
      0x283456,
    );
    b(
      s * 0.167,
      0.061 + y + up,
      stride * 0.25 + 0.042,
      0.31,
      0.083,
      0.44,
      cream,
    );
    b(
      s * 0.391,
      0.942 + y,
      -stride * 0.185,
      0.202,
      0.53,
      0.254,
      blue,
      stride * 0.69,
    );
    m.ball(
      s * 0.39,
      0.68 + y + Math.abs(stride) * 0.08,
      -stride * 0.35,
      0.116,
      0.145,
      0.126,
      skin,
    );
  }
  b(0, 0.87 + y, 0, 0.615, 0.693, 0.445, blue);
  b(0, 1.115 + y, -0.095, 0.73, 0.239, 0.55, 0x2151ac);
  b(0, 1.25 + y, 0, 0.72, 0.153, 0.63, 0xe23635);
  m.ball(0, 1.589 + y, 0, 0.429, 0.437, 0.4, skin, 12);
  m.ball(0, 1.81 + y, -0.063, 0.487, 0.39, 0.456, hair, 11);
  m.ball(0, 1.59 + y, -0.218, 0.452, 0.323, 0.297, hair, 10);
  for (let j = -2; j <= 2; j++)
    m.ball(
      j * 0.158,
      1.963 + y + 0.057 * sin(j),
      0.18,
      0.188,
      0.192,
      0.212,
      j % 2 ? hair : 0x422737,
      7,
    );
  for (const s of [-1, 1]) {
    m.ball(s * 0.405, 1.55 + y, 0, 0.081, 0.101, 0.078, skin);
    m.ball(s * 0.163, 1.614 + y, 0.35, 0.049, 0.077, 0.043, ink);
    b(s * 0.24, 0.959 + y, -0.252, 0.079, 0.479, 0.12, wood);
  }
  b(0, 0.868 + y, -0.364, 0.575, 0.587, 0.278, 0x873e27);
  b(0, 0.924 + y, -0.418, 0.536, 0.443, 0.21, 0xd67530);
  b(0, 1.035 + y, -0.466, 0.57, 0.208, 0.158, 0xffab3e);
  b(0, 0.93 + y, -0.56, 0.098, 0.156, 0.04, wood);
  b(0, 0.899 + y, -0.585, 0.07, 0.062, 0.024, gold);
  b(
    0.295,
    1.12 + y,
    -0.447,
    0.134,
    0.14,
    0.46,
    0xea403e,
    -0.35 + 0.18 * sin(time * 5),
  );
  return m;
}
