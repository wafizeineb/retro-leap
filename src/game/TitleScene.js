import { VIEW } from "../core/constants.js";
import { drawRetroBackground } from "../render/sprites.js";

export class TitleScene {
  constructor(game) {
    this.game = game;
    this.name = "title";
    this.stars = Array.from({ length: 60 }, () => ({
      x: Math.random() * VIEW.W,
      y: Math.random() * (VIEW.H * 0.6),
      s: 1,
      p: Math.random(),
    }));
  }

  reset() {}

  update() {}

  draw(ctx) {
    drawRetroBackground(ctx, { time: this.game.time, camX: 0, stars: this.stars });
  }
}
