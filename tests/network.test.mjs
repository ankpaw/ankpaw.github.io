import test from "node:test";
import assert from "node:assert/strict";
import {
  starter,
  simulate,
  wire,
  place,
  cleared,
} from "../components/portfolio/network.ts";
const cached = place(starter, { kind: "cache", id: 5, x: 3, y: 1 });
const replica = (g, id, y) =>
  wire(wire(place(g, { kind: "api", id, x: 2, y }), 2, id), id, 5);
const two = replica(cached, 6, 0),
  three = replica(two, 7, 2);
test("starter exposes overloaded database and cache insertion replaces its wire", () => {
  assert.equal(simulate(starter, 120).loss[4], 30);
  assert.equal(simulate(cached, 120).input[4], 30);
  assert.equal(simulate(cached, 120).hits, 90);
  assert.equal(cached.edges.length, 4);
  assert.equal(cleared(starter, 0), false);
  assert.ok(cleared(cached, 0));
});
test("wiring rejects cycles, repeated links, invalid targets and overlapping drops", () => {
  assert.equal(wire(cached, 4, 3), cached);
  assert.equal(wire(cached, 1, 2), cached);
  assert.equal(wire(cached, 1, 4), cached);
  assert.equal(place(cached, { kind: "api", id: 23, x: 4, y: 1 }), cached);
});
test("replicas split traffic and maintain service during any single API outage", () => {
  assert.equal(cleared(cached, 1), false);
  assert.equal(simulate(two, 260).input[3], 130);
  assert.ok(cleared(two, 1));
  assert.equal(cleared(two, 2), false);
  assert.ok(cleared(three, 2));
  assert.equal(cleared(three, 0), false);
});
test("every request is accounted for across loads, disconnected components and individual outages", () => {
  for (const graph of [starter, cached, two, three, { ...three, edges: [] }]) {
    for (const victim of graph.nodes.filter((n) => n.id !== 1)) {
      const g = {
        ...graph,
        nodes: graph.nodes.map((n) => ({ ...n, down: n === victim })),
      };
      for (let load = 0; load <= 600; load += 10) {
        const result = simulate(g, load);
        assert.ok(
          Math.abs(
            result.served +
              Object.values(result.loss).reduce((a, b) => a + b, 0) -
              load,
          ) < 1e-6,
        );
        assert.equal(result.input[victim.id], 0);
      }
    }
  }
});
