// Run with Node 22.18+ using node --test tests/arcade.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  start,
  tick,
  levels,
  shelves,
  stars,
  emptyInput,
} from "../components/portfolio/arcade/engine.ts";

// Replay actual inputs, never teleport. Each segment specifies the destination,
// first jump tick, second jump delay (0 for no second jump), and segment length.
const routes = [
  [
    [1, 0, 0, 75],
    [2, 16, 0, 103],
    [3, 10, 0, 87],
    [4, 0, 0, 77],
  ],
  [
    [1, 10, 0, 99],
    [2, 0, 0, 72],
    [3, 0, 0, 74],
    [4, 0, 0, 101],
    [5, 0, 0, 101],
    [6, 0, 41, 47],
  ],
  [
    [1, 0, 0, 49],
    [2, 16, 0, 143],
    [3, 16, 0, 143],
    [4, 0, 41, 127],
    [5, 22, 0, 103],
    [6, 42, 0, 137],
  ],
  [
    [3, 10, 0, 75],
    [4, 10, 41, 141],
    [5, 0, 0, 99],
    [6, 0, 41, 177],
    [7, 42, 0, 126],
  ],
  [
    [3, 0, 29, 180],
    [7, 0, 41, 109],
    [3, 0, 0, 115],
    [4, 10, 0, 98],
    [5, 30, 0, 136],
    [8, 0, 41, 47],
  ],
  [
    [3, 0, 29, 180],
    [4, 22, 0, 102],
    [5, 0, 41, 157],
    [6, 0, 41, 108],
    [7, 0, 41, 158],
    [8, 0, 41, 140],
  ],
];
levels.forEach(({ name }, i) =>
  test(name + " is beatable with three stars", () => {
    const w = start(i);
    w.phase = "play";
    for (const [target, first, second, duration] of routes[i]) {
      for (let t = 0; t < duration; t++) {
        const shelf = shelves(w)[target];
        const delta = shelf.x + shelf.width / 2 - w.x - w.vx * 0.026;
        tick(w, {
          left: delta < -1,
          right: delta > 1,
          jump: t === first || t === first + second,
        });
      }
    }
    assert.equal(w.phase, "won");
    assert.equal(w.collected, 7);
    assert.equal(stars(w), 3);
    assert.ok(w.trace.length > 0);
  }),
);
test("pause freezes physics, the clock and ghost recording", () => {
  const w = start(0);
  w.phase = "paused";
  const snapshot = structuredClone(w);
  tick(w, { left: false, right: true, jump: true });
  assert.deepEqual(w, snapshot);
});
test("a locked portal requires all three chips", () => {
  const w = start(0);
  Object.assign(w, { phase: "play", x: 438, y: 77, ground: 4, collected: 3 });
  tick(w, emptyInput());
  assert.equal(w.phase, "play");
  assert.ok(w.flash);
});
test("assist keeps lives after a fall and caps stars", () => {
  const w = start(5, true);
  Object.assign(w, { phase: "play", y: 300, ground: -1 });
  tick(w, emptyInput());
  assert.equal(w.health, 3);
  assert.equal(w.y, 248);
  assert.equal(stars(w), 1);
});
