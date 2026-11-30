import test from "node:test";
import assert from "node:assert/strict";

import {
  MAZE_MAP,
  canOccupy,
  createMazeLevel,
  findPath,
  isWalkableCell,
  neighbors,
  parseMaze,
} from "../src/levels/maze.js";

function key(cell) {
  return `${cell.c},${cell.r}`;
}

test("maze map is rectangular", () => {
  const widths = new Set(MAZE_MAP.map((row) => row.length));
  assert.equal(widths.size, 1);
  assert.equal(MAZE_MAP[0].length, 28);
  assert.equal(MAZE_MAP.length, 14);
});

test("maze parses spawns, collectibles, and walls", () => {
  const level = parseMaze();

  assert.ok(level.playerSpawn);
  assert.ok(level.exit);
  assert.ok(level.ghostSpawns.length > 0);
  assert.ok(level.pellets.length > 0);
  assert.equal(level.supers.length, 2);
  assert.ok(level.walls.length > 0);
  assert.equal(level.totalPellets, level.pellets.length + level.supers.length);
});

test("every walkable maze cell is reachable from the player", () => {
  const level = parseMaze();
  const visited = new Set([key(level.playerSpawn)]);
  const queue = [level.playerSpawn];

  while (queue.length > 0) {
    const current = queue.shift();
    for (const next of neighbors(level, current.c, current.r)) {
      const nextKey = key(next);
      if (visited.has(nextKey)) continue;
      visited.add(nextKey);
      queue.push(next);
    }
  }

  let walkableCount = 0;
  for (let r = 0; r < level.rows; r += 1) {
    for (let c = 0; c < level.cols; c += 1) {
      if (isWalkableCell(level.grid[r][c])) walkableCount += 1;
    }
  }

  assert.equal(visited.size, walkableCount);
});

test("walls block occupancy and corridors allow it", () => {
  const level = parseMaze();
  assert.equal(canOccupy(level, level.walls[0]), false);
  assert.equal(canOccupy(level, level.playerSpawn.rect), true);
});

test("findPath returns an adjacent next step toward the exit", () => {
  const level = parseMaze();
  const path = findPath(level, level.playerSpawn, level.exit);

  assert.ok(path.length > 0);
  const first = path[0];
  const distance = Math.abs(first.c - level.playerSpawn.c) + Math.abs(first.r - level.playerSpawn.r);
  assert.equal(distance, 1);
});

test("created maze levels have independent pickup state", () => {
  const first = createMazeLevel();
  first.pellets[0].collected = true;
  first.remaining -= 1;

  const second = createMazeLevel();
  assert.equal(second.pellets[0].collected, false);
  assert.equal(second.remaining, second.totalPellets);
});
