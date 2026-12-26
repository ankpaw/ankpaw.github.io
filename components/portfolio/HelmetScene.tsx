import { useEffect, useRef, useState } from "react";
import { Rotate3D, RotateCcw } from "lucide-react";
import type { createHelmet } from "./helmet";
import "./motion.css";

const ease = (x: number) => x * x * (3 - 2 * x);
const cap = (x: number) => Math.max(0, Math.min(1, x));
const palettes: [number, number, number][] = [
  [255, 94, 29],
  [68, 225, 255],
  [236, 248, 159],
];
export default function HelmetScene({ color }: { color: number }) {
  const hit = useRef<HTMLButtonElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    stage = useRef<HTMLDivElement>(null);
  const controls = useRef({
    yaw: 0,
    pitch: 0,
    velocity: 0,
    open: false,
    paint: color,
    drag: false,
  });
  const [open, setOpen] = useState(false);
  const signal = useRef(() => {});
  function flip() {
    const c = controls.current;
    c.open = !c.open;
    setOpen(c.open);
    signal.current();
  }
  function reset() {
    Object.assign(controls.current, {
      yaw: 0,
      pitch: 0,
      velocity: 0,
      open: false,
    });
    setOpen(false);
    signal.current();
  }
  useEffect(() => {
    controls.current.paint = color;
    signal.current();
  }, [color]);
  useEffect(() => {
    const el = canvas.current!,
      pad = hit.current!,
      wrap = stage.current!,
      root = wrap.parentElement!,
      c = controls.current;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    let model: ReturnType<typeof createHelmet> | undefined,
      dead = false,
      frame = 0,
      last = 0,
      previous = -1,
      settle = 0;
    let width = 0,
      height = 0;
    let lastQuality = 0,
      resting = false;
    let lift = 0,
      lean = 0,
      bank = 0,
      wantLean = 0,
      wantBank = 0,
      turn = 0,
      tilt = 0,
      start = 0,
      dragId = -1;
    const paint: [number, number, number] = [...palettes[c.paint]];
    function place() {
      width = innerWidth;
      height = innerHeight;
      wake();
    }
    function draw(now: number) {
      frame = 0;
      if (!model || dead) return;
      const y = Math.max(0, scrollY),
        box = wrap.getBoundingClientRect(),
        journey = root.closest(".rideScroll")!.getBoundingClientRect(),
        progress = mq.matches
          ? 0.5
          : cap((height - journey.top) / (height + journey.height)),
        sweep = ease(progress) * Math.PI * 2,
        p = {
          turn: -1.03 + sweep - Math.PI,
          tilt: 0.12 + 0.18 * Math.sin(sweep),
          bank: 0.07 + 0.16 * Math.sin(sweep),
          size: box.width,
        },
        dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      const moving = Math.abs(y - previous) > 0.25;
      const kick = mq.matches
        ? 0
        : Math.min(0.17, Math.max(-0.17, (y - previous) * 0.001));
      previous = y;
      const k = mq.matches ? 1 : 1 - Math.exp(-dt * 13);
      const target = Number(c.open);
      if (!c.drag && Math.abs(c.velocity) > 0.0005) {
        c.yaw += c.velocity * dt;
        c.velocity *= Math.exp(-dt * 5);
      }
      const drift = mq.matches || c.drag ? 0 : wantLean;
      lean += (drift - lean) * k;
      bank += ((mq.matches ? 0 : wantBank + kick) - bank) * k;
      lift += (target - lift) * k;
      turn += (c.yaw - turn) * (c.drag ? 1 : k);
      tilt += (c.pitch - tilt) * (c.drag ? 1 : k);
      let diff = 0;
      for (let i = 0; i < 3; i++) {
        const n = palettes[c.paint][i] - paint[i];
        paint[i] += n * k;
        diff += Math.abs(n);
      }
      const active =
        moving ||
        Math.abs(lean - drift) +
          Math.abs(bank - (mq.matches ? 0 : wantBank)) +
          Math.abs(lift - target) +
          Math.abs(turn - c.yaw) +
          Math.abs(tilt - c.pitch) >
          0.003 ||
        Math.abs(c.velocity) > 0.01 ||
        diff > 0.8;
      const visible = box.bottom > 0 && box.top < height;
      if (visible) {
        if (!model.gpu && !active && !c.drag && !resting && el.width === 360) {
          resting = true;
          clearTimeout(lastQuality);
          lastQuality = window.setTimeout(wake, 105);
          return;
        }
        if (active || c.drag) resting = false;
        const size = model.gpu
          ? Math.min(
              1550,
              Math.ceil(p.size * Math.min(2, devicePixelRatio * 1.18)),
            )
          : active || c.drag
            ? 360
            : Math.min(1024, Math.ceil(p.size * 1.25));
        if (el.width !== size) el.width = el.height = size;
        model.render(
          p.turn + turn + lean,
          p.tilt + tilt,
          p.bank + bank,
          lift * 0.96,
          paint,
        );
      }
      if (active) wake();
    }
    function wake() {
      if (!frame && !dead && model) frame = requestAnimationFrame(draw);
    }
    function scroll() {
      wake();
      clearTimeout(settle);
      settle = window.setTimeout(wake, 110);
    }
    let x = 0,
      y = 0,
      previousTime = 0,
      moved = false;
    function down(e: PointerEvent) {
      if (dragId !== -1 || e.button !== 0) return;
      dragId = e.pointerId;
      pad.setPointerCapture(dragId);
      x = e.clientX;
      y = e.clientY;
      start = x;
      previousTime = e.timeStamp;
      moved = false;
      c.drag = true;
      c.velocity = 0;
    }
    function move(e: PointerEvent) {
      if (dragId !== e.pointerId) {
        if (e.pointerType === "mouse" && dragId === -1) {
          wantLean = (e.clientX / width - 0.67) * 0.5;
          wantBank = (e.clientY / height - 0.5) * 0.13;
          wake();
        }
        return;
      }
      const dx = e.clientX - x,
        dy = e.clientY - y;
      if (Math.abs(e.clientX - start) > 4 || Math.abs(dy) > 4) moved = true;
      c.yaw += dx * 0.009;
      c.pitch = Math.max(-0.55, Math.min(0.55, c.pitch + dy * 0.006));
      c.velocity = Math.min(
        10,
        Math.max(-10, (dx * 9) / Math.max(10, e.timeStamp - previousTime)),
      );
      x = e.clientX;
      y = e.clientY;
      previousTime = e.timeStamp;
      wake();
    }
    function up(e: PointerEvent) {
      if (e.pointerId !== dragId) return;
      dragId = -1;
      c.drag = false;
      if (mq.matches || e.timeStamp - previousTime > 85 || !moved)
        c.velocity = 0;
      if (!moved && e.type === "pointerup") flip();
      wake();
    }

    const ac = new AbortController(),
      opts = { signal: ac.signal };
    pad.addEventListener("pointerdown", down, opts);
    pad.addEventListener("pointermove", move, opts);
    pad.addEventListener("pointerup", up, opts);
    pad.addEventListener("pointercancel", up, opts);
    pad.addEventListener(
      "pointerleave",
      () => {
        wantLean = wantBank = 0;
        wake();
      },
      opts,
    );
    window.addEventListener("scroll", scroll, { ...opts, passive: true });
    window.addEventListener("resize", place, opts);
    mq.addEventListener("change", place, opts);
    const ro = new ResizeObserver(place);
    ro.observe(wrap);
    signal.current = wake;
    place();
    const preload = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        preload.disconnect();
        import("./helmet")
          .then(({ createHelmet }) => {
            if (dead) return;
            model = createHelmet(el);
            wrap.classList.toggle("software", !model.gpu);
            previous = scrollY;
            draw(performance.now());
            root.classList.add("inGear");
            place();
          })
          .catch(() => root.classList.add("noGear"));
      },
      { rootMargin: "800px" },
    );
    preload.observe(wrap);
    return () => {
      preload.disconnect();
      dead = true;
      ac.abort();
      ro.disconnect();
      model?.dispose();
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      clearTimeout(lastQuality);
      root.classList.remove("inGear");
    };
  }, []);
  return (
    <>
      <div className="helmetRig" ref={stage}>
        <canvas width="800" height="800" ref={canvas} aria-hidden="true" />
      </div>
      <button
        className="turntable"
        ref={hit}
        tabIndex={0}
        aria-label="Rotate helmet with arrow keys or drag. Press Enter to lift visor."
        aria-pressed={open}
        onKeyDown={(e) => {
          if (["Enter", " "].includes(e.key)) {
            e.preventDefault();
            if (!e.repeat) flip();
          }
          if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            const c = controls.current;
            c.velocity = 0;
            c.yaw +=
              e.key === "ArrowLeft" ? -0.34 : e.key === "ArrowRight" ? 0.34 : 0;
            c.pitch = Math.max(
              -0.55,
              Math.min(
                0.55,
                c.pitch +
                  (e.key === "ArrowUp"
                    ? -0.14
                    : e.key === "ArrowDown"
                      ? 0.14
                      : 0),
              ),
            );
            signal.current();
          }
        }}
      />
      <div className="helmetTools">
        <span>
          <Rotate3D size={17} />
          Drag to spin
        </span>
        <button onClick={flip} aria-pressed={open}>
          {open ? "Close" : "Lift"} visor
        </button>
        <button aria-label="Reset helmet" onClick={reset}>
          <RotateCcw size={15} />
        </button>
      </div>
    </>
  );
}
