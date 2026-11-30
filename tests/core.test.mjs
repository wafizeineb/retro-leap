import test from "node:test";
import assert from "node:assert/strict";

import { clamp, padScore, rectsOverlap, tileCenter, worldToTile } from "../src/core/utils.js";

test("clamp keeps values inside bounds", () => {
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(clamp(-2, 0, 10), 0);
  assert.equal(clamp(12, 0, 10), 10);
});

test("rectsOverlap detects AABB collisions", () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  assert.equal(rectsOverlap(a, { x: 5, y: 5, w: 10, h: 10 }), true);
  assert.equal(rectsOverlap(a, { x: 10, y: 0, w: 5, h: 5 }), false);
  assert.equal(rectsOverlap(a, { x: 0, y: 10, w: 5, h: 5 }), false);
});

test("padScore formats scores", () => {
  assert.equal(padScore(42, 5), "00042");
  assert.equal(padScore(123, 3), "123");
});

test("tile helpers convert between world and grid coordinates", () => {
  const center = tileCenter(2, 3, 16, 8, 40);
  assert.deepEqual(center, { x: 48, y: 96 });
  assert.deepEqual(worldToTile(48, 96, 16, 8, 40), { c: 2, r: 3 });
});
