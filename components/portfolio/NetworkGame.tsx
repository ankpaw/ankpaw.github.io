import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  Users,
  Network,
  Server,
  Database,
  Zap,
  Undo2,
  RotateCcw,
  Play,
  Pause,
  Trash2,
  Copy,
  Power,
  Unplug,
  Lightbulb,
  Check,
  Activity,
  Plus,
} from "lucide-react";
import {
  parts,
  starter,
  targets,
  wire,
  place,
  simulate,
  levels,
  cleared,
  type Graph,
  type Kind,
  type Unit,
} from "./network";
import "./network.css";

const icons = {
  users: Users,
  lb: Network,
  api: Server,
  cache: Zap,
  db: Database,
};
const shelf: Kind[] = ["lb", "api", "cache", "db"];
const cols = { users: 0, lb: 1, api: 2, cache: 3, db: 4 };
const names = (n: Unit) => parts[n.kind].label + " " + n.id;
const fmt = (v: number) => String(+v.toFixed(2));
type Drag = {
  kind: Kind;
  mode: "add" | "move" | "wire";
  id: number;
  startX: number;
  startY: number;
  px: number;
  py: number;
  moved: boolean;
};
const hints = [
  "Drop a cache on the dotted slot between API and database. It can answer three of every four reads.",
  "Select the API and use Duplicate. Both copies share incoming traffic and feed the same cache.",
  "Three connected APIs leave two online during an outage. Each must have a path to storage.",
];
const blank: Graph = { nodes: [starter.nodes[0]], edges: [] };
function Timeline({
  live,
  served,
  failed,
}: {
  live: boolean;
  served: number;
  failed: number;
}) {
  const [samples, push] = useState<number[][]>([]);
  useEffect(() => {
    if (!live) return;
    const id = setInterval(
      () => push((old) => [...old.slice(-23), [served, failed]]),
      1000,
    );
    return () => clearInterval(id);
  }, [live, served, failed]);
  const scale = Math.max(120, ...samples.map(([s, f]) => s + f));
  return (
    <div
      className="ngTrend"
      aria-label="Traffic history for the last 24 simulated seconds"
    >
      <b>{live ? "LIVE" : "PAUSED"} · 24s</b>
      <div aria-hidden="true">
        {samples.map(([s, f], i) => (
          <i key={i}>
            <b style={{ height: (s / scale) * 100 + "%" }} />
            <em style={{ height: (f / scale) * 100 + "%" }} />
          </i>
        ))}
      </div>
      <b>Served</b>
      <b>Failed</b>
    </div>
  );
}
export default function NetworkGame({ active }: { active: boolean }) {
  const [graph, setGraph] = useState(starter),
    [history, save] = useState<Graph[]>([]),
    [selected, pick] = useState(4),
    [source, link] = useState<number | null>(null),
    [level, setLevel] = useState(0),
    [base, setBase] = useState(120),
    [wave, auto] = useState(false),
    [phase, advance] = useState(0),
    [paused, pause] = useState(false),
    [hint, tips] = useState(false),
    [msg, say] = useState(""),
    [clock, tick] = useState(0),
    [won, win] = useState(false),
    [vertical, flip] = useState(false);
  const board = useRef<HTMLDivElement>(null),
    serial = useRef(5),
    [drag, showDrag] = useState<Drag | null>(null),
    gesture = useRef<Drag | null>(null);
  const [visible, see] = useState(false);
  useEffect(() => {
    const el = board.current!;
    const resize = new ResizeObserver(() => {
      if (el.clientWidth) flip(el.clientWidth < 700);
    });
    const observer = new IntersectionObserver(([e]) => see(e.isIntersecting));
    resize.observe(el);
    observer.observe(el.parentElement!);
    return () => {
      resize.disconnect();
      observer.disconnect();
    };
  }, []);
  const goal = levels[level],
    testing = clock > 0,
    live = active && visible && !paused;
  const load = wave
    ? Math.min(600, base + [0, 20, 40, 110, 150, 60, 30, 10][phase])
    : base;
  function traffic(n: number) {
    auto(false);
    setBase(n);
  }
  useEffect(() => {
    if (!live || !wave) return;
    const id = setInterval(() => advance((n) => (n + 1) % 8), 2000);
    return () => clearInterval(id);
  }, [live, wave]);
  const outage =
    testing && level === 2 && clock >= 3
      ? graph.nodes.find((n) => n.kind === "api" && !n.down)?.id
      : undefined;
  const current = outage
    ? {
        ...graph,
        nodes: graph.nodes.map((n) =>
          n.id === outage ? { ...n, down: true } : n,
        ),
      }
    : graph;
  const r = simulate(current, load);
  const find = (id: number) => current.nodes.find((n) => n.id === id)!;
  const chosen = find(selected) || find(1),
    from = source ? find(source) : null;
  const trouble = current.nodes
    .filter((n) => r.loss[n.id] > 0.0001)
    .sort((a, b) => r.loss[b.id] - r.loss[a.id])[0];
  const noRoute =
    trouble &&
    trouble.kind !== "db" &&
    !current.edges.some(([a, b]) => a === trouble.id && !find(b).down);
  const bad = r.dropped > 0.0001,
    over = r.cost > goal.budget;
  const issue = trouble
    ? names(trouble) +
      (noRoute ? " has no live destination." : " is overloaded.") +
      " " +
      fmt(r.loss[trouble.id]) +
      " failed/s."
    : over
      ? "Over budget by " + (r.cost - goal.budget) + " credits."
      : load === 0
        ? "Increase traffic to send requests."
        : "All requests served.";
  useEffect(() => {
    if (!testing || !live) return;
    const id = setTimeout(() => {
      if (clock < 6) {
        tick(clock + 1);
        return;
      }
      const ok = cleared(graph, level);
      tick(0);
      win(ok);
      say(
        ok
          ? level === 2
            ? "All three missions complete. Your system survives any single API failure."
            : "Mission cleared. Keep your design for the next round."
          : over
            ? "Test failed. Remove unused components to reduce cost."
            : bad
              ? "Test failed. " + issue
              : "Test failed. Every API needs a backup route.",
      );
    }, 1000);
    return () => clearTimeout(id);
  }, [testing, live, clock, level, graph, issue, over, bad]);
  function cancel() {
    tick(0);
    win(false);
    say("");
    link(null);
  }
  function commit(g: Graph, id = selected) {
    if (g === graph) return;
    save((h) => [...h.slice(-29), graph]);
    setGraph(g);
    pick(id);
    cancel();
  }
  function reset(empty = false) {
    commit(empty ? blank : starter, empty ? 1 : 4);
    cancel();
    pick(empty ? 1 : 4);
    traffic(goal.load);
    pause(false);
    tips(false);
  }
  function add(kind: Kind, xy?: { x: number; y: number }, clone?: Unit) {
    const cells = [0, 1, 2, 3, 4]
      .flatMap((x) => [1, 0, 2].map((y) => ({ x, y })))
      .sort((a, b) => Math.abs(a.x - cols[kind]) - Math.abs(b.x - cols[kind]));
    const pos =
      xy ||
      cells.find((p) => !graph.nodes.some((n) => n.x === p.x && n.y === p.y));
    if (!pos) {
      say("Board full. Remove a component first.");
      return;
    }
    const id = serial.current++,
      n = { kind, id, ...pos };
    let g = place(graph, n);
    if (g === graph) {
      say("That slot is occupied. Try a free slot.");
      return;
    }
    if (clone)
      for (const [a, b] of graph.edges) {
        if (a === clone.id) g = wire(g, id, b);
        if (b === clone.id) g = wire(g, a, id);
      }
    if (source) g = wire(g, source, id);
    commit(g, id);
    if (!g.edges.some((e) => e.includes(id)))
      say(
        "Added " +
          names(n) +
          ". Connect its input and output using the + ports.",
      );
  }
  function connect(a: number, b: number) {
    const g = wire(graph, a, b);
    if (g === graph) {
      say("Choose a new destination for " + names(find(a)) + ".");
      link(null);
      return;
    }
    commit(g, b);
  }
  function port(n: Unit) {
    if (source === n.id) {
      link(null);
      return;
    }
    say("");
    pick(n.id);
    link(n.id);
  }
  function select(n: Unit) {
    if (source && source !== n.id) connect(source, n.id);
    else {
      pick(n.id);
      link(null);
      say("");
    }
  }
  function begin(e: PointerEvent, kind: Kind, mode: Drag["mode"], id = 0) {
    if (e.button !== 0 || !e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    gesture.current = {
      kind,
      mode,
      id,
      startX: e.clientX,
      startY: e.clientY,
      px: e.clientX,
      py: e.clientY,
      moved: false,
    };
  }
  function move(e: PointerEvent) {
    const d = gesture.current;
    if (!d || !e.isPrimary) return;
    if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < 5)
      return;
    gesture.current = { ...d, px: e.clientX, py: e.clientY, moved: true };
    showDrag(gesture.current);
  }
  const width = vertical ? 300 : 1000,
    height = vertical ? 600 : 390;
  const point = (n: Unit) =>
    vertical
      ? { x: 50 + n.y * 100, y: 60 + n.x * 120 }
      : { x: 100 + n.x * 200, y: 65 + n.y * 130 };
  function coords(px: number, py: number) {
    const box = board.current!.getBoundingClientRect();
    const a = (px - box.left) / box.width,
      b = (py - box.top) / box.height;
    return {
      x: Math.floor((vertical ? b : a) * 5),
      y: Math.floor((vertical ? a : b) * 3),
      inside: a >= 0 && a < 1 && b >= 0 && b < 1,
      sx: a * width,
      sy: b * height,
    };
  }
  const hover = drag ? coords(drag.px, drag.py) : null;
  function end(e: PointerEvent) {
    const d = gesture.current;
    if (!d || !e.isPrimary) return;
    gesture.current = null;
    showDrag(null);
    if (!d.moved) return;
    const { x, y, inside } = coords(e.clientX, e.clientY);
    if (!inside) return;
    if (d.mode === "add") add(d.kind, { x, y });
    else if (d.mode === "move") {
      const g = place(graph, {
        ...graph.nodes.find((n) => n.id === d.id)!,
        x,
        y,
      });
      if (g === graph) say("Move to an empty slot.");
      else commit(g, d.id);
    } else {
      const target = current.nodes.find((n) => n.x === x && n.y === y);
      if (target) connect(d.id, target.id);
      else link(d.id);
    }
  }
  // Suppress only the synthetic click immediately following a drag.
  const skip = useRef(false);
  function click(fn: () => void) {
    return (e: React.MouseEvent) => {
      if (!skip.current || e.detail === 0) fn();
    };
  }
  function path(a: Unit, b: Unit) {
    const p = point(a),
      q = point(b);
    const dy = q.y - p.y,
      dx = q.x - p.x;
    if (
      vertical &&
      dx === 0 &&
      Math.abs(dy) > 120 &&
      current.nodes.some(
        (n) =>
          n.y === a.y && n.x > Math.min(a.x, b.x) && n.x < Math.max(a.x, b.x),
      )
    ) {
      const k = p.x + (p.x > 150 ? -54 : 54);
      return (
        "M" +
        p.x +
        " " +
        p.y +
        " L" +
        k +
        " " +
        (p.y + Math.sign(dy) * 52) +
        " V" +
        (q.y - Math.sign(dy) * 52) +
        " L" +
        q.x +
        " " +
        q.y
      );
    }
    if (
      !vertical &&
      dy === 0 &&
      Math.abs(dx) > 200 &&
      current.nodes.some(
        (n) =>
          n.y === a.y && n.x > Math.min(a.x, b.x) && n.x < Math.max(a.x, b.x),
      )
    ) {
      const k = p.y + (p.y > 195 ? -65 : 65);
      return (
        "M" +
        p.x +
        " " +
        p.y +
        " L" +
        (p.x + Math.sign(dx) * 98) +
        " " +
        k +
        " H" +
        (q.x - Math.sign(dx) * 98) +
        " L" +
        q.x +
        " " +
        q.y
      );
    }
    const c = vertical
      ? "0 " + dy * 0.5 + " " + dx + " " + dy * 0.5
      : dx * 0.5 + " 0 " + dx * 0.5 + " " + dy;
    return "M" + p.x + " " + p.y + " c" + c + " " + dx + " " + dy;
  }
  const Ghost = drag ? icons[drag.kind] : Plus;
  return (
    <div
      className={"netGame " + (live ? "" : "quietAP")}
      onPointerMove={move}
      onPointerUp={(e) => {
        skip.current = !!gesture.current?.moved;
        end(e);
      }}
      onPointerCancel={() => {
        gesture.current = null;
        showDrag(null);
      }}
      onPointerDownCapture={() => (skip.current = false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          link(null);
          showDrag(null);
          gesture.current = null;
        }
      }}
    >
      <div className="ngHeader">
        <div>
          <small>
            MISSION 0{level + 1} / 03 ·{" "}
            {won
              ? "CLEARED"
              : paused
                ? "PAUSED"
                : testing
                  ? "TESTING"
                  : wave
                    ? "TRAFFIC SPIKES"
                    : "SANDBOX"}
          </small>
          <h3>{goal.title}</h3>
          {msg && (won || msg.startsWith("Test failed")) && (
            <div className="ngVerdict">{msg}</div>
          )}
          <div>
            Serve {goal.load} requests/s with zero failures for 6 seconds.
            Budget {goal.budget} credits.
            {level === 2 ? " Any one API can go offline." : ""}
          </div>
        </div>
        <div className="ngActions">
          <button onClick={() => tips(!hint)} aria-pressed={hint}>
            <Lightbulb />
            Hint
          </button>
          <button
            className="launchAP"
            onClick={() => {
              if (won) {
                const i = (level + 1) % 3;
                setLevel(i);
                tips(false);
                if (!i) reset();
                traffic(levels[i].load);
                cancel();
                return;
              }
              if (testing) {
                cancel();
                return;
              }
              if (!vertical)
                board.current?.parentElement?.scrollIntoView({
                  block: "center",
                  behavior: matchMedia("(prefers-reduced-motion: reduce)")
                    .matches
                    ? "instant"
                    : "smooth",
                });
              traffic(goal.load);
              pause(false);
              link(null);
              say("");
              tick(1);
            }}
          >
            {won ? <Check /> : <Play />}
            {won
              ? level === 2
                ? "Play again"
                : "Next mission"
              : testing
                ? "Stop test · " + (7 - clock) + "s"
                : "Run test"}
          </button>
        </div>
      </div>
      {hint && <div className="ngHint">{hints[level]}</div>}
      <div className="ngTop">
        {shelf.map((kind) => {
          const Icon = icons[kind];
          return (
            <button
              key={kind}
              className="ngChip"
              title={parts[kind].help}
              aria-label={"Add " + parts[kind].label}
              onPointerDown={(e) => begin(e, kind, "add")}
              onClick={click(() => add(kind))}
            >
              <Icon />
              {parts[kind].label}
              <b>+{parts[kind].cost}</b>
            </button>
          );
        })}
        <div className="ngActions">
          <button
            disabled={!history.length}
            onClick={() => {
              setGraph(history[history.length - 1]);
              save(history.slice(0, -1));
              cancel();
              pick(1);
            }}
          >
            <Undo2 />
            Undo
          </button>
          <button onClick={() => reset()}>
            <RotateCcw />
            Reset
          </button>
          <button onClick={() => reset(true)}>Clear</button>
        </div>
      </div>
      <div
        className={vertical ? "ngBoard verticalAP" : "ngBoard"}
        ref={board}
        role="group"
        aria-label="System design canvas"
      >
        <svg
          className="ngWires"
          viewBox={"0 0 " + width + " " + height}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {current.edges.map(([a, b]) => {
            const rate = r.rates[a + "-" + b] || 0,
              broken = find(a).down || find(b).down,
              red = r.loss[b] > 0.0001 && rate > 0;
            return (
              <g
                key={a + "-" + b}
                className={
                  broken ? "brokenAP" : red ? "hotAP" : rate ? "movingAP" : ""
                }
              >
                <path d={path(find(a), find(b))} />
                {!!rate && (
                  <path
                    className="pulseAP"
                    style={{
                      animationDuration: Math.max(0.38, 1.7 - rate / 200) + "s",
                    }}
                    d={path(find(a), find(b))}
                  />
                )}
              </g>
            );
          })}
          {drag?.mode === "wire" && hover && (
            <path
              className="draftAP"
              d={
                "M" +
                point(find(drag.id)).x +
                " " +
                point(find(drag.id)).y +
                " L" +
                hover.sx +
                " " +
                hover.sy
              }
            />
          )}
        </svg>
        {Array.from({ length: 15 }, (_, i) => {
          const x = Math.floor(i / 3),
            y = i % 3,
            p = point({ x, y, id: 0, kind: "users" });
          const n = current.nodes.find((n) => n.x === x && n.y === y);
          const style = {
            left: (p.x / width) * 100 + "%",
            top: (p.y / height) * 100 + "%",
          };
          const overCell = hover?.inside && hover.x === x && hover.y === y;
          if (
            !n &&
            x === 3 &&
            y === 1 &&
            current.edges.some(
              ([a, b]) =>
                find(a).kind === "api" &&
                find(a).x === 2 &&
                find(a).y === 1 &&
                find(b).x === 4 &&
                find(b).y === 1,
            )
          )
            return (
              <button
                key={i}
                style={style}
                className={"ngSlot insertAP " + (overCell ? "overAP" : "")}
                onClick={() => add("cache", { x, y })}
              >
                ＋ Cache
              </button>
            );
          if (!n)
            return (
              <div
                key={i}
                style={style}
                className={"ngSlot " + (overCell ? "overAP" : "")}
              >
                +
              </div>
            );
          const Icon = icons[n.kind],
            cap = parts[n.kind].capacity,
            rate = r.input[n.id],
            hot = r.loss[n.id] > 0.0001;
          const start = drag?.mode === "wire" ? find(drag.id) : from;
          const valid = start && targets[start.kind].includes(n.kind);
          return (
            <div
              className={
                "ngUnit " +
                (hot || n.down ? "hotUnit " : "") +
                (chosen.id === n.id ? "pickedAP " : "") +
                (valid ? "targetAP " : "") +
                (overCell ? "overAP" : "")
              }
              style={style}
              key={i}
            >
              <button
                className="ngFace"
                aria-label={names(n) + (n.down ? " offline" : "")}
                aria-pressed={chosen.id === n.id}
                onPointerDown={(e) => begin(e, n.kind, "move", n.id)}
                onClick={click(() => select(n))}
              >
                <Icon />
                <strong>
                  {parts[n.kind].label} <em>{n.id}</em>
                </strong>
                <small>
                  {n.down
                    ? "OFFLINE"
                    : n.kind === "users"
                      ? rate + " req/s"
                      : fmt(rate) + " / " + cap}
                </small>
                <i>
                  <b
                    style={{
                      width:
                        (n.kind === "users"
                          ? rate / 6
                          : Math.min(100, (rate / cap) * 100)) + "%",
                    }}
                  />
                </i>
              </button>
              {n.kind !== "db" && (
                <button
                  className="ngPort"
                  aria-label={"Connect from " + names(n)}
                  onPointerDown={(e) => begin(e, n.kind, "wire", n.id)}
                  onClick={click(() => port(n))}
                >
                  <Plus />
                </button>
              )}
            </div>
          );
        })}
      </div>
      {drag && drag.mode !== "wire" && (
        <div className="ngGhost" style={{ left: drag.px, top: drag.py }}>
          <Ghost />
          {parts[drag.kind].label}
        </div>
      )}
      <Timeline live={live} served={r.served} failed={r.dropped} />
      <div className="ngMetrics">
        <button
          aria-label={paused ? "Resume traffic" : "Pause traffic"}
          onClick={() => pause(!paused)}
        >
          {paused ? <Play /> : <Pause />}
        </button>
        <label>
          Traffic · {load} req/s
          <input
            type="range"
            min="0"
            max="600"
            step="10"
            value={load}
            onChange={(e) => {
              cancel();
              traffic(+e.target.value);
            }}
          />
        </label>
        <div>
          Served/s<b>{fmt(r.served)}</b>
        </div>
        <div className={bad ? "warnAP" : ""}>
          Failed/s<b>{fmt(r.dropped)}</b>
        </div>
        <div>
          Cache hits/s<b>{fmt(r.hits)}</b>
        </div>
        <div className={over ? "warnAP" : ""}>
          Credits
          <b>
            {r.cost} / {goal.budget}
          </b>
        </div>
        <button
          onClick={() => {
            cancel();
            pause(false);
            traffic(Math.min(600, load + 100));
          }}
        >
          +100/s
        </button>
      </div>
      <div className="ngWeather">
        <button
          aria-pressed={wave}
          onClick={() => {
            cancel();
            advance(0);
            auto(!wave);
            pause(false);
          }}
        >
          <Activity />
          {wave ? "Stop spikes" : "Simulate spikes"}
        </button>
        <div
          className={"ngStatus " + (won ? "okAP" : bad || over ? "errAP" : "")}
          role="status"
        >
          {paused ? "Paused · " : testing ? "Testing · " : won ? "✓ " : ""}
          {from
            ? "Connect " +
              names(from) +
              " to " +
              targets[from.kind].map((k) => parts[k].label).join(" or ") +
              ". Select a destination or press Escape."
            : msg || issue}
        </div>
      </div>
      <div className="ngDetail">
        <div>
          <b>{names(chosen)}</b> · {parts[chosen.kind].help}
        </div>
        <div className="ngActions">
          {current.edges
            .filter(([a, b]) => a === chosen.id || b === chosen.id)
            .map(([a, b]) => (
              <button
                key={a + "-" + b}
                onClick={() =>
                  commit({
                    ...graph,
                    edges: graph.edges.filter(([i, j]) => i !== a || j !== b),
                  })
                }
                aria-label={
                  "Disconnect " + names(find(a)) + " to " + names(find(b))
                }
              >
                <Unplug />
                {a} → {b}
              </button>
            ))}
          {chosen.kind !== "users" && (
            <>
              <button onClick={() => add(chosen.kind, undefined, chosen)}>
                <Copy />
                Duplicate
              </button>
              <button
                disabled={outage === chosen.id}
                onClick={() =>
                  commit({
                    ...graph,
                    nodes: graph.nodes.map((n) =>
                      n.id === chosen.id ? { ...n, down: !n.down } : n,
                    ),
                  })
                }
              >
                <Power />
                {chosen.down ? "Restore" : "Take offline"}
              </button>
              <button
                onClick={() =>
                  commit(
                    {
                      nodes: graph.nodes.filter((n) => n.id !== chosen.id),
                      edges: graph.edges.filter((e) => !e.includes(chosen.id)),
                    },
                    1,
                  )
                }
              >
                <Trash2 />
                Remove
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
