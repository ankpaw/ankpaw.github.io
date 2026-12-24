import test from "node:test";
import assert from "node:assert/strict";
import {
  sites,
  rooms,
  door,
  gems,
  spawn,
  route,
  canWalk,
  river,
  distance,
} from "../components/portfolio/world/map.ts";
function check(room, from, to) {
  const steps = route(room, from, to);
  assert.deepEqual(steps.at(-1) ?? from, to);
  let last = from;
  for (const step of steps) {
    assert.ok(canWalk(room, step.x, step.y));
    assert.ok(distance(last, step) <= Math.sqrt(32));
    assert.ok(canWalk(room, last.x, step.y) && canWalk(room, step.x, last.y));
    last = step;
  }
  return steps;
}
for (const room of ["village", ...rooms]) {
  test(
    room + " has routes between every pair of stations and the spawn",
    () => {
      const points = [spawn, ...sites(room).map(door)];
      for (const from of points) for (const to of points) check(room, from, to);
    },
  );
  if (room !== "village")
    test(room + " has two reachable exits", () => {
      for (const x of [92, 540]) check(room, spawn, { x, y: 200 });
    });
}
test("every gem is collectible", () => {
  for (const gem of gems) check("village", spawn, gem);
});
test("travel from Projects to Skills uses the bridge", () => {
  const buildings = sites("village");
  const path = check("village", door(buildings[0]), door(buildings[2]));
  const crossings = path.filter((p) => Math.abs(p.x - river(p.y)) < 23);
  assert.ok(crossings.length > 0);
  assert.ok(crossings.every((p) => p.y >= 192 && p.y <= 220));
});
