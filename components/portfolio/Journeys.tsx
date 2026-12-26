import { useState } from "react";
import { Mountain, Route } from "lucide-react";
function Interceptor() {
  return (
    <g
      transform="translate(161 218) rotate(-2) scale(.91)"
      stroke="#061a2b"
      strokeWidth="5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {[58, 242].map((x) => (
        <g key={x} transform={"translate(" + x + " 103)"}>
          <circle r="43" fill="#153448" strokeWidth="10" />
          <circle r="34" fill="#cfb189" stroke="#ffeacd" strokeWidth="3" />
          {Array.from({ length: 12 }, (_, j) => (
            <path
              key={j}
              transform={"rotate(" + j * 15 + ")"}
              d="M-33 0H33"
              strokeWidth="1.4"
            />
          ))}
          <circle r="11" fill="#b4c9c1" />
        </g>
      ))}
      <path
        d="M56 103L148 104L194 35L97 48L130 101M72 48L56 103M242 103L194 5H171"
        fill="none"
        strokeWidth="9"
      />
      <path d="M216 53L235 95M87 58L63 95" stroke="#faf0d8" />
      <path d="M18 62Q36 37 97 53L126 91H88L76 61Z" fill="#153448" />
      <path d="M38 30L135 38L144 48H43Z" fill="#442c26" />
      <path d="M117 39Q152 2 185 25L197 43Q169 58 123 48Z" fill="#ff642c" />
      <path d="M140 39L178 34" stroke="#fff3d9" strokeWidth="4" />
      <path d="M130 64L176 59L164 93H136Z" fill="#a0adae" />
      {[68, 75, 82].map((y) => (
        <path key={y} d={"M136 " + y + "h30"} strokeWidth="3" />
      ))}
      <circle cx="143" cy="101" r="18" fill="#b0bfc2" />
      <path d="M177 70Q207 122 162 122L38 107" strokeWidth="14" fill="none" />
      <path
        d="M177 70Q207 122 162 122L38 107"
        strokeWidth="7"
        stroke="#f8e4bb"
        fill="none"
      />
      <circle cx="213" cy="28" r="12" fill="#ffed9d" />
      <path d="M186 4L183 -13" />
      <ellipse cx="180" cy="-14" rx="9" ry="5" />
    </g>
  );
}
export default function Journeys({ ride = false }: { ride?: boolean }) {
  const [choice, set] = useState(0);
  const ids = ride
    ? ["Chitkul", "Spiti Circuit"]
    : ["Manaslu Circuit", "Valley of Flowers"];
  const valley = !ride && choice === 1;
  const scene = ride ? choice + 2 : choice;
  const caption = [
    "Nepal",
    "Uttarakhand, India",
    "Himachal Pradesh, India",
    "Himachal Pradesh, India",
  ][scene];
  const peaks = [
    "M0 218L84 121L137 157L218 87L249 97L313 25L385 109L405 98L512 178L552 108L600 140V400H0Z",
    "M0 122L116 182L211 100L258 144L338 89L421 152L501 120L600 84V400H0Z",
    "M0 60L96 97L172 193L267 112L302 151L393 73L450 139L600 55V400H0Z",
    "M0 167L119 67L155 115L253 171L289 109L372 123L421 63L547 143L600 95V400H0Z",
  ];
  return (
    <div className={"chapter trail " + (ride ? "bikePoster" : "")}>
      <div>
        <span className="micro">
          {ride ? <Route /> : <Mountain />}
          {ride ? "03 / Motorcycle trips" : "01 / Completed treks"}
        </span>
        <h2>{ride ? "On the road" : "On foot"}</h2>
        <p>
          {ride
            ? "I ride a Royal Enfield Interceptor. Two trips I’ve done in Himachal Pradesh are Chitkul and the Spiti Circuit."
            : "I’ve trekked the Manaslu Circuit in Nepal and the Valley of Flowers in Uttarakhand. My favourite part is reaching a ridge and seeing what’s on the other side."}
        </p>
        <div className="places">
          {ids.map((name, i) => (
            <button
              key={name}
              aria-pressed={choice === i}
              onClick={() => set(i)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <figure className="postcard" key={scene} aria-live="polite">
        <svg
          viewBox="0 0 600 400"
          role="img"
          aria-label={
            "Illustration of " +
            ids[choice] +
            (ride ? " with a motorcycle" : "")
          }
        >
          <rect
            width="600"
            height="400"
            fill={["#f9cc94", "#ffd5ab", "#ffc486", "#ef965e"][scene]}
          />
          <circle
            cx={[432, 241, 311, 181][scene]}
            cy="101"
            r="68"
            fill={ride ? "#ffe1a0" : "#ff682e"}
          />
          <path
            d="M24 92H162L94 83H54ZM361 50H526L445 42H388Z"
            fill="#fff3d9"
            opacity=".7"
          />
          <path d={peaks[scene]} fill={ride ? "#934e3b" : "#477783"} />
          {!ride && !valley && (
            <path
              d="M161 137L218 87L249 97L313 25L385 109L405 98L478 153L410 122L389 149L315 52L332 130L294 96L219 179L228 116Z"
              fill="#fff4dc"
            />
          )}
          <path
            d={
              ride
                ? "M0 85L171 222L255 251L493 154L600 119V400H0Z"
                : "M0 137Q213 179 293 250L600 130V400H0Z"
            }
            fill={ride ? "#693e38" : "#226369"}
          />
          <path
            d="M0 208Q256 309 351 251L600 192V400H0Z"
            fill={valley ? "#829744" : ride ? "#c3824d" : "#12384a"}
          />
          {scene !== 3 &&
            Array.from({ length: 18 }, (_, j) => (
              <path
                key={j}
                transform={
                  "translate(" +
                  (j < 9 ? j * 23 : 600 - (j - 9) * 23) +
                  " " +
                  (219 + (j % 9) * 8) +
                  ") scale(" +
                  (1.4 - (j % 9) * 0.1) +
                  ")"
                }
                d="M0 -72L-14 -34H-8L-21 -10H-13L-25 4H25L14 -10H21L8 -34H14Z"
                fill="#103947"
              />
            ))}
          {scene === 3 &&
            Array.from({ length: 12 }, (_, j) => (
              <g
                key={j}
                transform={
                  "translate(" +
                  (352 + (j % 4) * 43 + Math.floor(j / 4) * 15) +
                  " " +
                  (161 + Math.floor(j / 4) * 20 - (j % 4) * 11) +
                  ")"
                }
              >
                <rect width="41" height="33" fill="#ffe2af" />
                <path d="M-3 0H43" stroke="#883120" strokeWidth="7" />
                <path d="M8 13H14M24 13H31" stroke="#2b2d34" strokeWidth="8" />
              </g>
            ))}
          {ride ? (
            <>
              <path d="M0 355L600 332V400H0Z" fill="#0a2635" />
              <path
                d="M0 390L600 358"
                stroke="#ffdb94"
                strokeWidth="5"
                strokeDasharray="61 32"
              />
              <Interceptor />
            </>
          ) : (
            <>
              <path
                d={
                  valley
                    ? "M342 224Q266 266 363 282T278 412"
                    : "M322 218Q414 239 257 262T291 314Q465 338 211 421"
                }
                pathLength="1"
                className="track"
              />
              {valley &&
                Array.from({ length: 96 }, (_, j) => {
                  const x = (j * 137) % 600,
                    y = 283 + ((j * 47) % 124);
                  return (
                    <g
                      key={j}
                      transform={
                        "translate(" +
                        x +
                        " " +
                        y +
                        ") scale(" +
                        (y - 250) / 112 +
                        ")"
                      }
                    >
                      <path d="M0 0L6 24" stroke="#23544a" strokeWidth="3" />
                      <path
                        d="M0 0q-22 -7 -10 -14Q-4 -27 0 -6Q11 -25 14 -11Q15 -3 0 0"
                        fill={["#f29292", "#e1beff", "#ffe18a"][j % 3]}
                      />
                    </g>
                  );
                })}
              <g
                transform="translate(287 245)"
                fill="#071d2d"
                stroke="#071d2d"
                strokeLinecap="round"
              >
                <circle r="9" />
                <path
                  d="M0 11L-5 41L-15 65M-4 41L14 64M0 14L18 29L24 22"
                  fill="none"
                  strokeWidth="9"
                />
                <path d="M24 20L29 65" strokeWidth="3" />
                <rect
                  x="-19"
                  y="7"
                  width="18"
                  height="33"
                  rx="6"
                  fill="#ff723e"
                  strokeWidth="3"
                />
              </g>
            </>
          )}
        </svg>
        <figcaption>
          <strong>{ids[choice]}</strong>
          <span>{caption}</span>
        </figcaption>
      </figure>
    </div>
  );
}
