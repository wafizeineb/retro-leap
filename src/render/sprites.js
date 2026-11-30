import { COLORS } from "./palette.js";
import { TILE, VIEW } from "../core/constants.js";

export function drawRetroBackground(ctx, { time = 0, camX = 0, stars = [] } = {}) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.H);
  gradient.addColorStop(0, COLORS.skyTop);
  gradient.addColorStop(0.55, COLORS.skyMid);
  gradient.addColorStop(1, COLORS.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.W, VIEW.H);

  ctx.fillStyle = "#f7e7b0";
  ctx.fillRect(360, 26, 22, 22);
  ctx.fillStyle = "rgba(247,231,176,0.2)";
  ctx.fillRect(354, 20, 34, 34);

  for (const star of stars) {
    const twinkle = (Math.sin(time * 2 + star.p * 10) + 1) * 0.5;
    ctx.fillStyle = `rgba(255,255,255,${0.25 + twinkle * 0.55})`;
    ctx.fillRect(
      Math.floor((star.x - camX * 0.02 + VIEW.W) % VIEW.W),
      star.y,
      star.s,
      star.s,
    );
  }

  drawMountains(ctx, camX * 0.12, COLORS.mountainFar, 150, 50);
  drawMountains(ctx, camX * 0.22, COLORS.mountainNear, 175, 70);
  drawHills(ctx, camX * 0.35);
}

function drawMountains(ctx, offset, color, baseY, height) {
  ctx.fillStyle = color;
  for (let i = -1; i < 8; i += 1) {
    const x = i * 120 - (offset % 120);
    ctx.beginPath();
    ctx.moveTo(x, VIEW.H);
    ctx.lineTo(x + 60, baseY - height);
    ctx.lineTo(x + 120, VIEW.H);
    ctx.closePath();
    ctx.fill();
  }
}

function drawHills(ctx, offset) {
  ctx.fillStyle = COLORS.hills;
  for (let i = -1; i < 10; i += 1) {
    const x = i * 90 - (offset % 90);
    ctx.beginPath();
    ctx.moveTo(x, VIEW.H);
    ctx.quadraticCurveTo(x + 45, 185, x + 90, VIEW.H);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawPlatform(ctx, platform) {
  if (platform.type === "ground") {
    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
    ctx.fillStyle = COLORS.groundDark;
    for (let x = 0; x < platform.w; x += 16) {
      ctx.fillRect(platform.x + x + 7, platform.y + 10, 2, platform.h - 10);
    }
    ctx.fillStyle = COLORS.grass;
    ctx.fillRect(platform.x, platform.y, platform.w, 5);
    ctx.fillStyle = COLORS.grassLight;
    for (let x = 0; x < platform.w; x += 8) {
      ctx.fillRect(platform.x + x + 1, platform.y + 1, 3, 1);
    }
    return;
  }

  ctx.fillStyle = COLORS.brick;
  ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
  ctx.fillStyle = COLORS.brickDark;
  for (let x = 0; x < platform.w; x += 16) {
    for (let y = 0; y < platform.h; y += 16) {
      ctx.fillRect(platform.x + x, platform.y + y + 7, 16, 1);
      ctx.fillRect(platform.x + x + ((y / 16) % 2 ? 0 : 8), platform.y + y, 1, 8);
    }
  }
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(platform.x, platform.y, platform.w, 2);
}

export function drawDecoration(ctx, decoration) {
  if (decoration.type === "tree") {
    ctx.fillStyle = "#5a3520";
    ctx.fillRect(decoration.x + 10, decoration.y + 22, 8, 26);
    ctx.fillStyle = "#2f8f5b";
    ctx.fillRect(decoration.x + 2, decoration.y + 8, 24, 18);
    ctx.fillRect(decoration.x + 6, decoration.y, 16, 12);
    ctx.fillStyle = "#7cf4c2";
    ctx.fillRect(decoration.x + 8, decoration.y + 4, 4, 4);
    return;
  }

  ctx.fillStyle = "#3aa35d";
  ctx.fillRect(decoration.x, decoration.y + 6, 20, 10);
  ctx.fillRect(decoration.x + 4, decoration.y, 12, 8);
  ctx.fillStyle = "#9cff8a";
  ctx.fillRect(decoration.x + 4, decoration.y + 4, 4, 2);
}

export function drawSpike(ctx, spike) {
  const count = Math.floor(spike.w / TILE);
  for (let i = 0; i < count; i += 1) {
    const x = spike.x + i * TILE;
    const y = spike.y;
    ctx.fillStyle = COLORS.spike;
    ctx.beginPath();
    ctx.moveTo(x, y + TILE);
    ctx.lineTo(x + TILE / 2, y + 2);
    ctx.lineTo(x + TILE, y + TILE);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.spikeDark;
    ctx.fillRect(x + 7, y + 6, 2, 6);
  }
}

export function drawCoin(ctx, coin) {
  if (coin.collected) return;
  const bob = Math.sin(coin.t || 0) * 2;
  ctx.fillStyle = COLORS.coinDark;
  ctx.fillRect(coin.x + 1, coin.y + 1 + bob, 6, 8);
  ctx.fillStyle = COLORS.coin;
  ctx.fillRect(coin.x + 2, coin.y + bob, 4, 8);
  ctx.fillStyle = "#fff2a8";
  ctx.fillRect(coin.x + 3, coin.y + 1 + bob, 1, 4);
}

export function drawFlag(ctx, flag) {
  ctx.fillStyle = COLORS.flagPole;
  ctx.fillRect(flag.x + 8, flag.y, 3, flag.h);
  ctx.fillStyle = "#8df0ff";
  ctx.fillRect(flag.x, flag.y + 4, 10, 8);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(flag.x + 2, flag.y + 6, 3, 3);
  ctx.fillStyle = COLORS.accent;
  ctx.fillRect(flag.x + 6, flag.y + flag.h - 4, 8, 4);
}

export function drawSlime(ctx, enemy) {
  if (!enemy.alive) {
    if (enemy.squash <= 0) return;
    ctx.fillStyle = COLORS.enemyDark;
    ctx.fillRect(enemy.x, enemy.y + 10, enemy.w, 4);
    return;
  }

  ctx.fillStyle = COLORS.enemyDark;
  ctx.fillRect(enemy.x + 1, enemy.y + 2, enemy.w - 2, enemy.h - 2);
  ctx.fillStyle = COLORS.enemy;
  ctx.fillRect(enemy.x + 2, enemy.y + 1, enemy.w - 4, enemy.h - 4);
  ctx.fillStyle = "#fff";
  ctx.fillRect(enemy.x + 3, enemy.y + 4, 2, 2);
  ctx.fillRect(enemy.x + 9, enemy.y + 4, 2, 2);
  ctx.fillStyle = "#2b1020";
  ctx.fillRect(enemy.x + 4, enemy.y + 5, 1, 1);
  ctx.fillRect(enemy.x + 10, enemy.y + 5, 1, 1);
  ctx.fillStyle = COLORS.accent;
  ctx.fillRect(enemy.x + 5, enemy.y - 1, 4, 2);
}

export function drawPlayer(ctx, player, { invulnerableVisible = true } = {}) {
  if (!invulnerableVisible && player.invuln > 0 && Math.floor(player.invuln * 20) % 2 === 0) return;

  const x = Math.round(player.x);
  const y = Math.round(player.y);
  const dir = player.facing || 1;
  const walk = Math.sin(player.runTime || 0) * 2;
  const airborne = !player.onGround;

  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.fillRect(x, y + player.h, player.w, 2);

  ctx.fillStyle = "#2d4ea3";
  ctx.fillRect(x + 2 + (airborne ? 0 : walk), y + 9, 3, 5);
  ctx.fillRect(x + 7 - (airborne ? 0 : walk), y + 9, 3, 5);

  ctx.fillStyle = COLORS.playerDark;
  ctx.fillRect(x + 1, y + 4, 10, 7);
  ctx.fillStyle = COLORS.player;
  ctx.fillRect(x + 2, y + 4, 8, 6);

  ctx.fillStyle = COLORS.playerSkin;
  ctx.fillRect(x + 2, y, 8, 5);
  ctx.fillStyle = "#ff6b8b";
  ctx.fillRect(x + 1, y - 1, 10, 3);
  ctx.fillRect(x + (dir === 1 ? 8 : -1), y + 1, 5, 2);
  ctx.fillStyle = "#2b1020";
  ctx.fillRect(x + (dir === 1 ? 7 : 4), y + 2, 1, 1);
}

export function drawPanel(ctx, { x, y, w, h, fill = COLORS.ui, border = COLORS.uiBorder }) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

export function drawMazeWall(ctx, wall) {
  ctx.fillStyle = "#241451";
  ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
  ctx.fillStyle = COLORS.mazeWall;
  ctx.fillRect(wall.x + 1, wall.y + 1, wall.w - 2, wall.h - 2);
  ctx.fillStyle = COLORS.mazeWallLight;
  ctx.fillRect(wall.x + 2, wall.y + 2, wall.w - 4, 2);
  ctx.fillStyle = COLORS.spike;
  ctx.beginPath();
  ctx.moveTo(wall.x + 4, wall.y + wall.h - 4);
  ctx.lineTo(wall.x + wall.w / 2, wall.y + 5);
  ctx.lineTo(wall.x + wall.w - 4, wall.y + wall.h - 4);
  ctx.closePath();
  ctx.fill();
}

export function drawPellet(ctx, pellet) {
  if (pellet.collected) return;
  ctx.fillStyle = COLORS.pellet;
  ctx.fillRect(pellet.rect.x, pellet.rect.y, pellet.rect.w, pellet.rect.h);
}

export function drawSuperCoin(ctx, superCoin, time = 0) {
  if (superCoin.collected) return;
  const pulse = Math.sin(time * 8) > 0 ? 0 : 1;
  const { x, y, w, h } = superCoin.rect;
  ctx.fillStyle = COLORS.superCoinDark;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = pulse ? COLORS.superCoin : "#ffffff";
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
}

export function drawExit(ctx, exit, open) {
  const { x, y, w, h } = exit.rect;
  ctx.fillStyle = open ? COLORS.player : COLORS.enemyDark;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = open ? "#ffffff" : COLORS.ui;
  ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
  ctx.font = "6px 'Press Start 2P', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = open ? COLORS.ui : COLORS.text;
  ctx.fillText("EXIT", x + w / 2, y + h / 2 + 1);
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
}

const GHOST_COLORS = ["#ff6b8b", "#ffb3de", "#8df0ff", "#ffb35c"];

export function drawGhost(ctx, ghost, time = 0) {
  const { x, y } = ghost;

  if (ghost.state === "eaten") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - 5, y - 3, 3, 3);
    ctx.fillRect(x + 2, y - 3, 3, 3);
    ctx.fillStyle = "#1b1230";
    ctx.fillRect(x - 4, y - 2, 1, 1);
    ctx.fillRect(x + 3, y - 2, 1, 1);
    return;
  }

  const frightened = ghost.state === "frightened";
  const flashing = frightened && ghost.stateTimer < 2 && Math.floor(time * 8) % 2 === 0;
  const color = flashing
    ? COLORS.ghostWhite
    : frightened
      ? COLORS.ghostBlue
      : GHOST_COLORS[ghost.index % GHOST_COLORS.length];

  ctx.fillStyle = color;
  ctx.fillRect(x - 5, y - 8, 10, 3);
  ctx.fillRect(x - 6, y - 6, 12, 11);
  ctx.fillRect(x - 5, y + 5, 3, 2);
  ctx.fillRect(x, y + 5, 3, 2);
  ctx.fillRect(x + 4, y + 5, 3, 2);

  if (frightened) {
    ctx.fillStyle = flashing ? COLORS.enemyDark : COLORS.superCoin;
    ctx.fillRect(x - 4, y - 3, 2, 2);
    ctx.fillRect(x + 2, y - 3, 2, 2);
    ctx.fillRect(x - 3, y + 2, 6, 1);
    return;
  }

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x - 4, y - 3, 3, 3);
  ctx.fillRect(x + 1, y - 3, 3, 3);
  ctx.fillStyle = "#1b1230";
  const pupilX = ghost.dir.dc > 0 ? 1 : ghost.dir.dc < 0 ? -1 : 0;
  const pupilY = ghost.dir.dr > 0 ? 1 : ghost.dir.dr < 0 ? -1 : 0;
  ctx.fillRect(x - 3 + pupilX, y - 2 + pupilY, 1, 1);
  ctx.fillRect(x + 2 + pupilX, y - 2 + pupilY, 1, 1);
}
