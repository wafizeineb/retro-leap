import { POWER_DURATION, TILE, VIEW } from "../core/constants.js";
import { padScore, worldToTile } from "../core/utils.js";
import { COLORS } from "../render/palette.js";
import {
  drawExit,
  drawGhost,
  drawMazeWall,
  drawPanel,
  drawPellet,
  drawPlayer,
  drawSuperCoin,
} from "../render/sprites.js";
import { canOccupy, createMazeLevel, MAZE_ORIGIN } from "../levels/maze.js";
import { Ghost, GHOST_STATE } from "./Ghost.js";
import { Player } from "./Player.js";

export class MazeScene {
  constructor(game) {
    this.game = game;
    this.name = "maze";
    this.reset();
  }

  reset() {
    this.level = createMazeLevel();
    const spawn = this.level.playerSpawn.rect;
    this.player = new Player();
    this.player.resetMaze(
      spawn.x + (spawn.w - this.player.w) / 2,
      spawn.y + (spawn.h - this.player.h) / 2,
    );
    this.powerTimer = 0;
    this.exitOpen = false;
    this.ghostCombo = 0;
    this.ghosts = this.level.ghostSpawns.map((spawn, index) => new Ghost(spawn, index));
  }

  update(dt) {
    this.powerTimer = Math.max(0, this.powerTimer - dt);
    this.movePlayer(dt);
    this.collectPickups();
    this.updateGhosts(dt);
    if (this.player.dead) return;

    this.exitOpen = this.level.remaining <= 0;
    if (this.exitOpen && this.overlapsExit()) {
      this.game.startTransition("shooter");
    }
  }

  updateGhosts(dt) {
    const { audio } = this.game;
    const playerCell = worldToTile(
      this.player.x + this.player.w / 2,
      this.player.y + this.player.h / 2,
      TILE,
      MAZE_ORIGIN.x,
      MAZE_ORIGIN.y,
    );

    for (const ghost of this.ghosts) {
      ghost.update(dt, this.level, playerCell);
      if (!this.overlaps(this.player.rect, ghost.rect)) continue;

      if (ghost.state === GHOST_STATE.FRIGHTENED) {
        ghost.eat();
        const points = 200 * Math.pow(2, Math.min(3, this.ghostCombo));
        this.ghostCombo += 1;
        this.game.addScore(points);
        this.game.showToast("GHOST DELETED. RIP.");
        audio.beep(300 + this.ghostCombo * 80, 0.09, "square", 0.03, 220);
      } else if (ghost.state === GHOST_STATE.NORMAL) {
        this.hurtPlayer();
        return;
      }
    }
  }

  movePlayer(dt) {
    const { input } = this.game;
    const speed = 110;
    const left = input.down("ArrowLeft", "KeyA");
    const right = input.down("ArrowRight", "KeyD");
    const up = input.down("ArrowUp", "KeyW");
    const down = input.down("ArrowDown", "KeyS");

    let vx = 0;
    let vy = 0;
    if (left && !right) {
      vx = -speed;
      this.player.facing = -1;
    } else if (right && !left) {
      vx = speed;
      this.player.facing = 1;
    } else if (up && !down) {
      vy = -speed;
    } else if (down && !up) {
      vy = speed;
    }

    if (vx !== 0) this.snapToRow();
    if (vy !== 0) this.snapToColumn();

    const nextX = { ...this.player.rect, x: this.player.x + vx * dt };
    if (canOccupy(this.level, nextX)) this.player.x = nextX.x;

    const nextY = { ...this.player.rect, y: this.player.y + vy * dt };
    if (canOccupy(this.level, nextY)) this.player.y = nextY.y;

    if (vx !== 0 || vy !== 0) this.player.runTime += dt * 10;
  }

  snapToRow() {
    const centerY = this.player.y + this.player.h / 2;
    const rowCenter = MAZE_ORIGIN.y
      + Math.round((centerY - MAZE_ORIGIN.y) / TILE) * TILE
      + TILE / 2;
    if (Math.abs(centerY - rowCenter) < 3) {
      this.player.y = rowCenter - this.player.h / 2;
    }
  }

  snapToColumn() {
    const centerX = this.player.x + this.player.w / 2;
    const colCenter = MAZE_ORIGIN.x
      + Math.round((centerX - MAZE_ORIGIN.x) / TILE) * TILE
      + TILE / 2;
    if (Math.abs(centerX - colCenter) < 3) {
      this.player.x = colCenter - this.player.w / 2;
    }
  }

  collectPickups() {
    const { audio } = this.game;
    const pickups = [...this.level.pellets, ...this.level.supers];

    for (const pickup of pickups) {
      if (pickup.collected) continue;
      if (!this.overlaps(this.player.rect, pickup.rect)) continue;

      pickup.collected = true;
      this.level.remaining -= 1;

      if (pickup.type === "super") {
        this.powerTimer = POWER_DURATION;
        this.ghostCombo = 0;
        for (const ghost of this.ghosts) ghost.setFrightened(POWER_DURATION);
        this.game.addScore(100);
        audio.beep(660, 0.1, "square", 0.025, 220);
        audio.beep(330, 0.12, "triangle", 0.02, 110);
      } else {
        this.game.addScore(10);
        audio.beep(880, 0.035, "square", 0.012, 80);
      }
    }
  }

  overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  overlapsExit() {
    return this.overlaps(this.player.rect, this.level.exit.rect);
  }

  hurtPlayer() {
    if (this.player.dead) return;
    this.player.dead = true;
    this.game.showToast("GHOST GOT YOU. AGAIN.", 1.6);
    this.game.killPlayer();
  }

  draw(ctx) {
    ctx.fillStyle = COLORS.mazeFloor;
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);

    for (const wall of this.level.walls) drawMazeWall(ctx, wall);
    for (const pellet of this.level.pellets) drawPellet(ctx, pellet);
    for (const superCoin of this.level.supers) drawSuperCoin(ctx, superCoin, this.game.time);
    drawExit(ctx, this.level.exit, this.exitOpen);
    for (const ghost of this.ghosts) drawGhost(ctx, ghost, this.game.time);
    drawPlayer(ctx, this.player, { invulnerableVisible: this.game.state !== "playing" });

    this.drawHUD(ctx);
  }

  drawHUD(ctx) {
    drawPanel(ctx, { x: 8, y: 8, w: VIEW.W - 16, h: 24, fill: "rgba(18,13,31,0.75)" });
    ctx.fillStyle = COLORS.text;
    ctx.font = "8px 'Press Start 2P', monospace";
    ctx.textBaseline = "top";

    const eaten = this.level.totalPellets - this.level.remaining;
    ctx.fillText(`PELLETS ${eaten}/${this.level.totalPellets}`, 16, 16);
    ctx.fillText(`SCORE ${padScore(this.game.score)}`, 170, 16);
    ctx.fillText(`LIVES ${this.game.lives}`, 350, 16);

    if (this.powerTimer > 0) {
      ctx.fillStyle = COLORS.superCoin;
      ctx.fillText(`POWER ${this.powerTimer.toFixed(1)}`, 16, 38);
      ctx.fillStyle = "rgba(255,255,255,0.15)";
      ctx.fillRect(110, 38, 120, 5);
      ctx.fillStyle = COLORS.superCoin;
      ctx.fillRect(110, 38, Math.round(120 * (this.powerTimer / POWER_DURATION)), 5);
    }
  }
}
