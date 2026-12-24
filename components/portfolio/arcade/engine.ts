// World coordinates are logical pixels. Player and pickup positions use the bottom centre.
type Shelf = [x: number, y: number, width: number, travel?: number];
type Level = {
  name: string;
  sky: string[];
  shelves: Shelf[];
  chips: number[];
  bugs: number[];
  par: number;
  question: string;
  choices: string[];
  answer: number;
  note: string;
};
export const levels: Level[] = [
  {
    name: "Demo Heights",
    sky: [
      "#3231ae",
      "#6071ff",
      "#ffadbd",
      "#ffd493",
      "#6163bd",
      "#303784",
      "#55fadb",
    ],
    par: 14,
    shelves: [
      [0, 248, 480],
      [78, 202, 96],
      [201, 158, 86],
      [311, 116, 66],
      [395, 77, 85],
    ],
    chips: [1, 2, 3],
    bugs: [0],
    question:
      "The demo generator needs to find a table component. What should it query?",
    choices: [
      "The deployment log",
      "The component MCP server",
      "The browser history",
    ],
    answer: 1,
    note: "MCP exposes the available components and their inputs to the coding assistant.",
  },
  {
    name: "Version Valley",
    sky: [
      "#400f86",
      "#a336cc",
      "#fe6689",
      "#ffc473",
      "#90389f",
      "#411d72",
      "#ffcf63",
    ],
    par: 18,
    shelves: [
      [0, 248, 480],
      [110, 204, 88],
      [20, 156, 74],
      [113, 110, 87],
      [230, 146, 85],
      [345, 183, 74],
      [393, 100, 87],
    ],
    chips: [2, 3, 5],
    bugs: [1, 4],
    question:
      "The report changed while you were reviewing it. What should happen to sign-off?",
    choices: [
      "Approve the older copy",
      "Overwrite the new data",
      "Block and review the new version",
    ],
    answer: 2,
    note: "A version check ties approval to the exact figures the reviewer inspected.",
  },
  {
    name: "Balance Bay",
    sky: [
      "#082c75",
      "#0068bf",
      "#17cccc",
      "#f2fdca",
      "#228799",
      "#154372",
      "#adff63",
    ],
    par: 20,
    shelves: [
      [0, 248, 480],
      [64, 198, 65],
      [168, 161, 72, 38],
      [304, 204, 74],
      [382, 151, 82],
      [257, 103, 82],
      [91, 79, 91],
    ],
    chips: [1, 4, 5],
    bugs: [0, 2],
    question:
      "Assets are $1,050,000 and liabilities are $50,000. What is NAV per unit for 100,000 units?",
    choices: ["$10.00", "$10.50", "$11.00"],
    answer: 0,
    note: "Subtract liabilities from assets and divide the remaining $1 million by 100,000 units.",
  },
  {
    name: "Socket City",
    sky: [
      "#141058",
      "#372194",
      "#ff65b2",
      "#ffb687",
      "#552583",
      "#271358",
      "#4dfbf4",
    ],
    par: 22,
    shelves: [
      [0, 248, 151],
      [190, 248, 94],
      [330, 248, 150],
      [95, 200, 63],
      [210, 156, 65, 42],
      [338, 188, 62],
      [388, 111, 84],
      [235, 77, 78],
    ],
    chips: [3, 5, 6],
    bugs: [1, 4, 6],
    question:
      "How can a server deliver trade updates over a persistent two-way connection?",
    choices: ["Reload the page", "Use a WebSocket", "Send a daily export"],
    answer: 1,
    note: "A WebSocket lets the server push changes to the trading interface as they arrive.",
  },
  {
    name: "Pattern Peaks",
    sky: [
      "#2d1554",
      "#7050d4",
      "#ff99cf",
      "#fbdfac",
      "#8659bb",
      "#422369",
      "#ffdf73",
    ],
    par: 25,
    shelves: [
      [0, 248, 125],
      [176, 248, 138],
      [365, 248, 115],
      [94, 197, 64, 28],
      [224, 175, 56],
      [350, 176, 56, 31],
      [200, 100, 64, 43],
      [38, 112, 76],
      [386, 92, 79],
    ],
    chips: [7, 4, 5],
    bugs: [1, 3, 6, 2],
    question:
      "Five teams need a consistent input field. Where should its shared behaviour live?",
    choices: [
      "Five copied files",
      "A screenshot",
      "A versioned component package",
    ],
    answer: 2,
    note: "Teams can adopt tested fixes from the shared package without duplicating the implementation.",
  },
  {
    name: "Agent Summit",
    sky: [
      "#070f39",
      "#163084",
      "#575bdb",
      "#ff7db0",
      "#36318f",
      "#141749",
      "#7affb4",
    ],
    par: 28,
    shelves: [
      [0, 248, 102],
      [164, 248, 87],
      [322, 248, 158],
      [87, 197, 57, 40],
      [200, 156, 60],
      [330, 196, 72],
      [386, 110, 73],
      [244, 81, 66, 43],
      [52, 83, 75],
    ],
    chips: [5, 6, 7],
    bugs: [1, 3, 4, 5, 7],
    question:
      "An assistant invents a property on a component. What is the best first check?",
    choices: [
      "Inspect its actual props via MCP",
      "Disable type checking",
      "Rename the component",
    ],
    answer: 0,
    note: "Checking the component contract gives the assistant evidence for which inputs it can use.",
  },
];
export type Phase = "ready" | "play" | "paused" | "lost" | "won";
export type Input = { left: boolean; right: boolean; jump: boolean };
export const emptyInput = (): Input => ({
  left: false,
  right: false,
  jump: false,
});
export function start(level: number, assist = false) {
  return {
    level,
    assist,
    phase: "ready" as Phase,
    x: 33,
    y: 248,
    vx: 0,
    vy: 0,
    dir: 1,
    ground: 0,
    jumps: 0,
    coyote: 0,
    health: 3,
    shield: 0,
    collected: 0,
    t: 0,
    trace: [] as number[],
    flash: 0,
    squashed: 0,
    particles: [] as {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      color: string;
    }[],
  };
}
export type World = ReturnType<typeof start>;
export function shelves(w: World) {
  return levels[w.level].shelves.map(([x, y, width, d = 0], i) => ({
    x: x + d * Math.sin(w.t * 1.8 + i),
    y,
    width,
  }));
}
export function bugs(w: World) {
  const platforms = shelves(w);
  return levels[w.level].bugs.map((id, i) => {
    const p = platforms[id];
    return {
      x:
        p.x +
        p.width / 2 +
        (p.width / 2 - 11) * Math.sin(w.t * (id === 0 ? 0.76 : 2.1) + i),
      y: p.y,
      alive: !(w.squashed & (1 << i)),
    };
  });
}
export function burst(w: World, x: number, y: number, color: string) {
  for (let j = 0; j < 14; j++)
    w.particles.push({
      x,
      y,
      vx: 90 * Math.sin(j * 2.4),
      vy: -50 + 70 * Math.cos(j * 2.4),
      life: 0.4 + j * 0.013,
      color,
    });
}
function damage(w: World) {
  if (!w.assist) w.health--;
  if (!w.health) {
    w.phase = "lost";
    return;
  }
  Object.assign(w, {
    x: 33,
    y: 248,
    vx: 0,
    vy: 0,
    jumps: 0,
    ground: 0,
    shield: 1.8,
  });
  burst(w, w.x, w.y - 8, "#fff");
}
export const step = 1 / 120;
export function tick(w: World, input: Input) {
  if (w.phase !== "play") return;
  const dt = step,
    level = levels[w.level],
    before = shelves(w);
  // Record up to three minutes at 20 Hz for a local personal-best ghost.
  if (!w.assist && w.t < 180 && w.trace.length <= Math.floor(w.t * 20)) {
    w.trace.push(Math.round(w.x) * 512 + Math.round(w.y) + 64);
  }
  w.t += dt;
  w.shield = Math.max(0, w.shield - dt);
  w.flash = Math.max(0, w.flash - dt);
  const platforms = shelves(w);
  if (w.ground >= 0) {
    w.x += platforms[w.ground].x - before[w.ground].x;
    w.coyote = 0.085;
  } else w.coyote = Math.max(0, w.coyote - dt);
  const direction = Number(input.right) - Number(input.left);
  if (direction) w.dir = direction;
  w.vx += (direction * 138 - w.vx) * 0.22;
  if (input.jump) {
    if (w.coyote <= 0 && w.jumps === 0) w.jumps = 1;
    if (w.jumps < 2) {
      w.vy = -281;
      w.jumps++;
      w.ground = -1;
      w.coyote = 0;
      burst(w, w.x, w.y, "#bcfaff");
    }
    input.jump = false;
  }
  w.x = Math.max(8, Math.min(472, w.x + w.vx * dt));
  const prev = w.y;
  w.vy += 770 * dt;
  w.y += w.vy * dt;
  w.ground = -1;
  platforms.forEach(({ x, y, width }, i) => {
    if (
      w.vy >= 0 &&
      prev <= y &&
      w.y >= y &&
      w.x >= x - 4 &&
      w.x <= x + width + 4
    ) {
      w.y = y;
      w.vy = 0;
      w.ground = i;
      w.jumps = 0;
    }
  });
  w.particles = w.particles.filter((p) => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 190 * dt;
    p.life -= dt;
    return p.life > 0;
  });
  if (w.y > 293) {
    damage(w);
    return;
  }
  for (const [i, b] of bugs(w).entries()) {
    if (
      !b.alive ||
      w.shield ||
      Math.abs(w.x - b.x) > 13 ||
      w.y < b.y - 13 ||
      w.y > b.y + 14
    )
      continue;
    if (w.vy > 0 && prev <= b.y - 9) {
      w.squashed |= 1 << i;
      w.vy = -215;
      w.jumps = 1;
      w.coyote = 0;
      burst(w, b.x, b.y - 8, "#ff647b");
    } else if (!w.assist) {
      damage(w);
      return;
    }
  }
  level.chips.forEach((id, i) => {
    const p = platforms[id],
      x = p.x + p.width / 2;
    if (
      !(w.collected & (1 << i)) &&
      Math.abs(w.x - x) < 14 &&
      Math.abs(w.y - p.y + 9) < 20
    ) {
      w.collected |= 1 << i;
      burst(w, x, p.y - 16, "#ffdb43");
    }
  });
  const gate = platforms[platforms.length - 1];
  if (
    Math.abs(w.x - gate.x - gate.width / 2) < 16 &&
    Math.abs(w.y - gate.y) < 22
  ) {
    if (w.collected === 7) w.phase = "won";
    else w.flash = 1.4;
  }
}
export function stars(w: World) {
  return w.assist
    ? 1
    : 1 + Number(w.health === 3) + Number(w.t <= levels[w.level].par);
}
