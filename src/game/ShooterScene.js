import { VIEW } from "../core/constants.js";
import { padScore } from "../core/utils.js";
import { COLORS } from "../render/palette.js";
import { drawPanel } from "../render/sprites.js";

const SHIP = Object.freeze({ w: 24, h: 12, speed: 200, y: VIEW.H - 36 });
const INVADER = Object.freeze({ w: 14, h: 10, cols: 8, rows: 3, gapX: 8, gapY: 9, startX: 44, startY: 46 });
const BULLET = Object.freeze({ w: 2, h: 6, speed: 320 });
const ENEMY_BULLET = Object.freeze({ w: 2, h: 6, speed: 150 });
const SHOOT_COOLDOWN = 0.2;
const ENEMY_FIRE_INTERVAL = 1.2;
const FORMATION_STEP = 8;
const FORMATION_INTERVAL = 0.5;
const INVADER_SCORES = [30, 20, 10];
const INVADER_LINES = ["INVADER DELETED. NO REFUNDS.", "ALIEN INCIDENT LOGGED.", "SPACE IS NOT SAFE."];

function createWave() {
  const invaders = [];
  for (let row = 0; row < INVADER.rows; row += 1) {
    for (let col = 0; col < INVADER.cols; col += 1) {
      invaders.push({
        x: INVADER.startX + col * (INVADER.w + INVADER.gapX),
        y: INVADER.startY + row * (INVADER.h + INVADER.gapY),
        w: INVADER.w,
        h: INVADER.h,
        row,
        alive: true,
      });
    }
  }
  return invaders;
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class ShooterScene {
  constructor(game) {
    this.game = game;
    this.name = "shooter";
    this.reset();
  }

  reset() {
    this.ship = { x: (VIEW.W - SHIP.w) / 2, y: SHIP.y, w: SHIP.w, h: SHIP.h, dead: false };
    this.bullets = [];
    this.enemyBullets = [];
    this.invaders = createWave();
    this.direction = 1;
    this.formationTimer = 0;
    this.shootCooldown = 0;
    this.enemyFireTimer = ENEMY_FIRE_INTERVAL;
    this.wave = 1;
    this.shotsFired = 0;
    this.invadersKilled = 0;
    this.stars = Array.from({ length: 45 }, () => ({
      x: Math.random() * VIEW.W,
      y: Math.random() * VIEW.H,
      s: Math.random() < 0.25 ? 2 : 1,
    }));
  }

  get remaining() {
    return this.invaders.filter((invader) => invader.alive).length;
  }

  update(dt) {
    if (this.ship.dead) return;

    this.moveShip(dt);
    this.shoot(dt);
    this.updateFormation(dt);
    this.updateBullets(dt);
    this.updateEnemyFire(dt);
    this.updateEnemyBullets(dt);
    this.checkInvasion();

    if (this.remaining === 0) this.clearWave();
  }

  moveShip(dt) {
    const { input } = this.game;
    let vx = 0;
    if (input.down("ArrowLeft", "KeyA")) vx = -SHIP.speed;
    if (input.down("ArrowRight", "KeyD")) vx = SHIP.speed;
    this.ship.x = Math.max(4, Math.min(VIEW.W - this.ship.w - 4, this.ship.x + vx * dt));
  }

  shoot(dt) {
    this.shootCooldown = Math.max(0, this.shootCooldown - dt);
    if (this.shootCooldown > 0 || !this.game.input.pressed("Space")) return;

    this.bullets.push({
      x: this.ship.x + this.ship.w / 2 - BULLET.w / 2,
      y: this.ship.y,
      w: BULLET.w,
      h: BULLET.h,
    });
    this.shootCooldown = SHOOT_COOLDOWN;
    this.shotsFired += 1;
    this.game.audio.beep(880, 0.04, "square", 0.02, 160);
  }

  updateFormation(dt) {
    this.formationTimer += dt;
    if (this.formationTimer < FORMATION_INTERVAL) return;
    this.formationTimer -= FORMATION_INTERVAL;

    const alive = this.invaders.filter((invader) => invader.alive);
    if (!alive.length) return;

    const minX = Math.min(...alive.map((invader) => invader.x));
    const maxX = Math.max(...alive.map((invader) => invader.x + invader.w));
    const nextStep = FORMATION_STEP * this.direction;
    if (minX + nextStep < 4 || maxX + nextStep > VIEW.W - 4) {
      this.direction *= -1;
      for (const invader of alive) invader.y += 8;
    } else {
      for (const invader of alive) invader.x += nextStep;
    }
  }

  updateBullets(dt) {
    const survivors = [];
    for (const bullet of this.bullets) {
      bullet.y -= BULLET.speed * dt;
      if (bullet.y + bullet.h < 0) continue;

      const target = this.invaders.find(
        (invader) => invader.alive && overlaps(bullet, invader),
      );
      if (target) {
        target.alive = false;
        this.invadersKilled += 1;
        this.game.addScore(INVADER_SCORES[target.row] ?? 10);
        this.game.showToast(INVADER_LINES[this.invadersKilled % INVADER_LINES.length], 0.9);
        this.game.audio.beep(520, 0.05, "square", 0.025, 220);
        continue;
      }
      survivors.push(bullet);
    }
    this.bullets = survivors;
  }

  updateEnemyFire(dt) {
    this.enemyFireTimer -= dt;
    if (this.enemyFireTimer > 0) return;
    this.enemyFireTimer = ENEMY_FIRE_INTERVAL;

    const alive = this.invaders.filter((invader) => invader.alive);
    if (!alive.length) return;
    const shooter = alive[Math.floor(Math.random() * alive.length)];
    this.enemyBullets.push({
      x: shooter.x + shooter.w / 2 - ENEMY_BULLET.w / 2,
      y: shooter.y + shooter.h,
      w: ENEMY_BULLET.w,
      h: ENEMY_BULLET.h,
    });
  }

  updateEnemyBullets(dt) {
    const survivors = [];
    for (const bullet of this.enemyBullets) {
      bullet.y += ENEMY_BULLET.speed * dt;
      if (bullet.y > VIEW.H) continue;
      if (overlaps(bullet, this.ship)) {
        this.hurtPlayer();
        return;
      }
      survivors.push(bullet);
    }
    this.enemyBullets = survivors;
  }

  checkInvasion() {
    const landed = this.invaders.some(
      (invader) => invader.alive && invader.y + invader.h >= this.ship.y,
    );
    if (landed) this.hurtPlayer();
  }

  hurtPlayer() {
    if (this.ship.dead) return;
    this.ship.dead = true;
    this.game.showToast("THE INVADERS GOT YOU. CLASSIC.", 1.6);
    this.game.killPlayer();
  }

  clearWave() {
    this.game.addScore(200);
    this.game.showToast("WAVE CLEAR. THE ALIENS ARE FINE.", 1.6);
    this.game.audio.seq([
      { f: 523, d: 0.08 },
      { f: 659, d: 0.08 },
      { f: 784, d: 0.08 },
    ]);
    this.game.winRun();
  }

  draw(ctx) {
    ctx.fillStyle = "#0a0618";
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);

    for (const star of this.stars) {
      ctx.fillStyle = star.s === 2 ? COLORS.superCoin : "rgba(246,236,255,0.55)";
      ctx.fillRect(Math.round(star.x), Math.round(star.y), star.s, star.s);
    }

    for (const invader of this.invaders) {
      if (invader.alive) this.drawInvader(ctx, invader);
    }
    this.drawShip(ctx);

    ctx.fillStyle = COLORS.coin;
    for (const bullet of this.bullets) ctx.fillRect(bullet.x, bullet.y, bullet.w, bullet.h);
    ctx.fillStyle = COLORS.danger;
    for (const bullet of this.enemyBullets) ctx.fillRect(bullet.x, bullet.y, bullet.w, bullet.h);

    this.drawHUD(ctx);
  }

  drawInvader(ctx, invader) {
    const color = invader.row === 0 ? COLORS.enemy : invader.row === 1 ? COLORS.superCoin : COLORS.grassLight;
    const { x, y } = invader;
    ctx.fillStyle = color;
    ctx.fillRect(x + 3, y, 8, 3);
    ctx.fillRect(x, y + 3, 14, 4);
    ctx.fillRect(x + 2, y + 7, 3, 3);
    ctx.fillRect(x + 9, y + 7, 3, 3);
    ctx.fillStyle = COLORS.ui;
    ctx.fillRect(x + 4, y + 4, 2, 2);
    ctx.fillRect(x + 8, y + 4, 2, 2);
  }

  drawShip(ctx) {
    if (this.ship.dead) return;
    const { x, y } = this.ship;
    ctx.fillStyle = COLORS.player;
    ctx.fillRect(x + 9, y, 6, 3);
    ctx.fillRect(x + 4, y + 3, 16, 4);
    ctx.fillRect(x, y + 7, 24, 5);
    ctx.fillStyle = COLORS.playerDark;
    ctx.fillRect(x + 2, y + 10, 5, 2);
    ctx.fillRect(x + 17, y + 10, 5, 2);
  }

  drawHUD(ctx) {
    drawPanel(ctx, { x: 8, y: 8, w: VIEW.W - 16, h: 24, fill: "rgba(18,13,31,0.75)" });
    ctx.fillStyle = COLORS.text;
    ctx.font = "8px 'Press Start 2P', monospace";
    ctx.textBaseline = "top";
    ctx.fillText(`SCORE ${padScore(this.game.score)}`, 16, 16);
    ctx.fillText(`LIVES ${this.game.lives}`, 170, 16);
    ctx.fillText(`INVADERS ${this.remaining}`, 260, 16);
    ctx.fillText(`WAVE ${this.wave}`, 400, 16);
  }
}
