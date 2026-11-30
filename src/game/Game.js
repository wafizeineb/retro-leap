import { BEST_SCORE_KEY, STATE, VIEW } from "../core/constants.js";
import { padScore } from "../core/utils.js";
import { COLORS } from "../render/palette.js";
import { drawPanel } from "../render/sprites.js";
import { MazeScene } from "./MazeScene.js";
import { PlatformerScene } from "./PlatformerScene.js";
import { ShooterScene } from "./ShooterScene.js";
import { TitleScene } from "./TitleScene.js";
import { TransitionScene } from "./TransitionScene.js";

export class Game {
  constructor(ctx, input, audio) {
    this.ctx = ctx;
    this.input = input;
    this.audio = audio;

    this.state = STATE.TITLE;
    this.score = 0;
    this.coinsCollected = 0;
    this.totalCoins = 0;
    this.lives = 3;
    this.time = 0;
    this.winBonus = null;
    this.best = Number(localStorage.getItem(BEST_SCORE_KEY) || "0");
    this.checkpoint = null;
    this.toast = null;

    this.scenes = {
      title: new TitleScene(this),
      platformer: new PlatformerScene(this),
      transition: new TransitionScene(this),
      maze: new MazeScene(this),
      shooter: new ShooterScene(this),
    };
    this.scene = this.scenes.title;
  }

  snapshot() {
    return {
      score: this.score,
      coinsCollected: this.coinsCollected,
      lives: this.lives,
    };
  }

  restoreSnapshot(snapshot) {
    if (!snapshot) return;
    this.score = snapshot.score;
    this.coinsCollected = snapshot.coinsCollected;
    this.lives = snapshot.lives;
  }

  startRun() {
    this.score = 0;
    this.coinsCollected = 0;
    this.lives = 3;
    this.time = 0;
    this.winBonus = null;
    this.toast = null;
    this.state = STATE.PLAYING;
    this.scene = this.scenes.platformer;
    this.scene.reset();
    this.checkpoint = this.snapshot();
    this.audio.seq([
      { f: 523, d: 0.08 },
      { f: 659, d: 0.08 },
      { f: 784, d: 0.12 },
    ]);
  }

  addScore(points) {
    this.score += points;
  }

  showToast(text, duration = 1.3) {
    this.toast = { text, timer: duration };
  }

  drawToast(ctx) {
    if (!this.toast || this.toast.timer <= 0) return;

    const text = this.toast.text;
    const w = Math.min(VIEW.W - 20, Math.max(120, Math.round(text.length * 5.2) + 20));
    const h = 18;
    const x = (VIEW.W - w) / 2;
    const y = VIEW.H - h - 8;

    drawPanel(ctx, { x, y, w, h, fill: "rgba(18,13,31,0.82)" });
    ctx.fillStyle = COLORS.superCoin;
    ctx.font = "8px 'Press Start 2P', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(text, VIEW.W / 2, y + 5);
    ctx.textAlign = "left";
  }

  collectCoin() {
    this.coinsCollected += 1;
    this.addScore(50);
  }

  killPlayer() {
    if (this.state !== STATE.PLAYING) return;
    this.lives -= 1;
    if (this.checkpoint) this.checkpoint.lives = this.lives;
    this.state = STATE.DEAD;
    this.audio.seq([
      { f: 220, d: 0.1, t: "sawtooth" },
      { f: 130, d: 0.18, t: "sawtooth" },
    ]);
  }

  retryAfterDeath() {
    if (this.lives <= 0) {
      this.startRun();
      return;
    }

    this.restoreSnapshot(this.checkpoint);
    this.state = STATE.PLAYING;
    this.time = 0;
    if (this.scene.reset) this.scene.reset();
  }

  startTransition(target) {
    if (this.state !== STATE.PLAYING) return;
    this.state = STATE.TRANSITION;
    this.scene = this.scenes.transition;
    this.scene.reset(target);
    this.audio.seq([
      { f: 392, d: 0.08, t: "triangle" },
      { f: 523, d: 0.08, t: "triangle" },
      { f: 784, d: 0.16, t: "triangle" },
    ]);
  }

  reachFlag() {
    this.startTransition("maze");
  }

  startMaze() {
    this.state = STATE.PLAYING;
    this.scene = this.scenes.maze;
    this.scene.reset();
    this.time = 0;
    this.toast = null;
    this.checkpoint = this.snapshot();
    this.audio.beep(659, 0.08, "square", 0.03, 180);
  }

  startShooter() {
    this.state = STATE.PLAYING;
    this.scene = this.scenes.shooter;
    this.scene.reset();
    this.time = 0;
    this.toast = null;
    this.checkpoint = this.snapshot();
    this.audio.beep(659, 0.08, "square", 0.03, 180);
  }

  winRun() {
    if (this.state === STATE.WIN) return;
    this.state = STATE.WIN;

    const timeBonus = Math.max(0, Math.floor(300 - this.time * 10));
    const coinBonus = this.coinsCollected * 25;
    const lifeBonus = this.lives * 200;
    this.addScore(timeBonus + coinBonus + lifeBonus);
    this.winBonus = { timeBonus, coinBonus, lifeBonus };

    this.best = Math.max(this.best, this.score);
    localStorage.setItem(BEST_SCORE_KEY, String(this.best));
    this.audio.seq([
      { f: 523, d: 0.09 },
      { f: 659, d: 0.09 },
      { f: 784, d: 0.09 },
      { f: 1047, d: 0.2 },
    ]);
  }

  update(dt) {
    if (this.toast) {
      this.toast.timer = Math.max(0, this.toast.timer - dt);
      if (this.toast.timer <= 0) this.toast = null;
    }

    if (this.input.pressed("KeyM")) this.audio.toggle();

    if (this.state === STATE.TITLE) {
      if (this.input.pressed("Enter", "Space")) this.startRun();
      return;
    }

    if (this.state === STATE.TRANSITION) {
      this.scene.update(dt);
      return;
    }

    if (this.state === STATE.PAUSED) {
      if (this.input.pressed("KeyP", "Escape", "Enter")) this.state = STATE.PLAYING;
      return;
    }

    if (this.state === STATE.DEAD) {
      if (this.input.pressed("Enter", "Space")) this.retryAfterDeath();
      return;
    }

    if (this.state === STATE.WIN) {
      if (this.input.pressed("Enter", "Space")) this.startRun();
      return;
    }

    if (this.input.pressed("KeyP", "Escape")) {
      this.state = STATE.PAUSED;
      this.audio.beep(330, 0.05);
      return;
    }

    this.time += dt;
    this.scene.update(dt);
  }

  draw(ctx) {
    this.scene.draw(ctx);
    if (this.state === STATE.PLAYING) this.drawToast(ctx);
    if (this.state !== STATE.PLAYING && this.state !== STATE.TRANSITION) {
      this.drawOverlay(ctx);
    }
  }

  drawOverlay(ctx) {
    ctx.fillStyle = "rgba(10,7,18,0.55)";
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);

    const panelW = 360;
    const panelH = this.state === STATE.TITLE ? 170 : 150;
    const x = (VIEW.W - panelW) / 2;
    const y = (VIEW.H - panelH) / 2;
    drawPanel(ctx, { x, y, w: panelW, h: panelH });

    ctx.fillStyle = COLORS.accent;
    ctx.font = "16px 'Press Start 2P', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    let title = "PAUSED";
    let lines = [
      "Paused. The slimes are judging you silently.",
      "P or Enter resumes · M toggles sound",
    ];

    if (this.state === STATE.TITLE) {
      title = "RETRO LEAP";
      lines = [
        "Now with 40% more screaming",
        "Stomp slimes, clear the maze, shoot the invaders",
        "Press Enter or Space to start",
        `Best score: ${this.best}`,
      ];
    } else if (this.state === STATE.DEAD) {
      const gameOver = this.lives <= 0;
      title = gameOver ? "GAME OVER" : "OUCH!";
      lines = gameOver
        ? [
            "Out of lives. The slimes have won this round.",
            "Press Enter to restart",
            `Score: ${padScore(this.score)}`,
          ]
        : [
            "You died. The slimes are charging rent.",
            `Lives left: ${this.lives} · press Enter to retry`,
          ];
    } else if (this.state === STATE.WIN) {
      title = "CROSSOVER CLEAR!";
      lines = [
        "You escaped. The ghosts filed a complaint. The invaders quit.",
        `Score: ${padScore(this.score)}  Best: ${padScore(this.best)}`,
        `Time +${this.winBonus?.timeBonus ?? 0} · Coin +${this.winBonus?.coinBonus ?? 0} · Life +${this.winBonus?.lifeBonus ?? 0}`,
        "Press Enter to play again",
      ];
    }

    ctx.fillText(title, VIEW.W / 2, y + 20);
    ctx.fillStyle = COLORS.text;
    ctx.font = "8px 'Press Start 2P', monospace";
    lines.forEach((line, index) => ctx.fillText(line, VIEW.W / 2, y + 58 + index * 20));
    ctx.textAlign = "left";
  }
}
