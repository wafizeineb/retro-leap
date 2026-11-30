import { TILE } from "../core/constants.js";
import { rectsOverlap, tileRect } from "../core/utils.js";

export const MAZE_ORIGIN = Object.freeze({ x: 16, y: 40 });

export const MAZE_MAP = Object.freeze([
  "############################",
  "#P....#......o#..........G##",
  "#####.#.#####.#.###.#.###.##",
  "#.....#.....#.#.......#...##",
  "#.#.#####.#.#.#.#######.####",
  "#.#.#...........#.....#...##",
  "#.#.#.#.#.#######.#.#####.##",
  "#.#...#...#.......#.......##",
  "#.#########.#.#.#####.#.#.##",
  "#.#.........#.....#...#...##",
  "#.#.#####.#.#.#.#.#.#.#.#.##",
  "#.......#....o....#......E##",
  "############################",
  "############################",
]);

const WALKABLE = new Set([".", "o", "P", "G", "E"]);
const DIRECTIONS = Object.freeze([
  { dc: 0, dr: -1 },
  { dc: 1, dr: 0 },
  { dc: 0, dr: 1 },
  { dc: -1, dr: 0 },
]);

function centeredRect(col, row, size) {
  const offset = (TILE - size) / 2;
  return {
    x: MAZE_ORIGIN.x + col * TILE + offset,
    y: MAZE_ORIGIN.y + row * TILE + offset,
    w: size,
    h: size,
  };
}

export function parseMaze(map = MAZE_MAP) {
  const grid = map.map((row) => row.split(""));
  const rows = grid.length;
  const cols = grid[0].length;
  const walls = [];
  const pellets = [];
  const supers = [];
  const ghostSpawns = [];
  let playerSpawn = null;
  let exit = null;

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const cell = grid[r][c];
      if (cell === "#") {
        walls.push(tileRect(c, r, TILE, MAZE_ORIGIN.x, MAZE_ORIGIN.y));
      } else if (cell === ".") {
        pellets.push({ c, r, type: "pellet", rect: centeredRect(c, r, 4) });
      } else if (cell === "o") {
        supers.push({ c, r, type: "super", rect: centeredRect(c, r, 8) });
      } else if (cell === "G") {
        ghostSpawns.push({ c, r });
      } else if (cell === "P") {
        playerSpawn = { c, r, rect: centeredRect(c, r, 10) };
      } else if (cell === "E") {
        exit = { c, r, rect: centeredRect(c, r, 12) };
      }
    }
  }

  return {
    grid,
    rows,
    cols,
    walls,
    pellets,
    supers,
    ghostSpawns,
    playerSpawn,
    exit,
    totalPellets: pellets.length + supers.length,
  };
}

export function createMazeLevel() {
  const parsed = parseMaze();
  return {
    ...parsed,
    pellets: parsed.pellets.map((pellet) => ({ ...pellet, collected: false })),
    supers: parsed.supers.map((superCoin) => ({ ...superCoin, collected: false })),
    remaining: parsed.totalPellets,
  };
}

export function isWall(level, col, row) {
  if (row < 0 || row >= level.rows || col < 0 || col >= level.cols) return true;
  return level.grid[row][col] === "#";
}

export function neighbors(level, col, row) {
  return DIRECTIONS
    .map(({ dc, dr }) => ({ c: col + dc, r: row + dr }))
    .filter(({ c, r }) => !isWall(level, c, r));
}

export function findPath(level, start, goal) {
  const startKey = `${start.c},${start.r}`;
  const goalKey = `${goal.c},${goal.r}`;
  const cameFrom = new Map([[startKey, null]]);
  const queue = [{ c: start.c, r: start.r }];

  while (queue.length > 0) {
    const current = queue.shift();
    const key = `${current.c},${current.r}`;
    if (key === goalKey) break;

    for (const next of neighbors(level, current.c, current.r)) {
      const nextKey = `${next.c},${next.r}`;
      if (cameFrom.has(nextKey)) continue;
      cameFrom.set(nextKey, key);
      queue.push(next);
    }
  }

  if (!cameFrom.has(goalKey)) return [];

  const path = [];
  let cursor = goalKey;
  while (cameFrom.get(cursor) !== null) {
    const [c, r] = cursor.split(",").map(Number);
    path.unshift({ c, r });
    cursor = cameFrom.get(cursor);
  }
  return path;
}

export function canOccupy(level, rect) {
  const minX = MAZE_ORIGIN.x;
  const minY = MAZE_ORIGIN.y;
  const maxX = minX + level.cols * TILE;
  const maxY = minY + level.rows * TILE;

  if (rect.x < minX || rect.y < minY || rect.x + rect.w > maxX || rect.y + rect.h > maxY) {
    return false;
  }
  return !level.walls.some((wall) => rectsOverlap(rect, wall));
}

export function isWalkableCell(cell) {
  return WALKABLE.has(cell);
}
