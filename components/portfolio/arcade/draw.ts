import { bugs, levels, shelves, type World } from "./engine";
const hero = [
  "       YY       ",
  "       D        ",
  "   DDDDDDDDDD   ",
  "  DWWWWWWWWWWD  ",
  " DWWWWWWWWWWWWD ",
  " DWWWDDDDDDDDDD ",
  " DBWWDCCDDDDCCD ",
  " DBWWDCCDDDDCCD ",
  " DBBWDDDDDDDDDD ",
  "  DBWWWWWWWWWD  ",
  "   DRRRRRRRRD   ",
  "  DWWDBBWWDWBD  ",
  "  DBBDWWWWDBBD  ",
  "   DDDDDDDDDD   ",
  "    DBBD DBBD   ",
  "    DDDD DDDD   ",
];
const bug = [
  "  D       D  ",
  "   R     R   ",
  "  DRRRRRRRD  ",
  " DRRPPPPPRRD ",
  "DRRDDRRRDDRRD",
  "DRRWWRRRWWRRD",
  "DRRDDRRRDDRRD",
  " DRRRRRRRRRD ",
  "D DDDDDDDDD D",
  "D  D     D  D",
];
const colors: Record<string, string> = {
  D: "#11173f",
  W: "#fff9ed",
  B: "#7ea3ff",
  R: "#ff4259",
  P: "#ff98b7",
  C: "#52fff6",
  Y: "#fff078",
};
export function paint(
  c: CanvasRenderingContext2D,
  w: World,
  t: number,
  cover = false,
  still = false,
  ghost?: number[],
) {
  const lv = levels[w.level],
    s = lv.sky;
  const r = (
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
  ) => {
    c.fillStyle = color;
    c.fillRect(
      Math.round(x),
      Math.round(y),
      Math.round(width),
      Math.round(height),
    );
  };
  function sprite(
    rows: string[],
    x: number,
    y: number,
    scale: number,
    flip = false,
  ) {
    rows.forEach((row, j) =>
      Array.from(row).forEach((v, i) => {
        if (colors[v])
          r(
            x + scale * (flip ? row.length - 1 - i : i),
            y + j * scale,
            scale,
            scale,
            colors[v],
          );
      }),
    );
  }
  const g = c.createLinearGradient(0, 0, 0, 246);
  s.slice(0, 4).forEach((col, i) => g.addColorStop(i / 3, col));
  c.fillStyle = g;
  c.fillRect(0, 0, 480, 270);
  for (let i = 0; i < 52; i++) {
    const x = (17 + i * 179) % 480,
      y = (43 * i) % 126;
    r(x, y, 1, 1, "#ffffffa8");
    if (i % 6 === 0 && Math.sin(t * 2 + i) > 0.1) {
      r(x - 2, y, 5, 1, "white");
      r(x, y - 2, 1, 5, "white");
    }
  }
  const sunX = cover ? 374 : 340 - 12 * w.level;
  for (let j = -50; j < 51; j += 2) {
    const h = Math.round(Math.sqrt(2500 - j * j));
    if (j < 5 || j % 8 !== 0)
      r(sunX - h, 136 + j, 2 * h, 2, j < 0 ? "#fff4b8" : "#ffcf99");
  }
  for (let i = 0; i < 8; i++) {
    const x = ((i * 171 + t * (2 + (i % 3))) % 623) - 100,
      y = 43 + ((i * 37) % 115);
    for (let j = 0; j < 7; j++)
      r(
        x + j * 10,
        y - Math.round(Math.abs(Math.sin(j * 0.7 + i)) * 4) * 3,
        22,
        14,
        "#ffffff18",
      );
    r(x - 12, y + 11, 112, 3, "#ffdeeb66");
    r(x + 20, y + 19, 72, 2, "#fff0da66");
  }
  // Distant towers move more slowly than the dark foreground district.
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i < 27; i++) {
      const x = i * 22 - 12 - Math.round(w.x * (layer + 1) * 0.038);
      const y =
        142 +
        layer * 42 +
        Math.floor(68 * Math.abs(Math.sin(i * 73 + layer * 7 + w.level)));
      const col = s[4 + layer];
      r(x, y, 23, 270 - y, col);
      r(x + 4, y - 6, 12, 6, col);
      if (i % 4 === 1) {
        r(x + 8, y - 28, 2, 24, col);
        r(x + 8, y - 28, 2, 2, "#ffecbb");
      }
      r(x, y, 2, 260 - y, "#fff2ff24");
      for (let a = 0; a < 4; a++)
        for (let b = 0; b < 11; b++)
          if ((a * 73 + b * 13 + i * 31) % 11 < 5)
            r(
              x + 3 + 5 * a,
              y + 5 + b * 7,
              2,
              3,
              (i + b) % 4 === 0 ? "#ffdf9788" : "#96eaff55",
            );
    }
  }
  function platform(x: number, y: number, width: number, moving = false) {
    const top = moving ? "#ffacfb" : s[6];
    r(x - 1, y - 1, width + 2, 13, "#0b123c");
    r(x + 3, y + 12, width - 6, 4, "#0b123c");
    r(x, y, width, 3, top);
    r(x, y, width, 1, "#f3feff");
    r(x, y + 3, width, 3, "#28518a");
    for (let i = 4; i < width - 5; i += 10) {
      r(x + i, y + 7, 7, 3, "#293568");
      r(x + i, y + 7, 3, 1, top);
    }
    if (y > 233 || cover) {
      r(x + 3, y + 12, width - 6, 60, "#0b123c");
      for (let i = 8; i < width - 8; i += 17) {
        r(x + i, y + 12, 2, 4 + (i % 17), "#244080");
        r(x + i - 1, y + 15 + (i % 17), 4, 3, "#244080");
      }
    }
  }
  function chip(x: number, y: number, scale = 1) {
    y += Math.sin(t * 3 + x * 0.07) * 2;
    const width =
      scale * (3 + Math.round(Math.abs(Math.cos(t * 2 + x * 0.07)) * 3));
    r(x - width - 1, y - 5 * scale, width * 2 + 2, 10 * scale, "#9e460d");
    r(x - width + 2, y - 7 * scale, width * 2 - 4, 14 * scale, "#9e460d");
    r(x - width, y - 5 * scale, width * 2, 10 * scale, "#ffa21c");
    r(x - width + 2, y - 6 * scale, width * 2 - 4, 11 * scale, "#ffdf3e");
    r(x - width + 2, y - 5 * scale, width, 2 * scale, "#fffbb4");
    r(x - 1, y - 2 * scale, 2, 5 * scale, "#ff8e20");
    if (Math.sin(t * 4 + x) > 0.15) {
      r(x + width - 2, y - 10, 5, 1, "white");
      r(x + width, y - 12, 1, 5, "white");
    }
  }
  function robot(x: number, y: number, k: number) {
    const flip = w.dir < 0,
      dx = flip ? 1 : -1;
    const lift = Math.round(Math.sin(t * 4) * 0.55) * k;
    if (Math.abs(w.vx) > 10 && w.ground !== -1)
      y -= Math.abs(Math.round(Math.sin(t * 17) * 2));
    for (let i = 0; i < 10; i++)
      r(
        x + dx * (5 + i) * k,
        y - 6 * k + Math.round(Math.sin(i * 0.5 - t * 7) * k),
        k,
        2 * k,
        "#ff374e",
      );
    sprite(hero, x - 8 * k, y - 16 * k + lift, k, flip);
  }
  if (cover) {
    platform(0, 213, 152);
    platform(198, 186, 87);
    platform(340, 208, 140);
    robot(87, 213, 3);
    chip(157, 173, 2);
    chip(195, 154, 2);
    chip(235, 144, 2);
    sprite(bug, 384 + Math.sin(t * 1.6) * 27, 188, 2);
    return;
  }
  const platforms = shelves(w);
  platforms.forEach(({ x, y, width }, i) =>
    platform(x, y, width, !!lv.shelves[i][3]),
  );
  const gate = platforms[platforms.length - 1],
    cx = gate.x + gate.width / 2,
    h = gate.y;
  const open = w.collected === 7,
    light = open ? "#64ffcf" : "#afb6f9";
  r(cx - 14, h - 32, 28, 31, "#101343");
  r(cx - 11, h - 34, 22, 2, "#101343");
  r(cx - 12, h - 30, 24, 29, light);
  r(cx - 10, h - 28, 20, 27, "#27396f");
  if (open) {
    for (let i = 0; i < 7; i++)
      r(cx - 9, h - 2 - ((t * 28 + i * 5) % 26), 18, 2, "#56ffc5aa");
  } else {
    r(cx - 4, h - 21, 8, 7, light);
    r(cx - 2, h - 19, 4, 6, "#27396f");
    r(cx - 6, h - 16, 12, 7, light);
    r(cx - 1, h - 14, 2, 3, "#28325f");
  }
  lv.chips.forEach((id, i) => {
    if (!(w.collected & (1 << i))) {
      const p = platforms[id];
      chip(p.x + p.width / 2, p.y - 19);
    }
  });
  bugs(w).forEach((b) => {
    if (b.alive) sprite(bug, b.x - 6, b.y - 11, 1);
  });
  if (!still) w.particles.forEach((p) => r(p.x, p.y, 2, 2, p.color));
  const sample = ghost?.[Math.floor(w.t * 20)];
  if (sample && !still && w.phase === "play" && !w.assist) {
    c.globalAlpha = 0.38;
    robot(Math.floor(sample / 512), (sample % 512) - 64, 1);
    c.globalAlpha = 1;
  }
  if (!w.shield || still || Math.floor(t * 10) % 2) robot(w.x, w.y, 1);
  if (w.flash) {
    c.font = "bold 10px monospace";
    c.textAlign = "center";
    r(149, 7, 182, 18, "#11173f");
    c.fillStyle = "white";
    c.fillText("Collect all 3 chips first", 240, 20);
  }
}
