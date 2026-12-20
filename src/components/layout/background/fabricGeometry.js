// Favorite 2 camera from the Combined preview.
export const CAMERA = Object.freeze({ zoom: 150, yaw: 38, pitch: -10, roll: -15, flipX: true, flipY: false });

export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function nodeCountForWidth(width) {
  return Math.round(260 + 340 * clamp((width - 600) / 680, 0, 1));
}

export function terrainForSeed(seed) {
  let value = seed >>> 0;
  function next() {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  }
  for (let i = 0; i < 3; i++) next();
  return {
    fold: .39 + next() * .28,
    ridge: .23 + next() * .22,
    foldPhase: (next() - .5) * 2.5,
    ridgePhase: (next() - .5) * 2.7,
    bend: (next() - .5) * 1.35,
    dipX: (next() - .5) * 1.55,
    dipZ: (next() - .5) * 1.08,
    depth: .88 + next() * .68,
    width: 1.38 + next() * 1.12,
  };
}

// Keep the Combined grid topology at its reference densities. At other widths,
// distribute vertices across rows to retain the exact approved responsive count.
const referenceRows = new Map([[260, 13], [345, 15], [476, 17], [600, 20]]);

export function createFabric(count, terrain) {
  const rows = referenceRows.get(count) ?? Math.round(13 + (count - 260) * 7 / 340);
  const points = [];
  const edges = [];
  const grid = [];
  const connect = (from, to) => edges.push([from, to]);
  for (let row = 0; row < rows; row++) {
    const first = points.length;
    const length = Math.round((row + 1) * count / rows) - first;
    grid.push({ first, length });
    const previous = grid[row - 1];
    for (let column = 0; column < length; column++) {
      const id = first + column;
      const fraction = column / (length - 1);
      const x = (fraction - .5) * 9.4 + Math.sin(column * 21.1 + row * 14.3) * .07;
      const z = (row / (rows - 1) - .5) * 6.4 + Math.cos(column * 15.2 - row * 30.1) * .068;
      const bendX = x - terrain.dipX - .9 * Math.sin(z * .62 + terrain.bend);
      points.push({
        id, x, z,
        foldBase: x * .96 + z * .42 + terrain.foldPhase,
        ridgeBase: z * 1.41 - x * .39 + terrain.ridgePhase,
        valley: Math.exp(-(bendX * bendX + (z - terrain.dipZ) ** 2 * .45) / terrain.width) * terrain.depth,
        fade: Math.max(.35, Math.min(1, (4.86 - Math.abs(x)) * 1.2, (3.49 - Math.abs(z)) * 1.66)),
        blue: (column * 17 + row * 23) % 29 < 6,
        neighbors: [],
      });
      if (column > 0) connect(id - 1, id);
      if (!previous) continue;
      const above = Math.round(fraction * (previous.length - 1));
      connect(previous.first + above, id);
      if (column > 0 && above > 0 && (row + column) % 4 === 0) connect(previous.first + above - 1, id);
    }
  }
  for (const [from, to] of edges) {
    points[from].neighbors.push(to);
    points[to].neighbors.push(from);
  }
  return { points, edges, grid };
}
