import { AudioEngine } from "./core/audio.js";
import { FIXED_DT } from "./core/constants.js";
import { Input } from "./core/input.js";
import { Game } from "./game/Game.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const audio = new AudioEngine();
const input = new Input(() => audio.ensure());
const game = new Game(ctx, input, audio);

let lastTime = performance.now();
let accumulator = 0;

function frame(now) {
  const delta = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  accumulator += delta;

  while (accumulator >= FIXED_DT) {
    game.update(FIXED_DT);
    input.endFrame();
    accumulator -= FIXED_DT;
  }

  game.draw(ctx);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
