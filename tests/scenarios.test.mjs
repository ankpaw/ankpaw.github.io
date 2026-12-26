import test from "node:test";
import assert from "node:assert/strict";
import {
  capacity,
  approval,
  inspectFunds,
} from "../components/portfolio/scenarios.ts";
test("only four workers meet both constraints for twelve demos", () => {
  assert.deepEqual(
    [1, 2, 3, 4, 5, 6].filter((n) => capacity(n, 12).pass),
    [4],
  );
  assert.deepEqual(capacity(3, 9), { seconds: 30, cost: 6, pass: true });
});
test("stale sign-off is blocked only with the guard and must be reviewed again", () => {
  assert.equal(approval(false, 3, 4).blocked, false);
  assert.equal(approval(true, 3, 4).blocked, true);
  assert.equal(approval(false, 4, 4).pass, false);
  assert.equal(approval(true, 4, 4).pass, true);
});
test("threshold applies to absolute differences and excludes equality", () => {
  assert.equal(inspectFunds(1).noise, 2);
  assert.equal(inspectFunds(2).pass, true);
  assert.equal(inspectFunds(3).pass, true);
  assert.equal(inspectFunds(4).misses, 1);
  assert.equal(inspectFunds(6).misses, 2);
});
