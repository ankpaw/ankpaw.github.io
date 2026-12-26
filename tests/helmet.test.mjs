import { geometry, studio } from "../components/portfolio/helmet.ts";
import test from "node:test";
import assert from "node:assert/strict";
const { vertices, indices } = geometry();
test("all helmet facets reference existing finite vertices", () => {
  assert.equal(vertices.length % 10, 0);
  assert.equal(indices.length % 3, 0);
  assert.ok(vertices.every(Number.isFinite));
  assert.ok(vertices.length / 10 < 65536);
  assert.ok(indices.every((i) => i < vertices.length / 10));
});
test("shield moves independently of shell and trim", () => {
  let movable = 0,
    fixed = 0;
  for (let i = 0; i < vertices.length; i += 10) {
    if (vertices[i + 9]) {
      assert.ok([1, 2, 3].includes(vertices[i + 8]));
      movable++;
    } else fixed++;
  }
  assert.ok(movable > 500 && fixed > 500);
});
test("studio atlas contains both highlights and shadow detail", () => {
  const data = studio();
  assert.equal(data.length, 512 * 512 * 4);
  assert.ok(data.some((n, i) => i % 4 === 1 && n < 15));
  assert.ok(data.some((n, i) => i % 4 === 1 && n > 160));
});
