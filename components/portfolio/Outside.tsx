import { useEffect, useRef, useState } from "react";
import { ArrowRight, Mountain, Route, CircleDot } from "lucide-react";
import HelmetScene from "./HelmetScene";

const lines = [
  "M0 200H90Q120 200 120 170V96Q120 74 144 74H352Q380 74 380 102V285Q380 316 410 316H481Q506 316 506 291V220Q506 200 530 200H600",
  "M0 200Q44 199 64 266T195 325Q260 311 159 262T255 199Q338 190 254 147T332 91Q429 89 390 40L435 78Q469 91 497 156T600 200",
  "M0 200L175 318L497 98L502 44L145 85L90 123L448 312L400 354L600 200",
  "M0 200C200 -160 38 508 301 290S478 398 600 200",
];
export default function Outside() {
  const root = useRef<HTMLDivElement>(null),
    path = useRef<SVGPathElement>(null),
    dot = useRef<SVGCircleElement>(null);
  const [color, choose] = useState(0),
    [shot, play] = useState(0),
    [route, reverse] = useState(false);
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
  }, [route]);
  function rally() {
    play((n) => n + 1);
    dot.current!.setAttribute("cx", "0");
    dot.current!.setAttribute("cy", "0");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dot.current!.style.transform =
        shot % 2 ? "translate(497px,98px)" : "translate(175px,318px)";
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
      <div className="chapter trail">
        <div>
          <span className="micro">
            <Mountain />
            01 / Trekking
          </span>
          <h2>On foot</h2>
          <p>
            The best part of a trek is reaching a ridge and finally seeing
            what’s on the other side.
          </p>
          <button className="under" onClick={() => reverse(!route)}>
            Switch trail <ArrowRight />
          </button>
        </div>
        <svg viewBox="0 0 600 400" aria-label="Illustrated mountain trail">
          {Array.from({ length: 17 }, (_, i) => (
            <path
              key={i}
              className="contour"
              transform={"translate(" + -i * 7 + " " + -i * 10 + ")"}
              d="M-60 230 Q50 64 230 172 T510 207 T800 100V540H-60Z"
            />
          ))}
          <g
            transform={route ? "translate(600 0) scale(-1 1)" : undefined}
            key={String(route)}
          >
            <path className="track" pathLength="1" d={lines[1]} />
            <circle className="pinpoint" r="9" />
          </g>
        </svg>
      </div>
      <div className="chapter court">
        <div>
          <span className="micro">
            <CircleDot />
            02 / Padel
          </span>
          <h2>Off the glass</h2>
          <p>
            I love that moment in padel when a shot looks lost, hits the back
            glass and gives you another chance.
          </p>
          <button className="under" onClick={rally}>
            {shot ? "Replay rally" : "Watch the rally"} <ArrowRight />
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
          <path ref={path} className="track" d={lines[2]} pathLength="1" />
          <circle ref={dot} className={shot ? "ball" : "pinpoint"} r="11" />
        </svg>
      </div>
      <div className="rideScroll">
        <div className="chapter ride">
          <div>
            <span className="micro">
              <Route />
              03 / Motorcycling
            </span>
            <h2>Two wheels</h2>
            <p>Give me a winding road and a free morning.</p>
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
