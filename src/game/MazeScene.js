import { TILE, VIEW } from "../core/constants.js";
import { clamp, padScore } from "../core/utils.js";
import { COLORS } from "../render/palette.js";
import { drawPanel, drawPlayer } from "../render/sprites.js";
import { Player } from "./Player.js";

const MAZE_ORIGIN = { x: 16, y: 40 };
const MAZE_COLS = 28;
const MAZE_ROWS = 14;

export class MazeScene {
  constructor(game) {
    this.game = game;
    this.name = "maze";
    this.reset();
  }

  reset() {
    this.player = new Player();
    this.player.resetMaze(
      MAZE_ORIGIN.x + TILE * 1.5,
      MAZE_ORIGIN.y + TILE * 1.5,
    );
  }

  update(dt) {
    const { input } = this.game;
    const speed = 110;
    const left = input.down("ArrowLeft", "KeyA");
    const right = input.down("ArrowRight", "KeyD");
    const up = input.down("ArrowUp", "KeyW");
    const down = input.down("ArrowDown", "KeyS");

    let vx = 0;
    let vy = 0;
    if (left && !right) { vx = -speed; this.player.facing = -1; }
    else if (right && !left) { vx = speed; this.player.facing = 1; }
    else if (up && !down) vy = -speed;
    else if (down && !up) vy = speed;

    const minX = MAZE_ORIGIN.x + TILE;
    const maxX = MAZE_ORIGIN.x + MAZE_COLS * TILE - TILE - this.player.w;
    const minY = MAZE_ORIGIN.y + TILE;
    const maxY = MAZE_ORIGIN.y + MAZE_ROWS * TILE - TILE - this.player.h;

    this.player.x = clamp(this.player.x + vx * dt, minX, maxX);
    this.player.y = clamp(this.player.y + vy * dt, minY, maxY);
    this.player.runTime += Math.abs(vx) + Math.abs(vy) > 0 ? dt * 10 : 0;
  }

  hurtPlayer() {
    if (this.player.dead) return;
    this.player.dead = true;
    this.game.killPlayer();
  }

  draw(ctx) {
    ctx.fillStyle = COLORS.mazeFloor;
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);

    const x = MAZE_ORIGIN.x;
    const y = MAZE_ORIGIN.y;
    const w = MAZE_COLS * TILE;
    const h = MAZE_ROWS * TILE;

    ctx.fillStyle = COLORS.mazeWall;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = COLORS.mazeFloor;
    ctx.fillRect(x + TILE, y + TILE, w - TILE * 2, h - TILE * 2);

    drawPlayer(ctx, this.player, { invulnerableVisible: this.game.state !== "playing" });
    this.drawHUD(ctx);
  }

  drawHUD(ctx) {
    drawPanel(ctx, { x: 8, y: 8, w: VIEW.W - 16, h: 24, fill: "rgba(18,13,31,0.75)" });
    ctx.fillStyle = COLORS.text;
    ctx.font = "8px 'Press Start 2P', monospace";
    ctx.textBaseline = "top";
    ctx.fillText(`MAZE  SCORE ${padScore(this.game.score)}`, 16, 16);
    ctx.fillText(`LIVES ${this.game.lives}`, 350, 16);
  }
}
