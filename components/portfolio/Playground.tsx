import { useEffect, useState } from "react";
import { flows, projects } from "./data";

export default function Playground({ initial }: { initial: number }) {
  const [index, select] = useState(initial);
  const [position, seek] = useState(0);
  const [playing, play] = useState(false);
  const [fault, inject] = useState(false);
  const flow = flows[index];
  const failed = fault && position === flow.at;
  const done = position === flow.steps.length - 1;
  const running = playing && !failed && !done;
  const [title, body, result] = failed
    ? flow.error
    : flow.steps[position].slice(1);
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => seek(position + 1), 2300);
    return () => clearTimeout(id);
  }, [position, running]);
  function reset(next = index, error = false) {
    play(false);
    select(next);
    inject(error);
    seek(0);
  }
  function toggle() {
    if (failed) inject(false);
    if (done) seek(0);
    play(!running);
  }
  return (
    <section id="playground">
      <h2>
        Architecture playground<span>.</span>
      </h2>
      <p>
        Pick a project and run the flow. Then switch on a failure to see where
        the system catches it. These simplified examples use sample data in your
        browser.
      </p>
      <div id="flows" role="group" aria-label="Choose a project">
        {flows.map((_, i) => (
          <button key={i} aria-pressed={i === index} onClick={() => reset(i)}>
            {projects[i].name}
          </button>
        ))}
      </div>
      <div className="board">
        <div className="toolbar">
          <label>
            <input
              type="checkbox"
              checked={fault}
              onChange={(e) => reset(index, e.target.checked)}
            />
            <span>{flow.fault}</span>
          </label>
          <div>
            <button onClick={() => reset()}>Reset</button>
            <button id="run" className="btn primary" onClick={toggle}>
              {running
                ? "Ⅱ Pause"
                : failed
                  ? "Fix & retry"
                  : done
                    ? "↻ Replay"
                    : position
                      ? "▶ Continue"
                      : "▶ Run flow"}
            </button>
          </div>
        </div>
        <div id="nodes" className={running ? "running" : ""}>
          {flow.steps.map(([label], j) => (
            <button
              key={label}
              disabled={fault && j > flow.at}
              aria-pressed={position === j}
              className={
                j < position ? "done" : j === position && failed ? "failed" : ""
              }
              onClick={() => {
                play(false);
                seek(j);
              }}
            >
              <small>
                {j < position
                  ? "✓"
                  : j === position && failed
                    ? "!"
                    : "0" + (j + 1)}
              </small>
              {label}
            </button>
          ))}
        </div>
        <div className="inspect">
          <div aria-live="polite">
            <small>
              STEP 0{position + 1} / 05{" "}
              {failed ? "· EXCEPTION" : done ? "· COMPLETE" : ""}
            </small>
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
          <div className={position % 2 ? "output" : "output even"}>
            <small>Sample output</small>
            <pre>{result}</pre>
          </div>
        </div>
      </div>
    </section>
  );
}
