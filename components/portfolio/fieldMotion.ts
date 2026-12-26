type Ctx = CanvasRenderingContext2D;
const { sin, cos, PI } = Math,
  tau = 2 * PI;
const ink = "#071b2c",
  cream = "#fff2c1";
function disc(c: Ctx, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}
function stroke(c: Ctx, color: string, width: number, ...points: number[]) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.stroke();
}
// Each interval ends in a racket contact, court bounce or camera cut.
// Interpolate projected radius with depth and apply gravity between contacts.
const shots = [
  [
    [0, 750, 475, 10, 210],
    [0.28, 1060, 663, 30, 110],
    [0.5, 1002, 195, 46, 75],
    [0.85, 1068, 499, 10, 240],
    [1, 800, -35, 21, 0],
  ],
  [
    [0, 1080, 305, 36, 130],
    [0.5, 750, 40, 16, 135],
    [0.87, 347, 615, 45, 80],
    [1, -100, 190, 105, 0],
  ],
];
export function trajectory(scene: number, p: number) {
  const keys = shots[scene];
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
  const [start, x, y, r, h] = keys[i],
    [end, X, Y, R] = keys[i + 1];
  const t = (p - start) / (end - start);
  return {
    x: x + (X - x) * t,
    y: y + (Y - y) * t - 4 * h * t * (1 - t),
    r: r + (R - r) * t,
  };
}
function rally(c: Ctx, scene: number, p: number) {
  const { x, y, r } = trajectory(scene, p);
  for (let i = 9; i > 0; i--) {
    const b = trajectory(scene, Math.max(0, p - i * 0.005));
    disc(c, b.x, b.y, b.r * (1 - i / 11), "rgba(255,230,70,.17)");
  }
  c.save();
  c.translate(x, y);
  const f = c.createRadialGradient(-r * 0.35, -r * 0.5, 0, 0, 0, r);
  f.addColorStop(0, "#ffffab");
  f.addColorStop(0.65, "#f4ee15");
  f.addColorStop(1, "#b88e02");
  c.fillStyle = f;
  c.beginPath();
  c.arc(0, 0, r, 0, tau);
  c.fill();
  c.rotate(p * 19);
  c.strokeStyle = cream;
  c.lineWidth = r * 0.095;
  for (const d of [-1, 1]) {
    c.beginPath();
    c.moveTo(-r * 0.84, d * r * 0.54);
    c.quadraticCurveTo(0, -d * 0.05 * r, r * 0.84, d * r * 0.54);
    c.stroke();
  }
  const flash = Math.abs(p - 0.5) / 0.065;
  if (flash < 1)
    for (let i = 0; i < 12; i++) {
      c.rotate(tau / 12);
      stroke(c, cream, 3, 0, r + 9 + flash * 36, 0, r + 48);
    }
  c.restore();
}
function trek(c: Ctx, scene: number, p: number) {
  // Birds at different depths, then the near ridge and a planted-foot walking cycle.
  for (let i = 0; i < 6; i++) {
    const x = 940 - 545 * p + i * 46,
      y = 160 + Math.abs(3 - i) * 18 + 20 * sin(p * 5 + i * 0.45),
      wing = 8 * sin(25 * p + i);
    stroke(c, ink, 3, x - 12, y + wing, x, y, x + 11, y + wing);
  }
  const ground = (x: number) => 765 - 0.075 * x + 7 * sin(x / 95);
  c.fillStyle = ink;
  c.beginPath();
  c.moveTo(0, 800);
  for (let x = 0; x <= 1200; x += 4)
    c.lineTo(x, ground(x) + 2 * sin(x * 32) + 3 * sin(x * 15));
  c.lineTo(1200, 800);
  c.fill();
  for (let i = 0; i < 110; i++) {
    const x = (i * 173) % 1200;
    stroke(
      c,
      "#b38d58",
      1.7,
      x,
      ground(x) + 7,
      x + 3 + (i % 15),
      ground(x) + 5,
    );
  }
  const x = 140 + p * 880,
    angle = p * 10 * tau;
  c.save();
  c.translate(x, ground(x));
  const hip = -77 + 3 * cos(angle * 2);
  for (const s of [-1, 1]) {
    const t = angle + (s === 1 ? 0 : PI),
      foot = 22 * cos(t),
      lift = -16 * Math.max(0, -sin(t)),
      knee = foot * 0.46 + 9 - lift * 0.65;
    stroke(c, ink, 18, 0, hip, knee, -41 + lift * 0.4, foot, lift - 7);
    stroke(
      c,
      "#365161",
      4,
      5,
      hip,
      knee + 6,
      -41 + lift * 0.4,
      foot + 5,
      lift - 7,
    );
    stroke(c, ink, 12, foot - 3, lift - 5, foot + 11, lift - 6);
    const hand = 36 - foot * 0.83;
    stroke(c, ink, 4, hand + 3, hip - 43, hand - 20 + lift, 0);
    stroke(c, ink, 15, 13, hip - 54, 12, hip - 26, hand, hip - 34);
  }
  stroke(c, ink, 36, 0, hip - 8, 13, hip - 54);
  stroke(c, "#e45421", 31, 0, hip - 11, 13, hip - 55);
  stroke(c, ink, 32, -23, hip - 24, -13, hip - 63);
  stroke(c, "#32505c", 22, -24, hip - 24, -14, hip - 63);
  stroke(c, cream, 3, -35, hip - 46, -7, hip - 40);
  disc(c, 18, hip - 76, 17, ink);
  stroke(c, ink, 6, 8, hip - 82, 44, hip - 83);
  stroke(c, cream, 3, 5, hip - 86, 29, hip - 87);
  stroke(
    c,
    ink,
    16,
    11,
    hip - 52,
    13,
    hip - 27,
    36 - 18 * cos(angle),
    hip - 34,
  );
  stroke(
    c,
    "#ff7738",
    10,
    11,
    hip - 52,
    13,
    hip - 27,
    36 - 18 * cos(angle),
    hip - 34,
  );
  c.restore();
  for (let i = 0; i < 32; i++) {
    const u = (i * 331 + p * 590) % 1200,
      v = (i * 113 + p * 220 + 35 * sin(i + p * 9)) % 800;
    if (scene) {
      c.save();
      c.translate(u, v);
      c.rotate(i + 9 * p);
      c.fillStyle = i % 2 ? "#ff9989" : "#ffe2bf";
      c.beginPath();
      c.ellipse(0, 0, 2, 5, 0, 0, tau);
      c.fill();
      c.restore();
    } else disc(c, u, v, 1 + (i % 3), "#fff9e2aa");
  }
}
function ride(c: Ctx, p: number, bike: HTMLImageElement) {
  if (!bike.naturalWidth) return;
  const width = 618,
    scale = width / 480,
    x = -40 + 670 * p,
    y = 748 + 2 * sin(p * 52);
  for (let i = 0; i < 48; i++) {
    const d = (i * 151 + 3600 - 2400 * p) % 1200,
      ground = 754 + (i % 45);
    stroke(
      c,
      i % 3 ? "#ffdfaa80" : "#39251380",
      2,
      d,
      ground,
      d + 8 + (i % 21),
      ground,
    );
  }
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.fillStyle = "#271b1c88";
  c.beginPath();
  c.ellipse(247, -3, 224, 12, 0, 0, tau);
  c.fill();
  for (let i = 0; i < 53; i++) {
    const u = (p * 5 + i * 0.317) % 1;
    c.globalAlpha = 0.67 * (1 - u);
    disc(
      c,
      90 - u * (180 + i * 3),
      -10 - u * (20 + i * 2) + 12 * sin(i),
      3 + u * (i % 19),
      i % 3 ? "#ffe2af" : "#ad7648",
    );
  }
  c.globalAlpha = 1;
  c.drawImage(bike, 0, -320, 480, 320);
  for (const hub of [96, 390]) {
    c.save();
    c.translate(hub, -66);
    c.rotate((x + p * 2400) / (scale * 66));
    for (let i = 0; i < 18; i++) {
      c.rotate(tau / 18);
      stroke(c, "#fff8dd90", 1, 2, 26, 0, 46);
      if (i % 6 === 0) {
        c.strokeStyle = "#fcefdba1";
        c.lineWidth = 2;
        c.beginPath();
        c.arc(0, 0, 57, 0, 0.24);
        c.stroke();
      }
    }
    c.restore();
  }
  c.restore();
}
export function drawField(
  c: Ctx,
  chapter: string,
  progress: number,
  bike: HTMLImageElement,
) {
  c.clearRect(0, 0, 1200, 800);
  c.lineCap = "round";
  c.lineJoin = "round";
  const scene = progress >= 0.5 ? 1 : 0,
    p = progress * 2 - scene;
  if (chapter === "trail") trek(c, scene, progress);
  else if (chapter === "court") rally(c, scene, p);
  else ride(c, progress, bike);
}
