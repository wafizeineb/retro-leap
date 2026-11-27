(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const W = canvas.width;
  const H = canvas.height;
  const TILE = 16;
  const GRAVITY = 1400;
  const MAX_FALL = 760;
  const WORLD = {
    width: 240 * TILE,
    height: H,
  };

  const COLORS = {
    skyTop: "#2b1658",
    skyMid: "#5b2d86",
    skyBottom: "#ff9466",
    mountainFar: "#35205e",
    mountainNear: "#4d2f78",
    hills: "#2f6d5a",
    ground: "#6b4226",
    groundDark: "#3f2414",
    grass: "#59c36a",
    grassLight: "#b6ff7a",
    brick: "#8a4b2d",
    brickDark: "#5e311f",
    spike: "#d9d4ea",
    coin: "#ffd166",
    coinDark: "#d98b2b",
    player: "#7cf4c2",
    playerDark: "#2e946f",
    playerSkin: "#ffd7b0",
    enemy: "#ff6b8b",
    enemyDark: "#8f2440",
    flag: "#f6ecff",
    flagPole: "#d8d0e8",
    text: "#f6ecff",
    shadow: "rgba(0,0,0,0.35)",
    ui: "#1b1230",
    uiBorder: "#f0d7ff",
    accent: "#ffd166",
  };

  const keys = new Set();
  const justPressed = new Set();

  const audio = {
    ctx: null,
    enabled: true,
    ensure() {
      if (!this.ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) this.ctx = new Ctx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    },
    beep(freq = 440, duration = 0.08, type = "square", volume = 0.03, slide = 0) {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    },
    seq(notes) {
      let t = 0;
      for (const n of notes) {
        setTimeout(() => this.beep(n.f, n.d, n.t || "square", n.v ?? 0.03, n.s || 0), t * 1000);
        t += n.d * 0.85;
      }
    },
  };

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  class Input {
    constructor() {
      window.addEventListener("keydown", (e) => {
        const code = e.code;
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) e.preventDefault();
        if (!keys.has(code)) justPressed.add(code);
        keys.add(code);
        audio.ensure();
      }, { passive: false });
      window.addEventListener("keyup", (e) => keys.delete(e.code));
      window.addEventListener("blur", () => { keys.clear(); justPressed.clear(); });
    }
    down(...codes) { return codes.some((c) => keys.has(c)); }
    pressed(...codes) { return codes.some((c) => justPressed.has(c)); }
    endFrame() { justPressed.clear(); }
  }

  const input = new Input();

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
    update(target, dt) {
      const targetX = clamp(target.x + target.w / 2 - W / 2, 0, WORLD.width - W);
      this.x += (targetX - this.x) * Math.min(1, dt * 6);
      this.y = 0;
      if (this.shakeTime > 0) {
        this.shakeTime -= dt;
        if (this.shakeTime <= 0) this.shakeMag = 0;
      }
    }
    ox() { return Math.round(this.x + (this.shakeTime > 0 ? (Math.random() * 2 - 1) * this.shakeMag : 0)); }
    oy() { return Math.round(this.y + (this.shakeTime > 0 ? (Math.random() * 2 - 1) * this.shakeMag : 0)); }
  }

  function makeLevel() {
    const platforms = [];
    const coins = [];
    const enemies = [];
    const spikes = [];
    const decorations = [];

    const addGround = (x, y, w, h = 2) => platforms.push({ x: x * TILE, y: y * TILE, w: w * TILE, h: h * TILE, type: "ground" });
    const addBrick = (x, y, w = 1, h = 1) => platforms.push({ x: x * TILE, y: y * TILE, w: w * TILE, h: h * TILE, type: "brick" });
    const addCoin = (x, y) => coins.push({ x: x * TILE + 4, y: y * TILE + 4, w: 8, h: 8, baseY: y * TILE + 4, t: Math.random() * Math.PI * 2, collected: false });
    const addEnemy = (x, y, minX, maxX) => enemies.push({ x: x * TILE, y: y * TILE - 14, w: 14, h: 14, vx: 45, minX: minX * TILE, maxX: maxX * TILE, alive: true, squash: 0 });
    const addSpikes = (x, y, w) => spikes.push({ x: x * TILE, y: y * TILE, w: w * TILE, h: TILE });
    const addTree = (x, y) => decorations.push({ type: "tree", x: x * TILE, y: y * TILE });
    const addBush = (x, y) => decorations.push({ type: "bush", x: x * TILE, y: y * TILE });

    // Ground segments with gaps
    addGround(0, 14, 28);
    addGround(32, 14, 18);
    addGround(54, 14, 16);
    addGround(74, 14, 20);
    addGround(98, 14, 24);
    addGround(126, 14, 18);
    addGround(148, 14, 22);
    addGround(174, 14, 16);
    addGround(194, 14, 46);

    // Lower pits/floors for visual depth
    addGround(28, 16, 4, 1);
    addGround(50, 16, 4, 1);
    addGround(70, 16, 4, 1);
    addGround(122, 16, 4, 1);
    addGround(170, 16, 4, 1);

    // Platforms
    addBrick(10, 10, 3, 1);
    addBrick(18, 8, 3, 1);
    addBrick(36, 10, 4, 1);
    addBrick(43, 7, 3, 1);
    addBrick(58, 10, 3, 1);
    addBrick(64, 7, 4, 1);
    addBrick(82, 10, 3, 1);
    addBrick(88, 7, 3, 1);
    addBrick(104, 9, 5, 1);
    addBrick(114, 6, 3, 1);
    addBrick(132, 10, 4, 1);
    addBrick(140, 7, 3, 1);
    addBrick(154, 10, 3, 1);
    addBrick(160, 7, 4, 1);
    addBrick(180, 10, 4, 1);
    addBrick(188, 7, 3, 1);
    addBrick(200, 10, 5, 1);

    // Coins
    [11,12,19,20,37,38,39,44,59,60,65,66,67,83,84,89,90,105,106,107,108,115,133,134,135,141,155,161,162,163,181,182,183,189,201,202,203,204].forEach((x, i) => {
      const y = [9,9,7,7,9,9,9,6,9,9,6,6,6,9,9,6,6,8,8,8,8,5,9,9,9,6,9,6,6,6,9,9,9,6,9,9,9,9][i];
      addCoin(x, y);
    });
    // arc coins
    [24,25,26,27].forEach((x, i) => addCoin(x, [11,10,10,11][i]));
    [70,71,72].forEach((x, i) => addCoin(x, [11,10,11][i]));
    [120,121].forEach((x, i) => addCoin(x, [11,11][i]));
    [168,169].forEach((x, i) => addCoin(x, [11,11][i]));

    // Enemies
    addEnemy(14, 14, 8, 26);
    addEnemy(40, 14, 33, 48);
    addEnemy(60, 14, 55, 68);
    addEnemy(86, 14, 75, 92);
    addEnemy(110, 14, 99, 120);
    addEnemy(136, 14, 127, 142);
    addEnemy(156, 14, 149, 168);
    addEnemy(184, 14, 175, 188);
    addEnemy(208, 14, 195, 220);

    // Spikes
    addSpikes(29, 13, 2);
    addSpikes(51, 13, 2);
    addSpikes(71, 13, 2);
    addSpikes(123, 13, 2);
    addSpikes(171, 13, 2);

    // Decorations
    addTree(4, 10); addBush(7, 13); addTree(22, 10); addBush(34, 13);
    addTree(56, 10); addBush(62, 13); addTree(79, 10); addBush(100, 13);
    addTree(130, 10); addBush(150, 13); addTree(176, 10); addBush(198, 13);
    addTree(214, 10);

    const flag = { x: 228 * TILE, y: 7 * TILE, w: 12, h: 7 * TILE, reached: false };

    return { platforms, coins, enemies, spikes, decorations, flag };
  }

  class Player {
    constructor() { this.reset(); }
    reset() {
      this.x = 32;
      this.y = 160;
      this.w = 12;
      this.h = 14;
      this.vx = 0;
      this.vy = 0;
      this.onGround = false;
      this.facing = 1;
      this.coyote = 0;
      this.jumpBuffer = 0;
      this.invuln = 0;
      this.dead = false;
      this.win = false;
      this.runTime = 0;
    }
    get rect() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }
  }

  class Game {
    constructor() {
      this.camera = new Camera();
      this.player = new Player();
      this.state = "title"; // title, playing, paused, dead, win
      this.score = 0;
      this.coinsCollected = 0;
      this.lives = 3;
      this.time = 0;
      this.messageTimer = 0;
      this.best = Number(localStorage.getItem("retro-leap-best") || "0");
      this.level = makeLevel();
      this.totalCoins = this.level.coins.length;
      this.winBonus = null;
      this.lastCheckpoint = this.snapshot();
      this.stars = Array.from({ length: 70 }, () => ({
        x: Math.random() * W,
        y: Math.random() * (H * 0.55),
        s: Math.random() < 0.8 ? 1 : 2,
        p: Math.random(),
      }));
    }

    reset(full = false) {
      this.level = makeLevel();
      this.totalCoins = this.level.coins.length;
      this.player.reset();
      this.camera = new Camera();
      this.score = full ? 0 : this.score;
      this.coinsCollected = full ? 0 : this.coinsCollected;
      this.lives = full ? 3 : this.lives;
      this.time = 0;
      this.state = "playing";
      this.messageTimer = 0;
      this.lastCheckpoint = this.snapshot();
    }

    start() {
      audio.ensure();
      this.reset(true);
      this.lastCheckpoint = this.snapshot();
      audio.seq([{ f: 523, d: 0.08 }, { f: 659, d: 0.08 }, { f: 784, d: 0.12 }]);
    }

    snapshot() {
      return {
        score: this.score,
        coinsCollected: this.coinsCollected,
        lives: this.lives,
      };
    }

    restoreSnapshot(snap) {
      this.level = makeLevel();
      this.totalCoins = this.level.coins.length;
      this.player.reset();
      this.camera = new Camera();
      this.score = snap.score;
      this.coinsCollected = snap.coinsCollected;
      this.lives = snap.lives;
      this.time = 0;
      this.messageTimer = 0;
      this.state = "playing";
    }

    killPlayer() {
      if (this.player.dead || this.player.win || this.player.invuln > 0) return;
      this.lives -= 1;
      if (this.lastCheckpoint) this.lastCheckpoint.lives = this.lives;
      this.player.dead = true;
      this.player.vx = 0;
      this.player.vy = -380;
      this.state = "dead";
      this.camera.shake(4, 0.25);
      audio.seq([{ f: 220, d: 0.1, t: "sawtooth" }, { f: 130, d: 0.18, t: "sawtooth" }]);
    }

    winLevel() {
      if (this.player.win) return;
      this.player.win = true;
      this.state = "win";
      const timeBonus = Math.max(0, Math.floor(300 - this.time * 10));
      const coinBonus = this.coinsCollected * 25;
      const lifeBonus = this.lives * 200;
      this.score += timeBonus + coinBonus + lifeBonus;
      this.best = Math.max(this.best, this.score);
      localStorage.setItem("retro-leap-best", String(this.best));
      audio.seq([{ f: 523, d: 0.09 }, { f: 659, d: 0.09 }, { f: 784, d: 0.09 }, { f: 1047, d: 0.2 }]);
      this.winBonus = { timeBonus, coinBonus, lifeBonus };
    }

    update(dt) {
      if (input.pressed("KeyM")) {
        audio.enabled = !audio.enabled;
        if (audio.enabled) audio.beep(660, 0.05);
      }

      if (this.state === "title") {
        if (input.pressed("Enter", "Space")) this.start();
        return;
      }
      if (this.state === "paused") {
        if (input.pressed("KeyP", "Escape", "Enter")) this.state = "playing";
        return;
      }
      if (this.state === "dead") {
        this.player.vy += GRAVITY * dt;
        this.player.y += this.player.vy * dt;
        if (input.pressed("Enter", "Space")) {
          if (this.lives <= 0) this.reset(true);
          else this.restoreSnapshot(this.lastCheckpoint);
        }
        return;
      }
      if (this.state === "win") {
        if (input.pressed("Enter", "Space")) this.reset(true);
        return;
      }

      if (input.pressed("KeyP", "Escape")) {
        this.state = "paused";
        audio.beep(330, 0.05);
        return;
      }

      this.time += dt;
      const p = this.player;
      p.invuln = Math.max(0, p.invuln - dt);

      const left = input.down("ArrowLeft", "KeyA");
      const right = input.down("ArrowRight", "KeyD");
      const jumpPressed = input.pressed("ArrowUp", "KeyW", "Space");
      const jumpHeld = input.down("ArrowUp", "KeyW", "Space");

      const accel = 900;
      const maxSpeed = 170;
      const friction = 1200;
      if (left && !right) { p.vx -= accel * dt; p.facing = -1; }
      else if (right && !left) { p.vx += accel * dt; p.facing = 1; }
      else {
        if (p.vx > 0) p.vx = Math.max(0, p.vx - friction * dt);
        if (p.vx < 0) p.vx = Math.min(0, p.vx + friction * dt);
      }
      p.vx = clamp(p.vx, -maxSpeed, maxSpeed);
      if (Math.abs(p.vx) > 10 && p.onGround) p.runTime += dt * 10; else p.runTime *= 0.8;

      if (jumpPressed) p.jumpBuffer = 0.12;
      else p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
      if (p.onGround) p.coyote = 0.1; else p.coyote = Math.max(0, p.coyote - dt);

      if (p.jumpBuffer > 0 && p.coyote > 0) {
        p.vy = -430;
        p.onGround = false;
        p.jumpBuffer = 0;
        p.coyote = 0;
        audio.beep(520, 0.08, "square", 0.025, 120);
      }
      if (!jumpHeld && p.vy < -120) p.vy += 1600 * dt;

      p.vy = Math.min(MAX_FALL, p.vy + GRAVITY * dt);

      // Horizontal move/collide
      p.x += p.vx * dt;
      this.resolvePlatforms(p, "x");
      // Vertical move/collide
      p.y += p.vy * dt;
      p.onGround = false;
      this.resolvePlatforms(p, "y");

      // Bounds
      if (p.x < 0) { p.x = 0; p.vx = 0; }
      if (p.x + p.w > WORLD.width) { p.x = WORLD.width - p.w; p.vx = 0; }
      if (p.y > WORLD.height + 40) this.killPlayer();

      // Coins
      for (const c of this.level.coins) {
        if (c.collected) continue;
        c.t += dt * 5;
        c.y = c.baseY + Math.sin(c.t) * 2;
        if (rectsOverlap(p.rect, c)) {
          c.collected = true;
          this.coinsCollected += 1;
          this.score += 50;
          audio.beep(880, 0.05, "square", 0.02, 220);
        }
      }

      // Spikes
      for (const s of this.level.spikes) {
        const hit = { x: s.x + 2, y: s.y + 4, w: s.w - 4, h: s.h - 4 };
        if (rectsOverlap(p.rect, hit)) this.killPlayer();
      }

      // Enemies
      for (const e of this.level.enemies) {
        if (!e.alive) {
          e.squash = Math.max(0, e.squash - dt);
          continue;
        }
        e.x += e.vx * dt;
        if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
        if (e.x + e.w > e.maxX) { e.x = e.maxX - e.w; e.vx = -Math.abs(e.vx); }
        if (rectsOverlap(p.rect, e)) {
          const prevBottom = p.y + p.h - p.vy * dt;
          if (p.vy > 0 && prevBottom <= e.y + 4) {
            e.alive = false;
            e.squash = 0.25;
            p.vy = -280;
            this.score += 100;
            audio.beep(220, 0.06, "square", 0.03, 180);
          } else {
            this.killPlayer();
          }
        }
      }

      // Flag
      const flagRect = { x: this.level.flag.x, y: this.level.flag.y, w: 20, h: this.level.flag.h };
      if (rectsOverlap(p.rect, flagRect)) this.winLevel();

      this.camera.update(p, dt);
    }

    resolvePlatforms(p, axis) {
      for (const pl of this.level.platforms) {
        if (!rectsOverlap(p, pl)) continue;
        if (axis === "x") {
          if (p.vx > 0) p.x = pl.x - p.w;
          else if (p.vx < 0) p.x = pl.x + pl.w;
          p.vx = 0;
        } else {
          if (p.vy > 0) {
            p.y = pl.y - p.h;
            p.vy = 0;
            p.onGround = true;
          } else if (p.vy < 0) {
            p.y = pl.y + pl.h;
            p.vy = 0;
          }
        }
      }
    }

    draw() {
      const camX = this.camera.ox();
      const camY = this.camera.oy();
      ctx.clearRect(0, 0, W, H);
      this.drawBackground(camX);

      ctx.save();
      ctx.translate(-camX, -camY);

      this.drawDecorations();
      this.drawPlatforms();
      this.drawSpikes();
      this.drawCoins();
      this.drawFlag();
      this.drawEnemies();
      this.drawPlayer();
      ctx.restore();

      this.drawHUD();
      this.drawOverlay();
    }

    drawBackground(camX) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, COLORS.skyTop);
      g.addColorStop(0.55, COLORS.skyMid);
      g.addColorStop(1, COLORS.skyBottom);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = "#f7e7b0";
      ctx.fillRect(360, 26, 22, 22);
      ctx.fillStyle = "rgba(247,231,176,0.2)";
      ctx.fillRect(354, 20, 34, 34);

      for (const s of this.stars) {
        const tw = (Math.sin(this.time * 2 + s.p * 10) + 1) * 0.5;
        ctx.fillStyle = `rgba(255,255,255,${0.25 + tw * 0.55})`;
        ctx.fillRect(Math.floor((s.x - camX * 0.02 + W) % W), s.y, s.s, s.s);
      }

      this.drawMountains(camX * 0.12, COLORS.mountainFar, 150, 50);
      this.drawMountains(camX * 0.22, COLORS.mountainNear, 175, 70);
      this.drawHills(camX * 0.35);
    }

    drawMountains(offset, color, baseY, height) {
      ctx.fillStyle = color;
      for (let i = -1; i < 8; i++) {
        const x = i * 120 - (offset % 120);
        ctx.beginPath();
        ctx.moveTo(x, H);
        ctx.lineTo(x + 60, baseY - height);
        ctx.lineTo(x + 120, H);
        ctx.closePath();
        ctx.fill();
      }
    }

    drawHills(offset) {
      ctx.fillStyle = COLORS.hills;
      for (let i = -1; i < 10; i++) {
        const x = i * 90 - (offset % 90);
        ctx.beginPath();
        ctx.moveTo(x, H);
        ctx.quadraticCurveTo(x + 45, 185, x + 90, H);
        ctx.closePath();
        ctx.fill();
      }
    }

    drawDecorations() {
      for (const d of this.level.decorations) {
        if (d.type === "tree") {
          ctx.fillStyle = "#5a3520";
          ctx.fillRect(d.x + 10, d.y + 22, 8, 26);
          ctx.fillStyle = "#2f8f5b";
          ctx.fillRect(d.x + 2, d.y + 8, 24, 18);
          ctx.fillRect(d.x + 6, d.y, 16, 12);
          ctx.fillStyle = "#7cf4c2";
          ctx.fillRect(d.x + 8, d.y + 4, 4, 4);
        } else {
          ctx.fillStyle = "#3aa35d";
          ctx.fillRect(d.x, d.y + 6, 20, 10);
          ctx.fillRect(d.x + 4, d.y, 12, 8);
          ctx.fillStyle = "#9cff8a";
          ctx.fillRect(d.x + 4, d.y + 4, 4, 2);
        }
      }
    }

    drawPlatforms() {
      for (const p of this.level.platforms) {
        if (p.type === "ground") {
          ctx.fillStyle = COLORS.ground;
          ctx.fillRect(p.x, p.y, p.w, p.h);
          ctx.fillStyle = COLORS.groundDark;
          for (let x = 0; x < p.w; x += 16) ctx.fillRect(p.x + x + 7, p.y + 10, 2, p.h - 10);
          ctx.fillStyle = COLORS.grass;
          ctx.fillRect(p.x, p.y, p.w, 5);
          ctx.fillStyle = COLORS.grassLight;
          for (let x = 0; x < p.w; x += 8) ctx.fillRect(p.x + x + 1, p.y + 1, 3, 1);
        } else {
          ctx.fillStyle = COLORS.brick;
          ctx.fillRect(p.x, p.y, p.w, p.h);
          ctx.fillStyle = COLORS.brickDark;
          for (let x = 0; x < p.w; x += 16) {
            for (let y = 0; y < p.h; y += 16) {
              ctx.fillRect(p.x + x, p.y + y + 7, 16, 1);
              ctx.fillRect(p.x + x + ((y / 16) % 2 ? 0 : 8), p.y + y, 1, 8);
            }
          }
          ctx.fillStyle = "rgba(255,255,255,0.12)";
          ctx.fillRect(p.x, p.y, p.w, 2);
        }
      }
    }

    drawSpikes() {
      for (const s of this.level.spikes) {
        const count = Math.floor(s.w / TILE);
        for (let i = 0; i < count; i++) {
          const x = s.x + i * TILE;
          const y = s.y;
          ctx.fillStyle = COLORS.spike;
          ctx.beginPath();
          ctx.moveTo(x, y + TILE);
          ctx.lineTo(x + TILE / 2, y + 2);
          ctx.lineTo(x + TILE, y + TILE);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#8f86aa";
          ctx.fillRect(x + 7, y + 6, 2, 6);
        }
      }
    }

    drawCoins() {
      for (const c of this.level.coins) {
        if (c.collected) continue;
        const bob = Math.sin(c.t) * 2;
        ctx.fillStyle = COLORS.coinDark;
        ctx.fillRect(c.x + 1, c.y + 1 + bob, 6, 8);
        ctx.fillStyle = COLORS.coin;
        ctx.fillRect(c.x + 2, c.y + bob, 4, 8);
        ctx.fillStyle = "#fff2a8";
        ctx.fillRect(c.x + 3, c.y + 1 + bob, 1, 4);
      }
    }

    drawFlag() {
      const f = this.level.flag;
      ctx.fillStyle = COLORS.flagPole;
      ctx.fillRect(f.x + 8, f.y, 3, f.h);
      ctx.fillStyle = "#8df0ff";
      ctx.fillRect(f.x, f.y + 4, 10, 8);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(f.x + 2, f.y + 6, 3, 3);
      ctx.fillStyle = COLORS.accent;
      ctx.fillRect(f.x + 6, f.y + f.h - 4, 8, 4);
    }

    drawEnemies() {
      for (const e of this.level.enemies) {
        if (!e.alive) {
          if (e.squash <= 0) continue;
          ctx.fillStyle = COLORS.enemyDark;
          ctx.fillRect(e.x, e.y + 10, e.w, 4);
          continue;
        }
        ctx.fillStyle = COLORS.enemyDark;
        ctx.fillRect(e.x + 1, e.y + 2, e.w - 2, e.h - 2);
        ctx.fillStyle = COLORS.enemy;
        ctx.fillRect(e.x + 2, e.y + 1, e.w - 4, e.h - 4);
        ctx.fillStyle = "#fff";
        ctx.fillRect(e.x + 3, e.y + 4, 2, 2);
        ctx.fillRect(e.x + 9, e.y + 4, 2, 2);
        ctx.fillStyle = "#2b1020";
        ctx.fillRect(e.x + 4, e.y + 5, 1, 1);
        ctx.fillRect(e.x + 10, e.y + 5, 1, 1);
        ctx.fillStyle = "#ffd166";
        ctx.fillRect(e.x + 5, e.y - 1, 4, 2);
      }
    }

    drawPlayer() {
      const p = this.player;
      if (p.invuln > 0 && Math.floor(p.invuln * 20) % 2 === 0 && this.state === "playing") return;
      const x = Math.round(p.x);
      const y = Math.round(p.y);
      const dir = p.facing;
      const walk = Math.sin(p.runTime) * 2;
      const airborne = !p.onGround;

      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.fillRect(x, y + p.h, p.w, 2);

      // legs
      ctx.fillStyle = "#2d4ea3";
      ctx.fillRect(x + 2 + (airborne ? 0 : walk), y + 9, 3, 5);
      ctx.fillRect(x + 7 - (airborne ? 0 : walk), y + 9, 3, 5);
      // body
      ctx.fillStyle = COLORS.playerDark;
      ctx.fillRect(x + 1, y + 4, 10, 7);
      ctx.fillStyle = COLORS.player;
      ctx.fillRect(x + 2, y + 4, 8, 6);
      // head
      ctx.fillStyle = COLORS.playerSkin;
      ctx.fillRect(x + 2, y, 8, 5);
      // cap
      ctx.fillStyle = "#ff6b8b";
      ctx.fillRect(x + 1, y - 1, 10, 3);
      ctx.fillRect(x + (dir === 1 ? 8 : -1), y + 1, 5, 2);
      // eye
      ctx.fillStyle = "#2b1020";
      ctx.fillRect(x + (dir === 1 ? 7 : 4), y + 2, 1, 1);
    }

    drawHUD() {
      ctx.fillStyle = "rgba(18,13,31,0.45)";
      ctx.fillRect(8, 8, W - 16, 24);
      ctx.strokeStyle = "rgba(240,215,255,0.8)";
      ctx.strokeRect(8.5, 8.5, W - 17, 23);

      ctx.fillStyle = COLORS.text;
      ctx.font = "8px 'Press Start 2P', monospace";
      ctx.textBaseline = "top";
      ctx.fillText(`SCORE ${String(this.score).padStart(5, "0")}`, 16, 16);
      ctx.fillText(`COINS ${this.coinsCollected}/${this.totalCoins}`, 170, 16);
      ctx.fillText(`LIVES ${this.lives}`, 330, 16);
      ctx.fillStyle = this.time > 260 ? COLORS.danger : COLORS.accent;
      ctx.fillText(`TIME ${Math.floor(this.time).toString().padStart(3, "0")}`, 410, 16);
    }

    drawOverlay() {
      if (this.state === "playing") return;
      ctx.fillStyle = "rgba(10, 7, 18, 0.55)";
      ctx.fillRect(0, 0, W, H);

      const panelW = 360;
      const panelH = this.state === "title" ? 170 : 150;
      const x = (W - panelW) / 2;
      const y = (H - panelH) / 2;
      ctx.fillStyle = COLORS.ui;
      ctx.fillRect(x, y, panelW, panelH);
      ctx.strokeStyle = COLORS.uiBorder;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, panelW - 2, panelH - 2);
      ctx.fillStyle = COLORS.accent;
      ctx.font = "16px 'Press Start 2P', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";

      let title = "PAUSED";
      let lines = ["Press P or Enter to resume", "M toggles sound"];
      if (this.state === "title") {
        title = "RETRO LEAP";
        lines = [
          "Run, jump, stomp slimes",
          "Collect coins and reach the flag",
          "Press Enter or Space to start",
          `Best score: ${this.best}`,
        ];
      } else if (this.state === "dead") {
        title = this.lives <= 0 ? "GAME OVER" : "OUCH!";
        lines = this.lives <= 0
          ? ["Out of lives", "Press Enter to restart", `Score: ${this.score}`]
          : [`Lives left: ${this.lives}`, "Press Enter to retry", "Level reset - keep your run"];
      } else if (this.state === "win") {
        title = "LEVEL CLEAR!";
        lines = [
          `Score: ${this.score}  Best: ${this.best}`,
          `Time +${this.winBonus?.timeBonus ?? 0}  Coin +${this.winBonus?.coinBonus ?? 0}  Life +${this.winBonus?.lifeBonus ?? 0}`,
          "Press Enter to play again",
        ];
      }

      ctx.fillText(title, W / 2, y + 20);
      ctx.fillStyle = COLORS.text;
      ctx.font = "8px 'Press Start 2P', monospace";
      lines.forEach((line, i) => ctx.fillText(line, W / 2, y + 58 + i * 20));
      ctx.textAlign = "left";
    }
  }

  const game = new Game();
  let last = performance.now();
  let accumulator = 0;
  const fixedDt = 1 / 60;

  function frame(now) {
    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;
    accumulator += delta;
    while (accumulator >= fixedDt) {
      game.update(fixedDt);
      input.endFrame();
      accumulator -= fixedDt;
    }
    game.draw();
    requestAnimationFrame(frame);
  }

  // Prevent page scrolling with game keys.
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
  }, { passive: false });

  requestAnimationFrame(frame);
})();
