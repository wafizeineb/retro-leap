import test from "node:test";
import assert from "node:assert/strict";

import { GHOST_STATE, Ghost } from "../src/game/Ghost.js";
import { MazeScene } from "../src/game/MazeScene.js";
import { isWall, parseMaze } from "../src/levels/maze.js";

function makeGame() {
  return {
    input: { down: () => false },
    audio: { beep: () => {}, seq: () => {} },
    score: 0,
    lives: 3,
    state: "playing",
    time: 0,
    addScore(points) { this.score += points; },
    killPlayer() {},
    winRun() {},
  };
}

test("ghosts start normal at a walkable spawn", () => {
  const level = parseMaze();
  const ghost = new Ghost(level.ghostSpawns[0], 0);

  assert.equal(ghost.state, GHOST_STATE.NORMAL);
  assert.equal(isWall(level, ghost.c, ghost.r), false);
});

test("ghosts navigate without entering walls", () => {
  const level = parseMaze();
  const ghost = new Ghost(level.ghostSpawns[0], 0);

  for (let i = 0; i < 180; i += 1) {
    ghost.update(1 / 60, level, level.playerSpawn);
  }

  assert.equal(isWall(level, ghost.c, ghost.r), false);
});

test("frightened state expires back to normal", () => {
  const level = parseMaze();
  const ghost = new Ghost(level.ghostSpawns[0], 0);

  ghost.setFrightened(6);
  assert.equal(ghost.state, GHOST_STATE.FRIGHTENED);

  ghost.update(1, level, level.playerSpawn);
  assert.equal(ghost.state, GHOST_STATE.FRIGHTENED);

  ghost.update(6, level, level.playerSpawn);
  assert.equal(ghost.state, GHOST_STATE.NORMAL);
});

test("eating a ghost switches it to the return-home state", () => {
  const level = parseMaze();
  const ghost = new Ghost(level.ghostSpawns[0], 0);

  ghost.setFrightened(6);
  ghost.eat();

  assert.equal(ghost.state, GHOST_STATE.EATEN);
});

test("collecting a super coin frightens every ghost", () => {
  const scene = new MazeScene(makeGame());
  const superCoin = scene.level.supers[0];

  scene.player.x = superCoin.rect.x + 2;
  scene.player.y = superCoin.rect.y + 2;
  scene.collectPickups();

  assert.equal(scene.powerTimer, 6);
  assert.equal(scene.game.score, 100);
  assert.ok(scene.ghosts.every((ghost) => ghost.state === GHOST_STATE.FRIGHTENED));
});
