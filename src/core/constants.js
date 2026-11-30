export const VIEW = Object.freeze({ W: 480, H: 270 });
export const TILE = 16;
export const FIXED_DT = 1 / 60;
export const GRAVITY = 1400;
export const MAX_FALL = 760;
export const POWER_DURATION = 6;
export const BEST_SCORE_KEY = "retro-leap-best";

export const SCENE = Object.freeze({
  TITLE: "title",
  PLATFORMER: "platformer",
  TRANSITION: "transition",
  MAZE: "maze",
});

export const STATE = Object.freeze({
  TITLE: "title",
  PLAYING: "playing",
  PAUSED: "paused",
  DEAD: "dead",
  WIN: "win",
  TRANSITION: "transition",
});
