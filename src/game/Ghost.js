import { TILE } from "../core/constants.js";
import { tileCenter } from "../core/utils.js";
import { findPath, MAZE_ORIGIN, neighbors } from "../levels/maze.js";

export const GHOST_STATE = Object.freeze({
  NORMAL: "normal",
  FRIGHTENED: "frightened",
  EATEN: "eaten",
});

export class Ghost {
  constructor(spawn, index = 0) {
    this.spawn = { c: spawn.c, r: spawn.r };
    this.index = index;
    this.reset();
  }

  reset() {
    this.c = this.spawn.c;
    this.r = this.spawn.r;
    const center = tileCenter(this.c, this.r, TILE, MAZE_ORIGIN.x, MAZE_ORIGIN.y);
    this.x = center.x;
    this.y = center.y;
    this.next = null;
    this.dir = { dc: 0, dr: 0 };
    this.state = GHOST_STATE.NORMAL;
    this.stateTimer = 0;
  }

  get rect() {
    return { x: this.x - 6, y: this.y - 6, w: 12, h: 12 };
  }

  get speed() {
    if (this.state === GHOST_STATE.EATEN) return 150;
    if (this.state === GHOST_STATE.FRIGHTENED) return 55;
    return 72 + this.index * 3;
  }

  setFrightened(duration) {
    if (this.state === GHOST_STATE.EATEN) return;
    this.state = GHOST_STATE.FRIGHTENED;
    this.stateTimer = Math.max(this.stateTimer, duration);
    this.dir = { dc: -this.dir.dc, dr: -this.dir.dr };
  }

  eat() {
    this.state = GHOST_STATE.EATEN;
    this.stateTimer = 0;
    this.next = null;
  }

  update(dt, level, playerCell) {
    if (this.state === GHOST_STATE.FRIGHTENED) {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.state = GHOST_STATE.NORMAL;
        this.stateTimer = 0;
      }
    }

    this.ensureNext(level, playerCell);
    if (!this.next) return;

    const target = tileCenter(this.next.c, this.next.r, TILE, MAZE_ORIGIN.x, MAZE_ORIGIN.y);
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const distance = Math.hypot(dx, dy);
    const step = this.speed * dt;

    if (distance <= step || distance < 0.001) {
      this.x = target.x;
      this.y = target.y;
      this.c = this.next.c;
      this.r = this.next.r;
      this.next = null;

      if (this.state === GHOST_STATE.EATEN && this.c === this.spawn.c && this.r === this.spawn.r) {
        this.state = GHOST_STATE.NORMAL;
      }
      this.ensureNext(level, playerCell);
      return;
    }

    this.x += (dx / distance) * step;
    this.y += (dy / distance) * step;
  }

  ensureNext(level, playerCell) {
    if (this.next) return;

    const options = neighbors(level, this.c, this.r);
    if (options.length === 0) return;

    const reverse = { c: this.c - this.dir.dc, r: this.r - this.dir.dr };
    let candidates = options.filter((cell) => !(cell.c === reverse.c && cell.r === reverse.r));
    if (candidates.length === 0) candidates = options;

    if (this.state === GHOST_STATE.FRIGHTENED) {
      this.next = candidates[Math.floor(Math.random() * candidates.length)];
      this.dir = { dc: this.next.c - this.c, dr: this.next.r - this.r };
      return;
    }

    const target = this.state === GHOST_STATE.EATEN ? this.spawn : playerCell;
    const path = findPath(level, { c: this.c, r: this.r }, target);
    const preferred = path[0];
    const matching = preferred
      ? candidates.find((cell) => cell.c === preferred.c && cell.r === preferred.r)
      : null;

    this.next = matching || candidates[0];
    this.dir = { dc: this.next.c - this.c, dr: this.next.r - this.r };
  }
}
