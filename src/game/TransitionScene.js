import { VIEW } from "../core/constants.js";
import { COLORS } from "../render/palette.js";
import { drawPanel } from "../render/sprites.js";

export class TransitionScene {
  constructor(game) {
    this.game = game;
    this.name = "transition";
    this.duration = 1.7;
    this.reset();
  }

  reset(target = "maze") {
    this.timer = this.duration;
    this.target = target;
  }

  update(dt) {
    this.timer -= dt;
    if (this.timer > 0) return;

    if (this.target === "shooter") this.game.startShooter();
    else this.game.startMaze();
  }

  draw(ctx) {
    const progress = 1 - Math.max(0, this.timer) / this.duration;

    const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.H);
    gradient.addColorStop(0, "#160b2b");
    gradient.addColorStop(1, "#2d1659");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);

    const width = Math.round(40 + progress * 300);
    const height = Math.round(24 + progress * 150);
    const x = Math.round((VIEW.W - width) / 2);
    const y = Math.round((VIEW.H - height) / 2);
    ctx.fillStyle = "#0b0618";
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = COLORS.superCoin;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, width - 2, height - 2);

    for (let i = 0; i < 5; i += 1) {
      const size = Math.max(2, 10 - Math.floor(progress * 8));
      ctx.fillStyle = i % 2 === 0 ? COLORS.accent : COLORS.superCoin;
      ctx.fillRect(VIEW.W / 2 - 30 + i * 12, VIEW.H / 2 + 30, size, size);
    }

    const panelW = 300;
    const panelH = 56;
    drawPanel(ctx, {
      x: (VIEW.W - panelW) / 2,
      y: VIEW.H - 82,
      w: panelW,
      h: panelH,
    });
    ctx.fillStyle = COLORS.accent;
    ctx.font = "12px 'Press Start 2P', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const isShooter = this.target === "shooter";
    ctx.fillText(isShooter ? "INVADERS INCOMING" : "ENTER THE MAZE", VIEW.W / 2, VIEW.H - 65);
    ctx.fillStyle = COLORS.text;
    ctx.font = "8px 'Press Start 2P', monospace";
    ctx.fillText(
      isShooter
        ? "Pellets became bullets. Grab a ship and press Space."
        : "Coins became pellets. Slimes became ghosts. Sorry.",
      VIEW.W / 2,
      VIEW.H - 45,
    );
    ctx.textAlign = "left";
  }
}
