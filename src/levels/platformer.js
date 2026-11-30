import { TILE } from "../core/constants.js";

export function makePlatformerLevel() {
  const platforms = [];
  const coins = [];
  const enemies = [];
  const spikes = [];
  const decorations = [];

  const addGround = (x, y, w, h = 2) => {
    platforms.push({ x: x * TILE, y: y * TILE, w: w * TILE, h: h * TILE, type: "ground" });
  };
  const addBrick = (x, y, w = 1, h = 1) => {
    platforms.push({ x: x * TILE, y: y * TILE, w: w * TILE, h: h * TILE, type: "brick" });
  };
  const addCoin = (x, y) => {
    coins.push({
      x: x * TILE + 4,
      y: y * TILE + 4,
      w: 8,
      h: 8,
      baseY: y * TILE + 4,
      t: Math.random() * Math.PI * 2,
      collected: false,
    });
  };
  const addEnemy = (x, y, minX, maxX) => {
    enemies.push({
      x: x * TILE,
      y: y * TILE - 14,
      w: 14,
      h: 14,
      vx: 45,
      minX: minX * TILE,
      maxX: maxX * TILE,
      alive: true,
      squash: 0,
    });
  };
  const addSpikes = (x, y, w) => {
    spikes.push({ x: x * TILE, y: y * TILE, w: w * TILE, h: TILE });
  };
  const addTree = (x, y) => decorations.push({ type: "tree", x: x * TILE, y: y * TILE });
  const addBush = (x, y) => decorations.push({ type: "bush", x: x * TILE, y: y * TILE });

  addGround(0, 14, 28);
  addGround(32, 14, 18);
  addGround(54, 14, 16);
  addGround(74, 14, 20);
  addGround(98, 14, 24);
  addGround(126, 14, 18);
  addGround(148, 14, 22);
  addGround(174, 14, 16);
  addGround(194, 14, 46);

  addGround(28, 16, 4, 1);
  addGround(50, 16, 4, 1);
  addGround(70, 16, 4, 1);
  addGround(122, 16, 4, 1);
  addGround(170, 16, 4, 1);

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

  const coinXs = [11, 12, 19, 20, 37, 38, 39, 44, 59, 60, 65, 66, 67, 83, 84, 89, 90, 105, 106, 107, 108, 115, 133, 134, 135, 141, 155, 161, 162, 163, 181, 182, 183, 189, 201, 202, 203, 204];
  const coinYs = [9, 9, 7, 7, 9, 9, 9, 6, 9, 9, 6, 6, 6, 9, 9, 6, 6, 8, 8, 8, 8, 5, 9, 9, 9, 6, 9, 6, 6, 6, 9, 9, 9, 6, 9, 9, 9, 9];
  coinXs.forEach((x, index) => addCoin(x, coinYs[index]));

  [24, 25, 26, 27].forEach((x, index) => addCoin(x, [11, 10, 10, 11][index]));
  [70, 71, 72].forEach((x, index) => addCoin(x, [11, 10, 11][index]));
  [120, 121].forEach((x) => addCoin(x, 11));
  [168, 169].forEach((x) => addCoin(x, 11));

  addEnemy(14, 14, 8, 26);
  addEnemy(40, 14, 33, 48);
  addEnemy(60, 14, 55, 68);
  addEnemy(86, 14, 75, 92);
  addEnemy(110, 14, 99, 120);
  addEnemy(136, 14, 127, 142);
  addEnemy(156, 14, 149, 168);
  addEnemy(184, 14, 175, 188);
  addEnemy(208, 14, 195, 220);

  addSpikes(29, 13, 2);
  addSpikes(51, 13, 2);
  addSpikes(71, 13, 2);
  addSpikes(123, 13, 2);
  addSpikes(171, 13, 2);

  addTree(4, 10); addBush(7, 13); addTree(22, 10); addBush(34, 13);
  addTree(56, 10); addBush(62, 13); addTree(79, 10); addBush(100, 13);
  addTree(130, 10); addBush(150, 13); addTree(176, 10); addBush(198, 13);
  addTree(214, 10);

  const flag = { x: 228 * TILE, y: 7 * TILE, w: 12, h: 7 * TILE };

  return { platforms, coins, enemies, spikes, decorations, flag };
}
