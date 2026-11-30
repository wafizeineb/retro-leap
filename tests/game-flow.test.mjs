import test from "node:test";
import assert from "node:assert/strict";

import { STATE } from "../src/core/constants.js";

globalThis.localStorage = {
  getItem: () => "0",
  setItem: () => {},
};

const { Game } = await import("../src/game/Game.js");

function makeInput() {
  return {
    pressed: () => false,
    down: () => false,
    endFrame: () => {},
  };
}

function makeAudio() {
  return {
    enabled: true,
    beep: () => {},
    seq: () => {},
    toggle: () => true,
    ensure: () => {},
  };
}

test("flag triggers transition then starts the maze", () => {
  const game = new Game({}, makeInput(), makeAudio());

  game.startRun();
  assert.equal(game.state, STATE.PLAYING);
  assert.equal(game.scene.name, "platformer");

  game.reachFlag();
  assert.equal(game.state, STATE.TRANSITION);
  assert.equal(game.scene.name, "transition");

  game.update(2);
  assert.equal(game.state, STATE.PLAYING);
  assert.equal(game.scene.name, "maze");
});

test("scores and lives carry into the maze", () => {
  const game = new Game({}, makeInput(), makeAudio());

  game.startRun();
  game.addScore(250);
  game.lives = 2;
  game.reachFlag();
  game.update(2);

  assert.equal(game.score, 250);
  assert.equal(game.lives, 2);
});
