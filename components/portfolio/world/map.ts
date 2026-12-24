export type Point = { x: number; y: number };
export type Room = "village" | "projects" | "experience" | "skills";
export const locations = [
  "Projects",
  "Experience",
  "Skills",
  "Writing",
  "Arcade",
  "Contact",
];
export const rooms: Room[] = ["projects", "experience", "skills"];
export const spawn = { x: 316, y: 208 };
export const gems = [
  { x: 56, y: 188 },
  { x: 224, y: 132 },
  { x: 380, y: 264 },
  { x: 472, y: 336 },
  { x: 584, y: 192 },
  { x: 204, y: 324 },
];
export const labels = {
  village: locations,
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
  return labels[room].map((name, i) => ({
    name,
    x: (room === "village" ? [132, 316, 508] : [156, 316, 476])[i % 3],
    y: i < 3 ? 152 : 312,
  }));
}
const destinations = {
  village: makeSites("village"),
  projects: makeSites("projects"),
  experience: makeSites("experience"),
  skills: makeSites("skills"),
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
      Math.abs(x - p.x) < (room === "village" ? 51 : 39) &&
      y >= p.y - (room === "village" ? 64 : 52) &&
      y < p.y + 5
    )
      return false;
  return true;
}
export const door = (p: Point) => ({ x: p.x, y: p.y + 16 });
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
