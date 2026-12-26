// A deterministic read-only traffic model. Rates are requests per second.
export const parts = {
  users: {
    label: "Users",
    capacity: Infinity,
    cost: 0,
    help: "The traffic slider controls incoming requests.",
  },
  lb: {
    label: "Balancer",
    capacity: 600,
    cost: 1,
    help: "Splits traffic across connected APIs and skips offline ones.",
  },
  api: {
    label: "API",
    capacity: 150,
    cost: 3,
    help: "Processes 150 requests/s. Connect to a cache or a database.",
  },
  cache: {
    label: "Cache",
    capacity: 400,
    cost: 2,
    help: "Serves 75% of reads locally. The remaining reads need a database.",
  },
  db: {
    label: "Database",
    capacity: 90,
    cost: 4,
    help: "Completes 90 reads/s. Excess reads fail immediately.",
  },
} as const;
export type Kind = keyof typeof parts;
export type Unit = {
  id: number;
  kind: Kind;
  x: number;
  y: number;
  down?: boolean;
};
export type Edge = [number, number];
export type Graph = { nodes: Unit[]; edges: Edge[] };
export const starter: Graph = {
  nodes: [
    { id: 1, kind: "users", x: 0, y: 1 },
    { id: 2, kind: "lb", x: 1, y: 1 },
    { id: 3, kind: "api", x: 2, y: 1 },
    { id: 4, kind: "db", x: 4, y: 1 },
  ],
  edges: [
    [1, 2],
    [2, 3],
    [3, 4],
  ],
};
export const targets: Record<Kind, Kind[]> = {
  users: ["lb"],
  lb: ["api"],
  api: ["cache", "db"],
  cache: ["db"],
  db: [],
};
export function wire(graph: Graph, a: number, b: number): Graph {
  const src = graph.nodes.find((n) => n.id === a),
    dest = graph.nodes.find((n) => n.id === b);
  if (
    !src ||
    !dest ||
    !targets[src.kind].includes(dest.kind) ||
    graph.edges.some(([i, j]) => i === a && j === b)
  )
    return graph;
  return { ...graph, edges: [...graph.edges, [a, b]] };
}
export function place(graph: Graph, item: Unit): Graph {
  const old = graph.nodes.find((n) => n.id === item.id);
  if (
    graph.nodes.some(
      (n) => n.id !== item.id && n.x === item.x && n.y === item.y,
    )
  )
    return graph;
  const nodes = old
    ? graph.nodes.map((n) => (n.id === item.id ? item : n))
    : [...graph.nodes, item];
  // Inserting a cache on an existing horizontal API-to-DB line rewires it atomically.
  if (item.kind === "cache" && !graph.edges.some((e) => e.includes(item.id))) {
    const hit = graph.edges.find(([a, b]) => {
      const src = nodes.find((n) => n.id === a)!,
        dest = nodes.find((n) => n.id === b)!;
      return (
        src.kind === "api" &&
        dest.kind === "db" &&
        src.y === item.y &&
        dest.y === item.y &&
        src.x < item.x &&
        item.x < dest.x
      );
    });
    if (hit)
      return {
        nodes,
        edges: [
          ...graph.edges.filter((e) => e !== hit),
          [hit[0], item.id],
          [item.id, hit[1]],
        ],
      };
  }
  return { nodes, edges: graph.edges };
}
export function simulate({ nodes, edges }: Graph, traffic: number) {
  const input: Record<number, number> = {},
    loss: Record<number, number> = {},
    rates: Record<string, number> = {};
  let served = 0,
    cost = 0,
    hits = 0;
  for (const n of nodes) {
    input[n.id] = n.kind === "users" ? traffic : 0;
    loss[n.id] = 0;
    cost += parts[n.kind].cost;
  }
  for (const kind of Object.keys(parts) as Kind[]) {
    for (const n of nodes.filter((n) => n.kind === kind)) {
      const offered = input[n.id];
      let forward = n.down ? 0 : Math.min(offered, parts[kind].capacity);
      loss[n.id] = offered - forward;
      if (kind === "db") {
        served += forward;
        continue;
      }
      if (kind === "cache") {
        hits += forward * 0.75;
        served += forward * 0.75;
        forward *= 0.25;
      }
      const paths = edges.filter(
        ([a, b]) => a === n.id && !nodes.find((x) => x.id === b)?.down,
      );
      if (!paths.length) loss[n.id] += forward;
      for (const [, b] of paths) {
        const rate = forward / paths.length;
        input[b] += rate;
        rates[n.id + "-" + b] = rate;
      }
    }
  }
  return {
    input,
    loss,
    rates,
    cost,
    hits,
    served,
    dropped: Math.max(0, traffic - served),
  };
}
export const levels = [
  { title: "Save the database", load: 120, budget: 12 },
  { title: "Handle the rush", load: 260, budget: 14 },
  { title: "Survive an API outage", load: 260, budget: 17 },
];
export function cleared(g: Graph, level: number) {
  const { load, budget } = levels[level];
  const result = simulate(g, load);
  if (result.dropped > 0.0001 || result.cost > budget) return false;
  if (level !== 2) return true;
  return g.nodes
    .filter((n) => n.kind === "api" && !n.down)
    .every(
      (api) =>
        simulate(
          {
            ...g,
            nodes: g.nodes.map((n) => (n === api ? { ...n, down: true } : n)),
          },
          load,
        ).dropped < 0.0001,
    );
}
