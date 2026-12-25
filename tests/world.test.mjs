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
      const points = [
        room === "village" ? spawn : { x: 316, y: 316 },
        ...sites(room).map(door),
      ];
      for (const from of points) for (const to of points) check(room, from, to);
    },
  );
  if (room !== "village")
    test(room + " has three reachable exits", () => {
      for (const x of [92, 540]) check(room, spawn, { x, y: 224 });
      check(room, spawn, { x: 316, y: 348 });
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

import { Camera } from "../components/portfolio/world/render.ts";
test("ground picking stays aligned when the camera orbits or zooms", () => {
  const camera = new Camera();
  for (const [w, h] of [
    [390, 808],
    [1363, 936],
    [1920, 1080],
  ])
    for (const yaw of [0, 0.23, 1.5, 3.14, 5])
      for (const pitch of [0.09, 0.35, 0.86])
        for (const range of [4.7, 8.55, 10]) {
          camera.set(
            2,
            4,
            yaw,
            pitch,
            range,
            w,
            h,
            Math.min(range * 0.36, 2.74),
          );
          for (const pos of [
            [2, 0, 4],
            [2.8, 0, 3.7],
            [1, 0, 5],
          ]) {
            const [x, y] = camera.screen(camera.transform(pos));
            const [u, v] = camera.ground(x, y);
            assert.ok(Math.hypot(pos[0] - u, pos[2] - v) < 0.00001);
            if (pos[0] === 2) assert.ok(y > 0 && y < h);
          }
        }
});
test("all three career buildings fit the desktop opening view", () => {
  for (const [w, h] of [
    [1363, 936],
    [1920, 1080],
    [1280, 800],
  ]) {
    const camera = new Camera();
    camera.set(0, 0, 0, 0.235, 8.55, w, h, 2.74);
    for (const p of sites("village").slice(0, 3)) {
      const [x, y] = camera.screen(
        camera.transform([
          (p.x - spawn.x) / 16,
          3.29,
          (p.y - spawn.y) / 16 + 0.6,
        ]),
      );
      assert.ok(x > 62 && x < w - 62 && y > 54 && y < h - 48, p.name + " " + x);
    }
  }
});
