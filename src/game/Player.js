export class Player {
  constructor() {
    this.resetPlatformer();
  }

  resetPlatformer(x = 32, y = 160) {
    this.x = x;
    this.y = y;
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
    this.runTime = 0;
  }

  resetMaze(x, y) {
    this.resetPlatformer(x, y);
    this.w = 10;
    this.h = 10;
    this.onGround = true;
    this.coyote = 0;
    this.jumpBuffer = 0;
  }

  get rect() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }
}
