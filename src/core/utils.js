export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function tileRect(col, row, tile, originX = 0, originY = 0) {
  return { x: originX + col * tile, y: originY + row * tile, w: tile, h: tile };
}

export function tileCenter(col, row, tile, originX = 0, originY = 0) {
  return {
    x: originX + col * tile + tile / 2,
    y: originY + row * tile + tile / 2,
  };
}

export function worldToTile(x, y, tile, originX = 0, originY = 0) {
  return {
    c: Math.floor((x - originX) / tile),
    r: Math.floor((y - originY) / tile),
  };
}

export function padScore(score, size = 5) {
  return String(Math.max(0, Math.floor(score))).padStart(size, "0");
}
