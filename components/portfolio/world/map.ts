export type Point = { x: number; y: number };
export type Room =
  | "village"
  | "projects"
  | "experience"
  | "skills"
  | "writing"
  | "arcade"
  | "contact";
export const locations = [
  "Projects",
  "Experience",
  "Skills",
  "Writing",
  "Arcade",
  "Contact",
];
export const rooms: Room[] = [
  "projects",
  "experience",
  "skills",
  "writing",
  "arcade",
  "contact",
];
export const spawn = { x: 316, y: 208 };
export const gems = [
  { x: 56, y: 188 },
  { x: 224, y: 132 },
  { x: 380, y: 264 },
  { x: 564, y: 284 },
  { x: 584, y: 192 },
  { x: 204, y: 324 },
];
export const labels = {
  village: locations,
  writing: ["Reading desk"],
  arcade: ["Packet Quest", "Architecture lab"],
  contact: ["Mailbox", "About Ankit"],
  projects: [
    "Stage",
    "Reporting",
    "NAV Oversight",
    "Trade Connect",
    "Design System",
    "Component MCP",
  ],
  experience: [
    "OSTTRA",
    "HUB",
    "Syfe",
    "Meddo Health",
    "MAQ Software",
    "HackerEarth",
  ],
  skills: ["Frontend", "Backend", "Data", "Cloud", "AI tooling", "Testing"],
};
function makeSites(room: Room) {
  const many = labels[room].length === 6;
  return labels[room].map((name, i) => ({
    name,
    x:
      room === "village"
        ? [132, 316, 508][i % 3]
        : many
          ? [188, 316, 444, 156, 216, 476][i]
          : room === "writing"
            ? 316
            : 244 + i * 144,
    y:
      room === "village"
        ? i < 3
          ? 120
          : 300
        : many
          ? [132, 132, 132, 216, 292, 252][i]
          : 152,
    facing: room === "village" && i >= 3 ? -1 : 1,
  }));
}
const destinations = {
  village: makeSites("village"),
  projects: makeSites("projects"),
  experience: makeSites("experience"),
  skills: makeSites("skills"),
  writing: makeSites("writing"),
  arcade: makeSites("arcade"),
  contact: makeSites("contact"),
};
export function sites(room: Room) {
  return destinations[room];
}
export function river(y: number) {
  return 412 + Math.round(Math.sin((y + 42) * 0.024) * 5) * 2;
}
export function canWalk(room: Room, x: number, y: number) {
  if (room === "village") {
    if (x < 48 || x > 592 || y < 104 || y > 348) return false;
    if (Math.abs(x - river(y)) < 23 && (y < 192 || y > 220)) return false;
  } else if (x < 92 || x > 540 || y < 104 || y > 348) return false;
  for (const p of sites(room))
    if (
      Math.abs(x - p.x) < (room === "village" ? 54 : 30) &&
      (y - p.y) * p.facing >= -(room === "village" ? 80 : 38) &&
      (y - p.y) * p.facing < (room === "village" ? 8 : 10)
    )
      return false;
  return true;
}
export const door = (p: Point & { facing?: number }) => ({
  x: p.x,
  y: p.y + 20 * (p.facing ?? 1),
});
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);
// Breadth-first search over 4-pixel cells. Clicks on blocked terrain resolve to the nearest reachable cell.
export function route(room: Room, from: Point, to: Point) {
  const stride = 160,
    key = (x: number, y: number) => (y / 4) * stride + x / 4;
  const cell = (n: number) => ({
    x: (n % stride) * 4,
    y: Math.floor(n / stride) * 4,
  });
  const start = key(Math.round(from.x / 4) * 4, Math.round(from.y / 4) * 4);
  const parents = new Map<number, number>([[start, -1]]),
    queue = [start];
  let best = start,
    d = Infinity;
  for (let i = 0; i < queue.length; i++) {
    const k = queue[i],
      p = cell(k),
      cost = distance(p, to);
    if (cost < d) {
      d = cost;
      best = k;
    }
    if (d <= 2) break;
    for (const delta of [
      1,
      -1,
      stride,
      -stride,
      stride + 1,
      stride - 1,
      1 - stride,
      -1 - stride,
    ]) {
      const n = k + delta;
      if (parents.has(n)) continue;
      const v = cell(n);
      if (!canWalk(room, v.x, v.y)) continue;
      if (
        v.x !== p.x &&
        v.y !== p.y &&
        (!canWalk(room, p.x, v.y) || !canWalk(room, v.x, p.y))
      )
        continue;
      parents.set(n, k);
      queue.push(n);
    }
  }
  const path = [];
  for (let k = best; k !== start; k = parents.get(k)!) path.push(cell(k));
  return path.reverse();
}
