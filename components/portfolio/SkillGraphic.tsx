import {
  Blocks,
  Braces,
  Database,
  Cloud,
  Box,
  ScanSearch,
  Sparkles,
  Server,
  Monitor,
  GitBranch,
  ShieldCheck,
} from "lucide-react";

const titles = [
  "Assemble a dashboard",
  "Stream trade updates",
  "Inspect a return",
  "Ship a container",
  "Find a component",
  "Check a release",
];
const cards = [
  [
    [Blocks, "Library"],
    [Monitor, "Preview"],
  ],
  [
    [Server, "Server"],
    [Monitor, "Browser"],
  ],
  [
    [Database, "Records"],
    [ScanSearch, "Review"],
  ],
  [
    [GitBranch, "Commit"],
    [Cloud, "Azure"],
  ],
  [
    [Sparkles, "Agent"],
    [Blocks, "Library"],
  ],
  [
    [Braces, "Tests"],
    [ShieldCheck, "Release"],
  ],
] as const;
export default function SkillGraphic({ index: i }: { index: number }) {
  return (
    <figure className="scope">
      <figcaption>
        {String(i + 1).padStart(2, "0")} / {titles[i]}
      </figcaption>
      <svg
        viewBox="0 0 440 210"
        aria-hidden="true"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M49 103H391" stroke="#70a3a9" strokeDasharray="4 6" />
        {[0, 1].map((j) => (
          <circle
            key={j}
            className="packet"
            cy="103"
            cx="66"
            r="5"
            fill="#ff723e"
            style={{ animationDelay: j * 1.6 + "s" }}
          />
        ))}
        {cards[i].map(([Icon, name], j) => (
          <g key={name} transform={"translate(" + (j ? 391 : 49) + " 103)"}>
            <circle r="30" fill="#134657" stroke="#54808b" />
            <Icon x="-14" y="-14" size={28} />
            <text y="57">{name}</text>
          </g>
        ))}
        <rect
          x="121"
          y="26"
          width="198"
          height="154"
          rx="14"
          fill="#103345"
          stroke="#49727b"
        />
        {[0, 1, 2].map((n) => (
          <circle key={n} cx={138 + n * 10} cy="42" r="2.8" fill="#ff8753" />
        ))}
        <path d="M121 56H319" stroke="#49727b" />
        <g fill="#75c7bb">
          {i === 0 &&
            [0, 1, 2, 3].map((n) => (
              <g
                className="popPart"
                key={n}
                style={{ animationDelay: n * 0.27 + "s" }}
              >
                <rect
                  x={138 + (n % 2) * 86}
                  y={69 + Math.floor(n / 2) * 51}
                  width="78"
                  height="43"
                  rx="5"
                  fill={n === 2 ? "#ff723e" : "#2a6571"}
                />
                <path
                  d={
                    "M" +
                    (149 + (n % 2) * 86) +
                    " " +
                    (84 + Math.floor(n / 2) * 51) +
                    "h38m-38 12h23"
                  }
                  stroke="#ffedce"
                  strokeWidth="4"
                />
              </g>
            ))}
          {i === 1 && (
            <>
              <path
                d="M136 126L150 109L169 121L187 80L204 104L220 92L243 108L262 77L275 88L303 66"
                className="plotLine"
                pathLength="1"
                stroke="#ff8753"
                strokeWidth="4"
                fill="none"
              />
              <text x="220" y="155">
                WebSocket
              </text>
            </>
          )}
          {i === 2 && (
            <>
              {[39, 52, 44, 80, 62, 94].map((h, n) => (
                <rect
                  key={n}
                  className="growBar"
                  style={{ animationDelay: n * 0.12 + "s" }}
                  x={144 + n * 26}
                  y={162 - h}
                  width="19"
                  height={h}
                  rx="3"
                  fill={n === 3 ? "#ff723e" : "#75c7bb"}
                />
              ))}
              <path d="M136 102H305" stroke="#ffedce" strokeDasharray="3 5" />
            </>
          )}
          {i === 3 && (
            <>
              <g className="liftBox">
                <Box size={55} x="192" y="69" fill="#164e59" stroke="#ff8753" />
              </g>
              <path d="M162 149H278" stroke="#456877" strokeWidth="8" />
              <path
                className="plotLine"
                pathLength="1"
                d="M162 149H278"
                stroke="currentColor"
                strokeWidth="8"
              />
            </>
          )}
          {i === 4 && (
            <>
              {["Button", "DataGrid", "Select"].map((v, n) => (
                <g key={v}>
                  <rect
                    x="140"
                    y={65 + n * 34}
                    width="160"
                    height="30"
                    rx="6"
                    fill={n === 1 ? "#ad3c14" : "#184757"}
                  />
                  <text x="220" y={85 + n * 34}>
                    {v}
                  </text>
                </g>
              ))}
              <g className="scanner">
                <ScanSearch x="267" y="68" size="23" />
              </g>
            </>
          )}
          {i === 5 &&
            ["Unit", "Integration", "Browser"].map((v, n) => (
              <g key={v}>
                <text x="198" y={84 + n * 34}>
                  {v}
                </text>
                <path
                  className="plotLine"
                  style={{ animationDelay: n * 0.42 + "s" }}
                  d={"M262 " + (78 + n * 34) + "l6 6 12-13"}
                  stroke="#77dbc3"
                  strokeWidth="4"
                  fill="none"
                  pathLength="1"
                />
              </g>
            ))}
        </g>
      </svg>
    </figure>
  );
}
