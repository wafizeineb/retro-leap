import test from "node:test";
import assert from "node:assert/strict";

import { STATE } from "../src/core/constants.js";

const store = new Map();
globalThis.localStorage = {
  getItem: (key) => store.get(key) ?? null,
  setItem: (key, value) => store.set(key, String(value)),
};

const { Game } = await import("../src/game/Game.js");

function makeInput() {
  return { pressed: () => false, down: () => false, endFrame: () => {} };
}

function makeAudio() {
  return { enabled: true, beep: () => {}, seq: () => {}, toggle: () => true, ensure: () => {} };
}

test("full platformer-to-maze-to-shooter run reaches victory and saves best score", () => {
  const game = new Game({}, makeInput(), makeAudio());

  game.startRun();
  game.addScore(500);
  game.reachFlag();
  game.update(2);

  assert.equal(game.scene.name, "maze");
  assert.equal(game.state, STATE.PLAYING);

  game.scene.level.remaining = 0;
  const exit = game.scene.level.exit.rect;
  game.scene.player.x = exit.x + 1;
  game.scene.player.y = exit.y + 1;
  game.scene.update(1 / 60);

  assert.equal(game.state, STATE.TRANSITION);
  assert.equal(game.scene.name, "transition");
  game.update(2);

  assert.equal(game.scene.name, "shooter");
  assert.equal(game.state, STATE.PLAYING);
  assert.equal(game.lives, 3);

  const scoreBeforeShooter = game.score;
  for (const invader of game.scene.invaders) invader.alive = false;
  game.scene.update(1 / 60);

  assert.equal(game.state, STATE.WIN);
  assert.ok(game.score > scoreBeforeShooter);
  assert.equal(Number(store.get("retro-leap-best")), game.best);
});

test("best score is never lowered by a weaker run", () => {
  const game = new Game({}, makeInput(), makeAudio());
  game.best = 99999;
  game.score = 100;

  game.winRun();

  assert.equal(game.best, 99999);
  assert.equal(Number(store.get("retro-leap-best")), 99999);
});

test("a dead player cannot trigger the maze exit", () => {
  const game = new Game({}, makeInput(), makeAudio());

  game.startRun();
  game.reachFlag();
  game.update(2);

  const scene = game.scene;
  scene.level.remaining = 0;
  scene.player.dead = true;
  const exit = scene.level.exit.rect;
  scene.player.x = exit.x + 1;
  scene.player.y = exit.y + 1;
  scene.update(1 / 60);

  assert.equal(game.state, STATE.PLAYING);
});
