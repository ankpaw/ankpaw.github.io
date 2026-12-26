import { useEffect, useRef, useState } from "react";
import { Play, Pause, CircleDot, Mountain, Route } from "lucide-react";
import { drawField } from "./fieldMotion";

const chapters = {
  trail: {
    icon: Mountain,
    label: "01 / Completed treks",
    title: "On foot",
    copy: "I’ve walked the Manaslu Circuit in Nepal and the Valley of Flowers in Uttarakhand. One hike for the skyline, the other for what’s growing at your feet.",
    pictures: [
      [
        "Manaslu Circuit",
        "manaslu",
        "Manaslu’s twin summits above a monastery and prayer flags in Nepal",
      ],
      [
        "Valley of Flowers",
        "valley",
        "A carpet of wildflowers below the glacial peaks of Uttarakhand",
      ],
    ],
  },
  court: {
    icon: CircleDot,
    label: "02 / Padel",
    title: "One more set",
    copy: "I picked up padel two years ago and fell in love with it. I’m an average player. The pro tour can probably manage without me, but I’ll always say yes to another set.",
    pictures: [
      [
        "Forehand",
        "forehand",
        "A player lunges for a forehand on a glass-walled padel court at sunset",
      ],
      [
        "Smash",
        "smash",
        "An airborne padel player winds up for an overhead smash",
      ],
    ],
  },
  bikePoster: {
    icon: Route,
    label: "03 / Motorcycle trips",
    title: "On the road",
    copy: "My ride is a Royal Enfield Interceptor 650 in Baker Express. I’ve taken it up to Chitkul and around the Spiti Circuit, from the timber houses of the Baspa Valley to the stark hills around Key Monastery.",
    pictures: [
      [
        "Chitkul",
        "chitkul",
        "An Interceptor riding by the timber houses of Chitkul",
      ],
      [
        "Spiti Circuit",
        "spiti",
        "Key Monastery rising above a winding road in Spiti",
      ],
    ],
  },
};
export default function Journeys({
  chapter,
}: {
  chapter: keyof typeof chapters;
}) {
  const { icon: Icon, label, title, copy, pictures } = chapters[chapter];
  const [choice, setChoice] = useState(0),
    [playing, setPlaying] = useState(false);
  const film = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    range = useRef<HTMLInputElement>(null);
  const controls = useRef({ seek: (_p: number) => {}, toggle: () => {} });
  useEffect(() => {
    const reel = film.current!,
      panel = reel.firstElementChild as HTMLElement,
      bar = range.current!,
      ctx = canvas.current!.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let p = 0.25,
      lastChoice = 0,
      frame = 0,
      auto = false,
      last = 0,
      visible = false,
      anchor = 0;
    const bike = new Image();
    const duration =
      chapter === "trail" ? 10800 : chapter === "court" ? 3500 : 6600;
    function draw(value: number) {
      p = Math.min(1, Math.max(0, value));
      const index = p >= 0.5 ? 1 : 0;
      if (chapter !== "court")
        panel.style.setProperty(
          "--blend",
          String(Math.min(1, Math.max(0, (p - 0.44) / 0.12))),
        );
      if (index !== lastChoice) {
        lastChoice = index;
        setChoice(index);
      }
      bar.value = String(Math.round(1000 * p));
      bar.style.setProperty("--played", p * 100 + "%");
      drawField(ctx, chapter, p, bike);
    }
    function pause() {
      auto = false;
      setPlaying(false);
      cancelAnimationFrame(frame);
      frame = 0;
    }
    function tick(time: number) {
      draw(p + Math.min(70, time - last) / duration);
      last = time;
      if (p >= 1) pause();
      else frame = requestAnimationFrame(tick);
    }
    controls.current = {
      seek(value) {
        pause();
        draw(value);
      },
      toggle() {
        if (auto) {
          pause();
          return;
        }
        if (p >= 0.99) draw(0);
        auto = true;
        setPlaying(true);
        last = performance.now();
        frame = requestAnimationFrame(tick);
      },
    };
    function sync() {
      frame = 0;
      if (!visible || reduce.matches) return;
      const rect = reel.getBoundingClientRect();
      const span = rect.height - panel.offsetHeight;
      // On a short screen the illustration can travel through the viewport normally.
      const t =
        span > 0
          ? (anchor - rect.top) / span
          : (innerHeight - rect.top) / (innerHeight + rect.height);
      draw(t);
    }
    function scroll() {
      if (!visible || reduce.matches) return;
      if (auto) pause();
      if (!frame) frame = requestAnimationFrame(sync);
    }
    function size() {
      anchor = (innerHeight - panel.offsetHeight) / 2;
      reel.classList.toggle("pinField", anchor >= 0 && !reduce.matches);
      panel.style.top = Math.max(0, anchor) + "px";
      if (reduce.matches) {
        pause();
        draw(0.25);
      } else scroll();
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          size();
          if (chapter === "bikePoster" && !bike.src)
            bike.src = "/portfolio/baker.webp";
        } else pause();
      },
      { rootMargin: "240px" },
    );
    bike.onload = () => draw(p);
    observer.observe(reel);
    const layout = new ResizeObserver(size);
    layout.observe(panel);
    draw(p);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", size);
    reduce.addEventListener("change", size);
    return () => {
      observer.disconnect();
      layout.disconnect();
      bike.onload = null;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", size);
      reduce.removeEventListener("change", size);
    };
  }, [chapter]);
  return (
    <div
      ref={film}
      className={
        "fieldReel " + chapter + (chapter === "bikePoster" ? " trail" : "")
      }
    >
      <div className="chapter field">
        <div>
          <span className="micro">
            <Icon />
            {label}
          </span>
          <h2>{title}</h2>
          <p>{copy}</p>
          <div className="places">
            {pictures.map(([name], i) => (
              <button
                key={name}
                aria-pressed={choice === i}
                onClick={() => controls.current.seek(i * 0.5 + 0.25)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
        <div className="strip">
          <button
            className="print"
            onClick={() => controls.current.toggle()}
            aria-label={
              (playing ? "Pause " : "Play ") +
              title +
              " — " +
              pictures[choice][2]
            }
          >
            {pictures.map(([, image, description], i) => (
              <img
                key={image}
                style={{
                  opacity:
                    chapter === "court"
                      ? choice === i
                        ? 1
                        : 0
                      : i === 0
                        ? 1
                        : "var(--blend,0)",
                }}
                src={"/portfolio/" + image + ".webp"}
                loading="lazy"
                alt={description}
                aria-hidden={choice !== i}
                width="1200"
                height="800"
              />
            ))}
            <canvas ref={canvas} width="1200" height="800" aria-hidden="true" />
          </button>
          <div className="fieldControls">
            <button
              onClick={() => controls.current.toggle()}
              aria-label={(playing ? "Pause " : "Play ") + title}
            >
              {playing ? <Pause size={16} /> : <Play size={16} />}{" "}
              {playing ? "Pause" : "Play"}
            </button>
            <input
              type="range"
              min="0"
              max="1000"
              defaultValue="250"
              aria-label={"Scrub " + title}
              ref={range}
              onInput={(e) =>
                controls.current.seek(Number(e.currentTarget.value) / 1000)
              }
            />
            <span>0{choice + 1} / 02</span>
          </div>
        </div>
      </div>
    </div>
  );
}
