import test from "node:test";
import assert from "node:assert/strict";

import { STATE, VIEW } from "../src/core/constants.js";

globalThis.localStorage = {
  getItem: () => "0",
  setItem: () => {},
};

const { Game } = await import("../src/game/Game.js");

function makeInput({ down = [], pressed = [] } = {}) {
  return {
    pressed: (...codes) => codes.some((code) => pressed.includes(code)),
    down: (...codes) => codes.some((code) => down.includes(code)),
    endFrame: () => {},
  };
}

function makeAudio() {
  return { enabled: true, beep: () => {}, seq: () => {}, toggle: () => true, ensure: () => {} };
}

function makeShooter(input = makeInput()) {
  const game = new Game({}, input, makeAudio());
  game.startRun();
  game.startShooter();
  return game;
}

test("shooter starts with a full invader wave and HUD-ready state", () => {
  const game = makeShooter();

  assert.equal(game.scene.name, "shooter");
  assert.equal(game.state, STATE.PLAYING);
  assert.equal(game.scene.remaining, 24);
  assert.equal(game.scene.wave, 1);
  assert.deepEqual(game.scene.bullets, []);
});

test("ship movement stays inside the viewport", () => {
  const leftGame = makeShooter(makeInput({ down: ["ArrowLeft"] }));
  leftGame.scene.moveShip(2);
  assert.equal(leftGame.scene.ship.x, 4);

  const rightGame = makeShooter(makeInput({ down: ["KeyD"] }));
  rightGame.scene.moveShip(2);
  assert.equal(rightGame.scene.ship.x, VIEW.W - rightGame.scene.ship.w - 4);
});

test("Space fires a bullet", () => {
  const game = makeShooter(makeInput({ pressed: ["Space"] }));

  game.scene.shoot(1 / 60);

  assert.equal(game.scene.bullets.length, 1);
  assert.equal(game.scene.shotsFired, 1);
  game.scene.shoot(1 / 60);
  assert.equal(game.scene.bullets.length, 1);
});

test("a bullet kills an invader and awards its row score", () => {
  const game = makeShooter();
  const invader = game.scene.invaders.find((item) => item.row === 1);
  const scoreBefore = game.score;

  game.scene.bullets = [{ x: invader.x + 2, y: invader.y + 2, w: 2, h: 6 }];
  game.scene.updateBullets(1 / 60);

  assert.equal(invader.alive, false);
  assert.equal(game.scene.invadersKilled, 1);
  assert.equal(game.score - scoreBefore, 20);
  assert.equal(game.scene.bullets.length, 0);
});

test("enemy bullets and landed invaders cost a life, and retry resets the wave", () => {
  const bulletGame = makeShooter();
  bulletGame.scene.enemyBullets = [
    { x: bulletGame.scene.ship.x + 2, y: bulletGame.scene.ship.y + 2, w: 2, h: 6 },
  ];
  bulletGame.scene.updateEnemyBullets(1 / 60);

  assert.equal(bulletGame.state, STATE.DEAD);
  assert.equal(bulletGame.lives, 2);

  bulletGame.retryAfterDeath();
  assert.equal(bulletGame.state, STATE.PLAYING);
  assert.equal(bulletGame.scene.remaining, 24);

  const invasionGame = makeShooter();
  invasionGame.scene.invaders[0].y = invasionGame.scene.ship.y;
  invasionGame.scene.checkInvasion();
  assert.equal(invasionGame.state, STATE.DEAD);
});

test("clearing every invader wins the run", () => {
  const game = makeShooter();
  const scoreBefore = game.score;

  for (const invader of game.scene.invaders) invader.alive = false;
  game.scene.update(1 / 60);

  assert.equal(game.state, STATE.WIN);
  assert.ok(game.score - scoreBefore >= 200);
});
