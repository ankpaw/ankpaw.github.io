import { useEffect, useRef, useState } from "react";
import { ArrowRight, Route, CircleDot } from "lucide-react";
import Journeys from "./Journeys";
import HelmetScene from "./HelmetScene";

const lines = [
  "M0 200H90Q120 200 120 170V96Q120 74 144 74H352Q380 74 380 102V285Q380 316 410 316H481Q506 316 506 291V220Q506 200 530 200H600",
  "M0 200Q44 199 64 266T195 325Q260 311 159 262T255 199Q338 190 254 147T332 91Q429 89 390 40L435 78Q469 91 497 156T600 200",
  "M144 281L449 105L520 128L458 146L143 103L80 149L147 177L458 280L143 281",
  "M0 200C200 -160 38 508 301 290S478 398 600 200",
];
export default function Outside() {
  const root = useRef<HTMLDivElement>(null),
    path = useRef<SVGPathElement>(null),
    dot = useRef<SVGCircleElement>(null);
  const [color, choose] = useState(0),
    [shot, play] = useState(0);
  useEffect(() => {
    const section = root.current!,
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    const frames = Array.from(
      section.querySelectorAll<HTMLElement>(".chapter"),
    );
    function draw() {
      frames.forEach((el, i) => {
        const b = el.getBoundingClientRect();
        const t = motion.matches
          ? 1
          : Math.max(
              0,
              Math.min(
                1,
                (innerHeight - b.top) / (innerHeight * 0.6 + b.height * 0.35),
              ),
            );
        el.style.setProperty("--amount", String(t));
        el.style.setProperty("--distance", String(1 - t));
        const trace = el.querySelector<SVGPathElement>(".track");
        const pin = el.querySelector<SVGCircleElement>(".pinpoint");
        if (trace && pin) {
          const point = trace.getPointAtLength(trace.getTotalLength() * t);
          pin.setAttribute("cx", String(point.x));
          pin.setAttribute("cy", String(point.y));
        }
      });
    }
    draw();
    window.addEventListener("scroll", draw, { passive: true });
    window.addEventListener("resize", draw);
    return () => {
      window.removeEventListener("scroll", draw);
      window.removeEventListener("resize", draw);
    };
  }, []);
  function rally() {
    play((n) => n + 1);
    dot.current!.setAttribute("cx", "0");
    dot.current!.setAttribute("cy", "0");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dot.current!.style.transform =
        shot % 2 ? "translate(458px,146px)" : "translate(144px,281px)";
      return;
    }
    const line = path.current!,
      ball = dot.current!,
      start = performance.now();
    const length = line.getTotalLength();
    ball.getAnimations().forEach((a) => a.cancel());
    ball.animate(
      Array.from({ length: 121 }, (_, i) => {
        const p = line.getPointAtLength((length * i) / 120);
        return { transform: "translate(" + p.x + "px," + p.y + "px)" };
      }),
      { duration: 2400, easing: "linear", fill: "forwards", id: String(start) },
    );
  }
  return (
    <div id="outside" ref={root}>
      <div className="chapter traceCode">
        <div>
          <span className="micro">Life outside work</span>
          <h2>After hours</h2>
          <p>
            I spend my workday following data from a screen to a database and
            back. On weekends, I’d rather follow a trail, a ball or a winding
            road.
          </p>
        </div>
        <svg
          viewBox="0 0 600 400"
          aria-label="A request moving from the browser to an API and database"
        >
          <path className="track" d={lines[0]} pathLength="1" />
          {[
            [90, 200, "UI"],
            [253, 74, "API"],
            [410, 316, "SQL"],
          ].map(([x, y, text]) => (
            <g key={text} transform={"translate(" + x + " " + y + ")"}>
              <rect x="-43" y="-25" width="86" height="50" rx="9" />
              <text textAnchor="middle" y="7">
                {text}
              </text>
            </g>
          ))}
          <circle className="pinpoint" r="9" />
        </svg>
      </div>
      <Journeys />
      <div className="chapter court">
        <div>
          <span className="micro">
            <CircleDot />
            02 / Padel
          </span>
          <h2>Off the glass</h2>
          <p>
            I picked up padel two years ago and fell in love with it. I’m an
            average player, and the pro tour has probably missed its chance.
            I’ll still say yes to another set.
          </p>
          <button className="under" onClick={rally}>
            {shot ? "Replay rally" : "Play a rally"} <ArrowRight />
          </button>
        </div>
        <svg
          viewBox="0 0 600 400"
          aria-label="Padel rally with rebounds off the glass"
        >
          <rect
            x="80"
            y="44"
            width="440"
            height="310"
            fill="#176e76"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path
            d="M160 44V354M440 44V354M160 200H440M300 44V354"
            stroke="currentColor"
            strokeWidth="3"
          />
          {[
            [126, 108],
            [126, 277],
            [475, 111],
            [475, 277],
          ].map(([x, y], i) => (
            <g key={i} transform={"translate(" + x + " " + y + ")"}>
              <g className="player" style={{ animationDelay: i * 0.35 + "s" }}>
                <circle
                  r="17"
                  stroke="#092838"
                  strokeWidth="5"
                  fill={i < 2 ? "#ff895a" : "#ffeac8"}
                />
                <path
                  d={i < 2 ? "M9 9L24 21" : "M-9 9L-24 21"}
                  stroke="#ffead2"
                  strokeWidth="6"
                />
                <ellipse
                  cx={i < 2 ? 26 : -26}
                  cy="22"
                  rx="8"
                  ry="12"
                  fill="#061a2b"
                  stroke="#ffd99a"
                  strokeWidth="2"
                />
              </g>
            </g>
          ))}
          <path ref={path} className="track" d={lines[2]} pathLength="1" />
          <circle ref={dot} className={shot ? "ball" : "pinpoint"} r="11" />
        </svg>
      </div>
      <Journeys ride />
      <div className="rideScroll">
        <div className="chapter ride">
          <div>
            <span className="micro">
              <Route />
              04 / Riding gear
            </span>
            <h2>My helmet</h2>
            <p>
              I wear an MT helmet when I ride. This 3D design is my take on it.
              Drag to spin it, lift the visor or try a new colour.
            </p>
            <div className="swatches">
              {["Ember", "Glacier", "Citrus"].map((name, i) => (
                <button
                  key={name}
                  aria-label={name + " helmet"}
                  aria-pressed={color === i}
                  onClick={() => choose(i)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div className="turn">
            <svg viewBox="0 0 600 400" aria-hidden="true">
              <path className="track" pathLength="1" d={lines[3]} />
            </svg>
            <HelmetScene color={color} />
          </div>
        </div>
      </div>
    </div>
  );
}
