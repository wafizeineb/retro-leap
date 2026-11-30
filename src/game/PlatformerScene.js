import { GRAVITY, MAX_FALL, TILE, VIEW } from "../core/constants.js";
import { clamp, padScore, rectsOverlap } from "../core/utils.js";
import { COLORS } from "../render/palette.js";
import {
  drawCoin,
  drawDecoration,
  drawFlag,
  drawPlatform,
  drawPlayer,
  drawRetroBackground,
  drawSlime,
  drawSpike,
} from "../render/sprites.js";
import { makePlatformerLevel } from "../levels/platformer.js";
import { Player } from "./Player.js";

const COIN_JOKES = ["+50 · COIN. TAXABLE.", "COIN! YOUR ACCOUNTANT NOTICED."];
const STOMP_JOKES = ["SLIME FLATTENED. SORRY.", "+100 · SLIME UNION NOTIFIED."];

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.shakeTime = 0;
    this.shakeMag = 0;
  }

  shake(mag, time) {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTime = Math.max(this.shakeTime, time);
  }

  update(target, dt, worldWidth) {
    const targetX = clamp(target.x + target.w / 2 - VIEW.W / 2, 0, worldWidth - VIEW.W);
    this.x += (targetX - this.x) * Math.min(1, dt * 6);
    this.y = 0;
    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      if (this.shakeTime <= 0) this.shakeMag = 0;
    }
  }

  offset() {
    const shakeX = this.shakeTime > 0 ? (Math.random() * 2 - 1) * this.shakeMag : 0;
    const shakeY = this.shakeTime > 0 ? (Math.random() * 2 - 1) * this.shakeMag : 0;
    return { x: Math.round(this.x + shakeX), y: Math.round(this.y + shakeY) };
  }
}

export class PlatformerScene {
  constructor(game) {
    this.game = game;
    this.name = "platformer";
    this.worldWidth = 240 * TILE;
    this.reset();
  }

  reset() {
    this.level = makePlatformerLevel();
    this.player = new Player();
    this.camera = new Camera();
    this.stars = Array.from({ length: 70 }, () => ({
      x: Math.random() * VIEW.W,
      y: Math.random() * (VIEW.H * 0.55),
      s: Math.random() < 0.8 ? 1 : 2,
      p: Math.random(),
    }));
    this.game.totalCoins = this.level.coins.length;
  }

  update(dt) {
    const { input, audio } = this.game;
    const player = this.player;

    player.invuln = Math.max(0, player.invuln - dt);

    const left = input.down("ArrowLeft", "KeyA");
    const right = input.down("ArrowRight", "KeyD");
    const jumpPressed = input.pressed("ArrowUp", "KeyW", "Space");
    const jumpHeld = input.down("ArrowUp", "KeyW", "Space");

    const accel = 900;
    const maxSpeed = 170;
    const friction = 1200;

    if (left && !right) {
      player.vx -= accel * dt;
      player.facing = -1;
    } else if (right && !left) {
      player.vx += accel * dt;
      player.facing = 1;
    } else {
      if (player.vx > 0) player.vx = Math.max(0, player.vx - friction * dt);
      if (player.vx < 0) player.vx = Math.min(0, player.vx + friction * dt);
    }

    player.vx = clamp(player.vx, -maxSpeed, maxSpeed);
    if (Math.abs(player.vx) > 10 && player.onGround) {
      player.runTime += dt * 10;
    } else {
      player.runTime *= 0.8;
    }

    if (jumpPressed) player.jumpBuffer = 0.12;
    else player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);

    if (player.onGround) player.coyote = 0.1;
    else player.coyote = Math.max(0, player.coyote - dt);

    if (player.jumpBuffer > 0 && player.coyote > 0) {
      player.vy = -430;
      player.onGround = false;
      player.jumpBuffer = 0;
      player.coyote = 0;
      audio.beep(520, 0.08, "square", 0.025, 120);
    }

    if (!jumpHeld && player.vy < -120) player.vy += 1600 * dt;
    player.vy = Math.min(MAX_FALL, player.vy + GRAVITY * dt);

    player.x += player.vx * dt;
    this.resolvePlatforms("x");
    player.y += player.vy * dt;
    player.onGround = false;
    this.resolvePlatforms("y");

    if (player.x < 0) {
      player.x = 0;
      player.vx = 0;
    }
    if (player.x + player.w > this.worldWidth) {
      player.x = this.worldWidth - player.w;
      player.vx = 0;
    }
    if (player.y > VIEW.H + 40) {
      this.hurtPlayer();
      return;
    }

    this.collectCoins(dt);
    this.checkSpikes();
    this.updateEnemies(dt);

    const flag = this.level.flag;
    if (rectsOverlap(player.rect, { x: flag.x, y: flag.y, w: 20, h: flag.h })) {
      this.game.reachFlag();
      return;
    }

    this.camera.update(player, dt, this.worldWidth);
  }

  resolvePlatforms(axis) {
    const player = this.player;
    for (const platform of this.level.platforms) {
      if (!rectsOverlap(player, platform)) continue;
      if (axis === "x") {
        if (player.vx > 0) player.x = platform.x - player.w;
        else if (player.vx < 0) player.x = platform.x + platform.w;
        player.vx = 0;
      } else if (player.vy > 0) {
        player.y = platform.y - player.h;
        player.vy = 0;
        player.onGround = true;
      } else if (player.vy < 0) {
        player.y = platform.y + platform.h;
        player.vy = 0;
      }
    }
  }

  collectCoins(dt) {
    const player = this.player;
    for (const coin of this.level.coins) {
      if (coin.collected) continue;
      coin.t += dt * 5;
      coin.y = coin.baseY + Math.sin(coin.t) * 2;
      if (rectsOverlap(player.rect, coin)) {
        coin.collected = true;
        this.game.collectCoin();
        this.game.showToast(pick(COIN_JOKES), 1);
        this.game.audio.beep(880, 0.05, "square", 0.02, 220);
      }
    }
  }

  checkSpikes() {
    const player = this.player;
    for (const spike of this.level.spikes) {
      const hitbox = { x: spike.x + 2, y: spike.y + 4, w: spike.w - 4, h: spike.h - 4 };
      if (rectsOverlap(player.rect, hitbox)) {
        this.hurtPlayer();
        return;
      }
    }
  }

  updateEnemies(dt) {
    const player = this.player;
    for (const enemy of this.level.enemies) {
      if (!enemy.alive) {
        enemy.squash = Math.max(0, enemy.squash - dt);
        continue;
      }

      enemy.x += enemy.vx * dt;
      if (enemy.x < enemy.minX) {
        enemy.x = enemy.minX;
        enemy.vx = Math.abs(enemy.vx);
      }
      if (enemy.x + enemy.w > enemy.maxX) {
        enemy.x = enemy.maxX - enemy.w;
        enemy.vx = -Math.abs(enemy.vx);
      }

      if (!rectsOverlap(player.rect, enemy)) continue;

      const previousBottom = player.y + player.h - player.vy * dt;
      if (player.vy > 0 && previousBottom <= enemy.y + 4) {
        enemy.alive = false;
        enemy.squash = 0.25;
        player.vy = -280;
        this.game.addScore(100);
        this.game.showToast(pick(STOMP_JOKES));
        this.game.audio.beep(220, 0.06, "square", 0.03, 180);
      } else {
        this.hurtPlayer();
        return;
      }
    }
  }

  hurtPlayer() {
    if (this.player.dead) return;
    this.player.dead = true;
    this.player.vx = 0;
    this.player.vy = -380;
    this.camera.shake(4, 0.25);
    this.game.showToast("OUCH. SLIMES CHARGE RENT.", 1.6);
    this.game.killPlayer();
  }

  draw(ctx) {
    const camera = this.camera.offset();
    drawRetroBackground(ctx, { time: this.game.time, camX: camera.x, stars: this.stars });

    ctx.save();
    ctx.translate(-camera.x, -camera.y);

    for (const decoration of this.level.decorations) drawDecoration(ctx, decoration);
    for (const platform of this.level.platforms) drawPlatform(ctx, platform);
    for (const spike of this.level.spikes) drawSpike(ctx, spike);
    for (const coin of this.level.coins) drawCoin(ctx, coin);
    drawFlag(ctx, this.level.flag);
    for (const enemy of this.level.enemies) drawSlime(ctx, enemy);
    drawPlayer(ctx, this.player, { invulnerableVisible: this.game.state !== "playing" });

    ctx.restore();
    this.drawHUD(ctx);
  }

  drawHUD(ctx) {
    ctx.fillStyle = "rgba(18,13,31,0.45)";
    ctx.fillRect(8, 8, VIEW.W - 16, 24);
    ctx.strokeStyle = "rgba(240,215,255,0.8)";
    ctx.strokeRect(8.5, 8.5, VIEW.W - 17, 23);

    ctx.fillStyle = COLORS.text;
    ctx.font = "8px 'Press Start 2P', monospace";
    ctx.textBaseline = "top";
    ctx.fillText(`SCORE ${padScore(this.game.score)}`, 16, 16);
    ctx.fillText(`COINS ${this.game.coinsCollected}/${this.game.totalCoins}`, 170, 16);
    ctx.fillText(`LIVES ${this.game.lives}`, 330, 16);
    ctx.fillStyle = this.game.time > 260 ? COLORS.danger : COLORS.accent;
    ctx.fillText(`TIME ${padScore(this.game.time, 3)}`, 410, 16);
  }
}
