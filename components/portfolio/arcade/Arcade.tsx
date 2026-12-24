import {
  useEffectEvent,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import {
  Gamepad2,
  Pause,
  Play,
  RotateCcw,
  X,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Monitor,
  Trophy,
} from "lucide-react";
import {
  emptyInput,
  levels,
  start,
  stars,
  step,
  tick,
  type Input,
  type World,
} from "./engine";
import { paint } from "./draw";
import { projects } from "../data";
import "./arcade.css";

type RecordEntry = {
  trace?: number[];
  stars: number;
  time: number;
  badge: boolean;
};
const key = "ap-packet-quest-v1";
const blank = (): RecordEntry[] =>
  levels.map(() => ({ stars: 0, time: 0, badge: false }));
function read() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return blank().map((entry, i) =>
      data[i] &&
      [1, 2, 3].includes(data[i].stars) &&
      Number.isFinite(data[i].time)
        ? { ...data[i], badge: !!data[i].badge }
        : entry,
    );
  } catch {
    return blank();
  }
}
const pad = (value: number) => String(value).padStart(2, "0");
const count = (mask: number) => mask.toString(2).replaceAll("0", "").length;
const hud = (w: World) => ({
  phase: w.phase,
  index: w.level,
  hp: w.health,
  chips: count(w.collected),
  sec: Math.floor(w.t),
  result:
    w.phase === "won"
      ? { time: w.t, stars: stars(w), bugs: count(w.squashed) }
      : null,
  assist: w.assist,
});
const bindings: Record<string, keyof Input> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "jump",
  KeyW: "jump",
  Space: "jump",
};

export default function Arcade({
  still,
  terminal,
  study,
  request,
  dismiss,
}: {
  still: boolean;
  terminal: () => void;
  study: (i: number) => void;
  request: number | null;
  dismiss: () => void;
}) {
  const cover = useRef<HTMLCanvasElement>(null),
    screen = useRef<HTMLCanvasElement>(null),
    box = useRef<HTMLDialogElement>(null);
  const session = useRef(blank());
  const ghost = useRef<number[] | undefined>(undefined);
  const game = useRef(start(0)),
    buttons = useRef(emptyInput());
  const [view, render] = useState(() => hud(start(0))),
    [records, save] = useState<RecordEntry[]>(blank);
  const [active, setActive] = useState(false),
    [answer, setAnswer] = useState(-1),
    [persist, setPersist] = useState(true);
  const { phase, index, hp, chips, sec, assist } = view,
    lv = levels[index];
  const wins = records.filter((r) => r.stars).length,
    total = records.reduce((n, r) => n + r.stars, 0),
    badges = records.filter((r) => r.badge).length;
  const first = records.findIndex((r) => !r.stars);
  function record(w: World, badge = false) {
    const table = [...session.current],
      old = table[w.level];
    table[w.level] = {
      trace: !w.assist && (!old.time || w.t < old.time) ? w.trace : old.trace,
      stars: Math.max(old.stars, stars(w)),
      time: w.assist ? old.time : Math.min(old.time || Infinity, w.t),
      badge: old.badge || badge,
    };
    session.current = table;
    save(table);
    try {
      localStorage.setItem(key, JSON.stringify(table));
    } catch {
      setPersist(false);
    }
  }
  function focus() {
    screen.current?.focus({ preventScroll: true });
  }
  function restart(i = index, easy = assist) {
    buttons.current = emptyInput();
    if (box.current) box.current.scrollTop = 0;
    game.current = start(i, easy);
    ghost.current = session.current[i]?.trace;
    setAnswer(-1);
    render(hud(game.current));
    focus();
  }
  function launch(i: number) {
    restart(i);
    box.current?.showModal();
    setActive(true);
    focus();
  }
  function pause() {
    const w = game.current;
    if (w.phase === "play" || w.phase === "paused") {
      w.phase = w.phase === "play" ? "paused" : "play";
      buttons.current = emptyInput();
      render(hud(w));
      screen.current?.focus({ preventScroll: true });
    }
  }
  const pauseEvent = useEffectEvent(pause);
  function press(name: keyof Input, down: boolean) {
    const w = game.current;
    if (w.phase === "ready" && down) w.phase = "play";
    if (w.phase === "play" && (down || name !== "jump"))
      buttons.current[name] = down;
  }
  function touch(name: keyof Input) {
    return {
      onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        press(name, true);
      },
      onLostPointerCapture: () => {
        if (name !== "jump") press(name, false);
      },
      onContextMenu: (e: PointerEvent<HTMLButtonElement>) => e.preventDefault(),
    };
  }
  const requestedLaunch = useEffectEvent(launch);
  useEffect(() => {
    if (request !== null) requestedLaunch(request);
  }, [request]);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      session.current = read();
      save(session.current);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => {
    const el = cover.current;
    if (!el || active) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    let frame = 0,
      last = -100;
    const demo = start(0);
    function loop(t: number) {
      if (t - last > 40) {
        paint(ctx!, demo, still ? 0 : t / 1000, true, still);
        last = t;
      }
      if (!still) frame = requestAnimationFrame(loop);
    }
    const observer = new IntersectionObserver(([item]) => {
      cancelAnimationFrame(frame);
      if (item.isIntersecting) frame = requestAnimationFrame(loop);
    });
    observer.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [active, still]);
  useEffect(() => {
    if (!active) return;
    const ctx = screen.current?.getContext("2d");
    if (!ctx) return;
    let frame = 0,
      last = 0,
      acc = 0,
      prior = "";
    function loop(now: number) {
      const w = game.current;
      acc += last ? Math.min(0.08, (now - last) / 1000) : 0;
      last = now;
      while (acc >= step) {
        tick(w, buttons.current);
        acc -= step;
      }
      const state = hud(w),
        signature = JSON.stringify(state);
      const redraw = signature !== prior;
      if (redraw) {
        if (state.phase === "won") record(w);
        render(state);
        prior = signature;
      }
      if (state.phase === "play" || redraw)
        paint(ctx!, w, still ? 0 : w.t, false, still, ghost.current);
      frame = requestAnimationFrame(loop);
    }
    function blur() {
      if (game.current.phase === "play") pauseEvent();
    }
    function keyboard(e: KeyboardEvent) {
      const down = e.type === "keydown";
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (down && !e.repeat && e.code === "KeyP") {
        pauseEvent();
        return;
      }
      if (down && !e.repeat && e.code === "KeyR") {
        const w = game.current;
        game.current = start(w.level, w.assist);
        ghost.current = session.current[w.level]?.trace;
        buttons.current = emptyInput();
        setAnswer(-1);
        focus();
        return;
      }
      const name = bindings[e.code];
      if (
        !name ||
        (e.code === "Space" && e.target instanceof HTMLButtonElement)
      )
        return;
      e.preventDefault();
      if (!e.repeat) press(name, down);
    }
    window.addEventListener("blur", blur);
    window.addEventListener("keydown", keyboard);
    window.addEventListener("keyup", keyboard);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("blur", blur);
      window.removeEventListener("keydown", keyboard);
      window.removeEventListener("keyup", keyboard);
    };
  }, [active, still]);
  const won = phase === "won",
    lost = phase === "lost",
    paused = phase === "paused";
  return (
    <div className="arcade">
      <div className="cabinet">
        <div className="rack">
          <b>
            <Gamepad2 /> AP ARCADE
          </b>
          <small>{wins}/6 CLEAR</small>
        </div>
        <button
          className="cover"
          onClick={() => launch(first < 0 ? 0 : first)}
          aria-label="Play Packet Quest"
        >
          <canvas ref={cover} width="480" height="270" />
          <strong>
            PACKET<em>QUEST</em>
          </strong>
          <b>
            <Play fill="currentColor" />
            {wins && wins < 6 ? "Continue" : "Play game"}
          </b>
        </button>
        <div className="rack bottom">
          <small>★ {total} / 18</small>
          <div className="levels">
            {levels.map((l, i) => (
              <button
                key={l.name}
                title={l.name}
                aria-label={"Play level " + (i + 1) + " · " + l.name}
                className={records[i].stars ? "cleared" : ""}
                onClick={() => launch(i)}
              >
                {pad(i + 1)}
              </button>
            ))}
          </div>
        </div>
      </div>
      <button className="switch" onClick={terminal}>
        <Monitor /> Switch to 3D terminal
      </button>
      <dialog
        ref={box}
        className="game"
        aria-label="Packet Quest"
        onClose={() => {
          setActive(false);
          dismiss();
          buttons.current = emptyInput();
        }}
      >
        <div className="gameTop">
          <b>
            <Gamepad2 /> PACKET QUEST
          </b>
          <div>
            <button
              title="Restart (R)"
              aria-label="Restart level"
              onClick={() => restart()}
            >
              <RotateCcw />
            </button>
            <button
              aria-label={paused ? "Resume" : "Pause"}
              title="Pause (P)"
              disabled={won || lost || phase === "ready"}
              onClick={pause}
            >
              {paused ? <Play /> : <Pause />}
            </button>
            <button aria-label="Exit game" onClick={() => box.current?.close()}>
              <X />
            </button>
          </div>
        </div>
        <div className="score">
          <b>
            {pad(index + 1)} · {lv.name}
          </b>
          <div>
            <i aria-label={hp + " lives"}>{assist ? "∞" : "♥".repeat(hp)}</i>{" "}
            <strong>◆ {chips}/3</strong> {pad(Math.floor(sec / 60))}:
            {pad(sec % 60)}
          </div>
        </div>
        <div className="field">
          <canvas
            width={480}
            height={270}
            tabIndex={0}
            ref={screen}
            aria-label="Platform game. Move with arrows or A and D. Press Space twice to double jump. P pauses, R restarts."
          />
          {(paused || lost) && (
            <div className="shield">
              <h3>{lost ? "Out of lives" : "Paused"}</h3>
              <button
                className="gold"
                onClick={() => (lost ? restart() : pause())}
              >
                {lost ? "Try again" : "Resume"}
              </button>
              {lost && (
                <button onClick={() => restart(index, true)}>
                  Play with assist
                </button>
              )}
            </div>
          )}
          {won && (
            <div className="victory">
              <div className="medal">
                {"★".repeat(view.result!.stars)}
                {"☆".repeat(3 - view.result!.stars)}
              </div>
              <h3>{wins === 6 ? "All six deployed!" : "Level deployed!"}</h3>
              <div>
                {view.result!.time.toFixed(2)}s · {hp} hearts ·{" "}
                {view.result!.bugs} bugs stomped
              </div>
            </div>
          )}
        </div>
        {won ? (
          <div className="bonus">
            <b>{projects[index].name} · Bonus challenge</b>
            {answer === lv.answer ? (
              <p role="status">✓ Badge earned! {lv.note}</p>
            ) : (
              <>
                <p>{lv.question}</p>
                <div>
                  {lv.choices.map((c, i) => (
                    <button
                      key={c}
                      onClick={() => {
                        setAnswer(i);
                        if (i === lv.answer) record(game.current, true);
                      }}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                {answer >= 0 && <p role="status">Try a different answer.</p>}
              </>
            )}
            <div className="nextGame">
              <button
                onClick={() => {
                  box.current?.close();
                  study(index);
                }}
              >
                View case study ↗
              </button>
              <button className="gold" onClick={() => restart((index + 1) % 6)}>
                {index === 5 ? "Play again" : "Next level"} →
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="touch">
              <button aria-label="Left" {...touch("left")}>
                <ArrowLeft />
              </button>
              <button aria-label="Right" {...touch("right")}>
                <ArrowRight />
              </button>
              <button className="gold" {...touch("jump")}>
                <ArrowUp /> Jump
              </button>
            </div>
            <div className="tips">
              <b>
                {chips === 3
                  ? "Portal open! Reach the green door."
                  : "Collect three chips and reach the door."}
              </b>
              <div>
                Move with arrows or A/D. Double-tap Jump or press Space twice.
                Stomp bugs from above.
              </div>
            </div>
            <div className="challenge">
              <small>★ Clear · ★ No hits · ★ Under {lv.par}s</small>
              <button
                aria-pressed={assist}
                title="Restarts this level with unlimited lives and harmless bugs. One star maximum."
                onClick={() => restart(index, !assist)}
              >
                Assist {assist ? "on" : "off"}
              </button>
            </div>
            {assist && (
              <div className="help">
                Safe mode · Unlimited lives · One star maximum
              </div>
            )}
          </>
        )}
        <div className="rack bottom">
          <div className="levels">
            {levels.map((l, i) => (
              <button
                key={l.name}
                title={l.name}
                aria-current={i === index}
                aria-label={"Level " + (i + 1) + " · " + l.name}
                className={records[i].stars ? "cleared" : ""}
                onClick={() => restart(i)}
              >
                {pad(i + 1)}
              </button>
            ))}
          </div>
          <small>
            <Trophy /> {total}/18 ★ · {badges}/6 badges
          </small>
        </div>
        <div className="help">
          {projects[index].name} ·{" "}
          {records[index].time
            ? "Best " +
              records[index].time.toFixed(2) +
              "s" +
              (records[index].trace && !still && !assist
                ? " · Race your ghost"
                : "")
            : "No ranked time"}{" "}
          · {persist ? "Saved on this device" : "Storage unavailable"}
        </div>
      </dialog>
    </div>
  );
}
