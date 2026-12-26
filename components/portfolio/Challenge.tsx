import { useState } from "react";
import { Check, RotateCcw, ArrowRight } from "lucide-react";
import { capacity, approval, inspectFunds } from "./scenarios";

const missions = [
  [
    "Beat the demo queue",
    "Each demo takes 10 seconds to build. A worker runs one at a time and costs two credits per batch. Clear the queue in 30 seconds with at most eight credits.",
  ],
  [
    "Catch a late edit",
    "You reviewed v3. Before you signed, a colleague saved v4. Protect future approvals against late edits and approve the correct return.",
  ],
  [
    "Find the right threshold",
    "These six sample funds include three confirmed errors. Catch all three without sending harmless rounding differences to a reviewer.",
  ],
];
export default function Challenge({
  index,
  onPass,
  next,
  solved,
}: {
  index: number;
  onPass: () => void;
  next: () => void;
  solved: number;
}) {
  const [workers, scale] = useState(2),
    [load, send] = useState(12),
    [guard, protect] = useState(false),
    [version, read] = useState(3),
    [limit, tune] = useState(6);
  const [attempt, run] = useState(0),
    [tested, test] = useState(false);
  const { seconds, cost, pass: fits } = capacity(workers, load),
    report = approval(guard, version, 4),
    nav = inspectFunds(limit);
  const pass = [fits, report.pass, nav.pass][index];
  const hint = [
    seconds > 30
      ? "The queue is too long. Add workers to run more builds at once."
      : cost > 8
        ? "You finished on time but overspent. Can fewer workers handle the same batch?"
        : "All demos are ready on time and within budget.",
    report.blocked
      ? "Approval blocked. The version check caught the change. Review v4 before retrying."
      : !guard
        ? report.stale
          ? "The server accepted an outdated return. Check the version at the moment of approval."
          : "You reviewed v4, but a later edit could still slip through. Enable the version check."
        : "The server matched your review to v4 and recorded approval of the 4% return.",
    nav.misses
      ? "An error slipped through. Lower the tolerance to catch smaller differences."
      : nav.noise
        ? "You caught every error, but rounding differences are filling the queue. Raise the tolerance."
        : "Only Atlas, Cedar and Ash need investigation. All three rounding differences cleared.",
  ][index];
  function change() {
    test(false);
  }
  function reset() {
    scale(2);
    send(12);
    protect(false);
    read(3);
    tune(6);
    change();
  }
  function verify() {
    test(true);
    run((n) => n + 1);
    if (pass) onPass();
  }
  return (
    <div className="mission">
      <div className="brief">
        <div className="score">
          {solved} / 3 solved{" "}
          <button onClick={reset}>
            <RotateCcw /> Reset scenario
          </button>
        </div>
        <h3>{missions[index][0]}</h3>
        <p>{missions[index][1]}</p>
        {index === 0 ? (
          <>
            <label>
              Parallel workers <b>{workers}</b>
              <input
                type="range"
                min="1"
                max="6"
                value={workers}
                onChange={(e) => {
                  scale(+e.target.value);
                  change();
                }}
              />
            </label>
            <button
              className="switchAP"
              aria-pressed={load === 12}
              onClick={() => {
                send(load === 12 ? 9 : 12);
                change();
              }}
            >
              {load === 12 ? "Remove three requests" : "Add three requests"}
            </button>
          </>
        ) : index === 1 ? (
          <>
            <label className="versionCheck">
              <input
                type="checkbox"
                checked={guard}
                onChange={(e) => {
                  protect(e.target.checked);
                  change();
                }}
              />{" "}
              Check version at sign-off
            </label>
            <button
              className="switchAP"
              disabled={version === 4}
              onClick={() => {
                read(4);
                change();
              }}
            >
              {version === 4 ? "✓ Reviewed v4" : "Review v4 · 4% return"}
            </button>
          </>
        ) : (
          <label>
            Flag differences above <b>{limit}¢ per unit</b>
            <input
              type="range"
              min="0"
              max="10"
              value={limit}
              onChange={(e) => {
                tune(+e.target.value);
                change();
              }}
            />
          </label>
        )}
        <button className="testAP" onClick={tested && pass ? next : verify}>
          {tested && pass
            ? solved === 3
              ? "Trace this request"
              : "Next challenge"
            : ["Run batch", "Sign report", "Check results"][index]}{" "}
          <ArrowRight />
        </button>
      </div>
      <div className="monitor">
        <div className="score">
          Sample data{" "}
          <b>{["Build queue", "Approval log", "Fund exceptions"][index]}</b>
        </div>
        <div key={attempt} className={tested ? "playedAP" : ""}>
          {index === 0 ? (
            <>
              <div className="queueAP">
                {Array.from({ length: load }, (_, j) => (
                  <div
                    key={j}
                    style={{
                      animationDelay: Math.floor(j / workers) * 0.12 + "s",
                    }}
                  >
                    <b>#{j + 1}</b> W{(j % workers) + 1}
                  </div>
                ))}
              </div>
              <div className="statsAP">
                <b>{load} demos</b>
                <b>{seconds}s / 30s</b>
                <b>{cost} / 8 credits</b>
              </div>
            </>
          ) : index === 1 ? (
            <>
              <div className="versionsAP">
                {[3, 4].map((v) => (
                  <div key={v}>
                    <b>
                      v{v} · {v === 3 ? "Original" : "Latest"}
                    </b>
                    <strong>{v}%</strong>
                    {version === v
                      ? "Reviewed"
                      : v === 4
                        ? "Unread"
                        : "Replaced"}
                  </div>
                ))}
              </div>
              <div className="statsAP">
                Submit v{version} →{" "}
                {guard ? "Compare to v4" : "No version check"} →{" "}
                {tested ? (report.blocked ? "Blocked" : "Signed") : "Pending"}
              </div>
            </>
          ) : (
            <>
              {nav.rows.map((r) => (
                <div className="fundAP" key={r.name}>
                  <b>{r.name}</b>
                  <div>
                    <i
                      style={{
                        width: Math.abs(r.delta) * 5 + "%",
                        background: r.flagged ? "#ff935f" : "#76d1bf",
                      }}
                    />
                  </div>
                  {r.delta > 0 ? "+" : ""}
                  {r.delta}¢ <b>{r.flagged ? "Review" : "Clear"}</b>
                </div>
              ))}
              <div className="statsAP">
                {nav.rows.filter((r) => r.flagged).length} flagged{" "}
                {tested &&
                  " · " +
                    nav.misses +
                    " missed · " +
                    nav.noise +
                    " false alerts"}
              </div>
            </>
          )}
        </div>
        <div role="status" className="resultAP">
          {tested ? (
            <>
              {pass && <Check />}
              {hint}
            </>
          ) : (
            [
              "W is the worker assigned to each demo. Workers start together.",
              "A version check compares what you reviewed with the latest saved report.",
              "The bar shows the size of the difference, positive or negative.",
            ][index]
          )}
        </div>
      </div>
    </div>
  );
}
