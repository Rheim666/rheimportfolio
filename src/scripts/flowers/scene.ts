import type { FlowerArtwork, FlowerCell, FlowerId, FlowerPalette, FlowerScene } from './types';

const STEM = 0;
const LEAF = 1;
const PETAL = 2;
const STEM_DURATION = 0.2;
const LEAF_DURATION = 0.26;
const PETAL_DURATION = 0.42;
const HEAD_STAGGER = 0.075;
const BUD_X = 0.1;
const BUD_Y = 0.22;

const palette: FlowerPalette = {
  rose: true,
  bud: [96, 26, 58],
  flash: [255, 160, 195],
  glow: [210, 50, 100],
  glow2: [140, 25, 70]
};
const whitePalette: FlowerPalette = {
  rose: false,
  bud: [118, 150, 108],
  flash: [255, 255, 246],
  glow: [170, 175, 215],
  glow2: [95, 100, 150]
};

const configs: Record<FlowerId, { pad: number; root: number; heads: [number, number][]; palette?: FlowerPalette }> = {
  'pink-carnation': { pad: 14, root: 79, heads: [[57, 18], [111, 21], [138, 38], [31, 43], [88, 45]] },
  'carnation-bouquet': { pad: 4, root: 64, heads: [[32, 11], [76, 15], [47, 27], [27, 36]] },
  'white-carnation': { pad: 10, root: 49, heads: [[27, 23], [58, 13], [71, 30]], palette: whitePalette }
};

interface RawCell {
  x: number;
  y: number;
  ch: string;
  r: number;
  g: number;
  b: number;
  max: number;
  min: number;
  colorKind: 'green' | 'pink' | 'neutral';
  candidate: boolean;
  kind: typeof STEM | typeof LEAF | typeof PETAL;
  head?: number;
  anchor?: PathPoint;
  pathDistance?: number;
  output?: FlowerCell;
}

interface Head {
  x: number;
  y: number;
  maxDistance: number;
  endX: number;
  endY: number;
  start: number;
}

interface PathPoint {
  x: number;
  y: number;
  usage: number;
  delay: number;
  dx: number;
}

class MinHeap {
  private values: [number, number][] = [];
  get size() { return this.values.length; }
  push(distance: number, index: number) {
    const values = this.values;
    values.push([distance, index]);
    let child = values.length - 1;
    while (child > 0) {
      const parent = (child - 1) >> 1;
      if (values[parent][0] <= values[child][0]) break;
      [values[parent], values[child]] = [values[child], values[parent]];
      child = parent;
    }
  }
  pop(): [number, number] {
    const values = this.values;
    const top = values[0];
    const last = values.pop()!;
    if (values.length) {
      values[0] = last;
      let parent = 0;
      for (;;) {
        const left = parent * 2 + 1;
        const right = left + 1;
        let next = parent;
        if (left < values.length && values[left][0] < values[next][0]) next = left;
        if (right < values.length && values[right][0] < values[next][0]) next = right;
        if (next === parent) break;
        [values[parent], values[next]] = [values[next], values[parent]];
        parent = next;
      }
    }
    return top;
  }
}

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (value: number) => value * value * (3 - 2 * value);
const hash = (x: number, y: number) => {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

export function buildFlowerScene(source: FlowerArtwork, id: FlowerId): FlowerScene {
  const config = configs[id];
  const colors = config.palette ?? palette;
  const width = source.w;
  const height = source.h;
  const totalHeight = height + config.pad;
  const grid: (RawCell | null)[][] = Array.from({ length: height }, () => new Array(width).fill(null));
  const raw: RawCell[] = [];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const ch = source.chars[y][x];
      if (ch === ' ') continue;
      const offset = x * 6;
      const r = Number.parseInt(source.cols[y].slice(offset, offset + 2), 16);
      const g = Number.parseInt(source.cols[y].slice(offset + 2, offset + 4), 16);
      const b = Number.parseInt(source.cols[y].slice(offset + 4, offset + 6), 16);
      const max = Math.max(r, g, b);
      if (max < 26) continue;
      const colorKind = g > r + 5 && g > b + 5 ? 'green' : r > g + 12 ? 'pink' : 'neutral';
      const cell: RawCell = {
        x, y, ch, r, g, b, max, min: Math.min(r, g, b), colorKind,
        candidate: false, kind: PETAL
      };
      grid[y][x] = cell;
      raw.push(cell);
    }
  }

  const countAround = (x: number, y: number, radius: number, kind: RawCell['colorKind']) => {
    let count = 0;
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (!dx && !dy) continue;
        if (grid[y + dy]?.[x + dx]?.colorKind === kind) count++;
      }
    }
    return count;
  };

  for (const cell of raw) {
    const greens = countAround(cell.x, cell.y, 2, 'green');
    const pinks = countAround(cell.x, cell.y, 2, 'pink');
    cell.candidate = cell.colorKind === 'green'
      ? pinks < 10
      : cell.colorKind === 'neutral' && greens > pinks && greens >= 3;
  }

  const headCells = raw.filter(cell => !cell.candidate);
  let centers = config.heads.map(([x, y]) => [x * 0.6, y]);
  const nearestHead = (x: number, y: number) => {
    let nearest = 0;
    let bestDistance = Number.POSITIVE_INFINITY;
    centers.forEach(([headX, headY], index) => {
      const distance = (headX - x) ** 2 + (headY - y) ** 2;
      if (distance < bestDistance) {
        bestDistance = distance;
        nearest = index;
      }
    });
    return nearest;
  };
  for (let iteration = 0; iteration < 4; iteration++) {
    const accumulators = centers.map(() => [0, 0, 0]);
    for (const cell of headCells) {
      const index = nearestHead(cell.x * 0.6, cell.y);
      accumulators[index][0] += cell.x * 0.6;
      accumulators[index][1] += cell.y;
      accumulators[index][2]++;
    }
    centers = centers.map((center, index) => {
      const accumulator = accumulators[index];
      return accumulator[2]
        ? [accumulator[0] / accumulator[2], accumulator[1] / accumulator[2]]
        : center;
    });
  }

  const heads: Head[] = centers.map(([x, y]) => ({
    x: x / 0.6, y, maxDistance: 1, endX: 0, endY: 0, start: 0
  }));
  for (const cell of headCells) {
    const index = nearestHead(cell.x * 0.6, cell.y);
    cell.head = index;
    const head = heads[index];
    head.maxDistance = Math.max(head.maxDistance, Math.hypot((cell.x - head.x) * 0.6, cell.y - head.y));
  }
  for (const head of heads) {
    const radiusY = BUD_Y * Math.max(1, ...headCells.filter(cell => cell.head === heads.indexOf(head)).map(cell => Math.abs(cell.y - head.y))) + 1.2;
    head.endX = Math.round(head.x);
    head.endY = Math.round(head.y + radiusY * 0.5);
  }
  [...heads]
    .sort((a, b) => Math.hypot((a.x - config.root) * 0.6, totalHeight - a.y) - Math.hypot((b.x - config.root) * 0.6, totalHeight - b.y))
    .forEach((head, index) => { head.start = index * HEAD_STAGGER; });

  const cost = new Float32Array(width * totalHeight).fill(1);
  for (const cell of raw) cost[cell.y * width + cell.x] = cell.candidate ? 0.3 : 1.6;
  for (let y = height; y < totalHeight; y++) {
    for (let x = 0; x < width; x++) {
      if (Math.abs(x - config.root) > 1) cost[y * width + x] = 60;
    }
  }

  const distance = new Float64Array(width * totalHeight).fill(1e9);
  const parent = new Int32Array(width * totalHeight).fill(-1);
  const rootIndex = (totalHeight - 1) * width + Math.round(config.root);
  const heap = new MinHeap();
  distance[rootIndex] = 0;
  heap.push(0, rootIndex);
  const moves: [number, number, number][] = [
    [0, -1, 1], [1, -1, 1.25], [-1, -1, 1.25], [1, 0, 2.6],
    [-1, 0, 2.6], [0, 1, 3], [1, 1, 3.2], [-1, 1, 3.2]
  ];
  while (heap.size) {
    const [current, index] = heap.pop();
    if (current > distance[index]) continue;
    const x = index % width;
    const y = Math.floor(index / width);
    for (const [dx, dy, factor] of moves) {
      const nextX = x + dx;
      const nextY = y + dy;
      if (nextX < 0 || nextX >= width || nextY < 0 || nextY >= totalHeight) continue;
      const nextIndex = nextY * width + nextX;
      const nextDistance = current + factor * cost[nextIndex];
      if (nextDistance < distance[nextIndex]) {
        distance[nextIndex] = nextDistance;
        parent[nextIndex] = index;
        heap.push(nextDistance, nextIndex);
      }
    }
  }

  const stemInfo = new Map<number, PathPoint>();
  const pathPoints: PathPoint[] = [];
  for (const head of heads) {
    let index = head.endY * width + head.endX;
    const chain: number[] = [];
    for (let guard = 0; index !== -1 && guard < 5000; guard++) {
      chain.push(index);
      index = parent[index];
    }
    chain.reverse();
    let points = chain.map(value => [value % width, Math.floor(value / width)]);
    for (let pass = 0; pass < 3; pass++) {
      const previous = points.map(point => [...point]);
      for (let i = 1; i < points.length - 1; i++) {
        let x = 0, y = 0, count = 0;
        for (let j = -4; j <= 4; j++) {
          const point = previous[i + j];
          if (point) { x += point[0]; y += point[1]; count++; }
        }
        points[i] = [x / count, y / count];
      }
    }
    const along: [number, number][] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const [x0, y0] = points[i];
      const [x1, y1] = points[i + 1];
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
      for (let step = 0; step < steps; step++) {
        const x = Math.round(lerp(x0, x1, step / steps));
        const y = Math.round(lerp(y0, y1, step / steps));
        const last = along[along.length - 1];
        if (!last || last[0] !== x || last[1] !== y) along.push([x, y]);
      }
    }
    const lastPoint = points[points.length - 1];
    if (lastPoint) along.push([Math.round(lastPoint[0]), Math.round(lastPoint[1])]);
    along.forEach(([x, y], position) => {
      if (x < 0 || x >= width || y < 0 || y >= totalHeight) return;
      const fraction = position / Math.max(1, along.length - 1);
      const previous = along[Math.max(0, position - 3)];
      const next = along[Math.min(along.length - 1, position + 3)];
      const key = y * width + x;
      const old = stemInfo.get(key);
      const delay = head.start + 0.02 + fraction * 0.34;
      if (!old) stemInfo.set(key, { x, y, usage: 1, delay, dx: next[0] - previous[0] });
      else {
        old.usage++;
        if (delay < old.delay) {
          old.delay = delay;
          old.dx = next[0] - previous[0];
        }
      }
    });
  }
  pathPoints.push(...stemInfo.values());

  for (const cell of raw) {
    if (!cell.candidate) continue;
    let nearest: PathPoint | undefined;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (let y = Math.max(0, cell.y - 7); y <= Math.min(totalHeight - 1, cell.y + 7); y++) {
      for (let x = Math.max(0, cell.x - 12); x <= Math.min(width - 1, cell.x + 12); x++) {
        const point = stemInfo.get(y * width + x);
        if (!point) continue;
        const nextDistance = Math.hypot((point.x - cell.x) * 0.6, point.y - cell.y);
        if (nextDistance < bestDistance) {
          bestDistance = nextDistance;
          nearest = point;
        }
      }
    }
    if (nearest && bestDistance <= 7 && cell.y >= 0) {
      cell.kind = LEAF;
      cell.anchor = nearest;
      cell.pathDistance = bestDistance;
    } else {
      cell.kind = PETAL;
      cell.head = nearestHead(cell.x * 0.6, cell.y);
    }
  }

  const cells: FlowerCell[] = [];
  for (const cell of raw) {
    const pale = cell.min >= 165 && cell.max - cell.min <= 45;
    const luminance = 0.299 * cell.r + 0.587 * cell.g + 0.114 * cell.b;
    const gain = luminance < 90 ? 1.45 : luminance < 150 ? 1.2 : 1.05;
    let r = Math.min(255, cell.r * gain + 6);
    let g = Math.min(255, cell.g * gain + 4);
    let b = Math.min(255, cell.b * gain + 6);
    if (pale && cell.kind === PETAL && colors.rose) {
      r = lerp(r, 255, 0.62) * 0.92;
      g = lerp(g, 150, 0.62) * 0.92;
      b = lerp(b, 182, 0.62) * 0.92;
    } else if (pale && cell.kind === LEAF) {
      r = lerp(r, 150, 0.6);
      g = lerp(g, 208, 0.6);
      b = lerp(b, 135, 0.6);
    } else if (cell.kind === LEAF) {
      r *= 0.86;
      g = Math.min(255, g * 1.1);
      b *= 0.95;
    }
    const output: FlowerCell = {
      x: cell.x, y: cell.y, ch: cell.ch, r, g, b,
      kind: cell.kind === STEM ? 'stem' : cell.kind === LEAF ? 'leaf' : 'petal',
      seed: hash(cell.x, cell.y),
      phase: hash(cell.y, cell.x) * Math.PI * 2,
      delay: 0
    };
    cell.output = output;
    if (cell.kind === LEAF && cell.anchor) {
      output.anchorX = cell.anchor.x;
      output.anchorY = cell.anchor.y;
      output.duration = LEAF_DURATION;
      output.delay = cell.anchor.delay + 0.03 + (cell.pathDistance ?? 0) * 0.012 + output.seed * 0.03;
    } else if (cell.kind === PETAL) {
      const head = heads[cell.head ?? 0];
      const vx = cell.x - head.x;
      const vy = cell.y - head.y;
      const radialDistance = Math.hypot(vx * 0.6, vy);
      output.vx0 = vx;
      output.vy0 = vy;
      output.headX = head.x;
      output.headY = head.y;
      output.distance = clamp(radialDistance / head.maxDistance, 0, 1.2);
      output.angle = Math.atan2(vy, vx * 0.6);
      output.budDelay = head.start + 0.33 + output.distance * 0.05 + output.seed * 0.05;
      output.openDelay = head.start + 0.54 + output.distance * 0.5 + 0.05 * Math.sin(output.angle * 5 + output.distance * 5) + output.seed * 0.05;
      output.inBud = output.seed < 0.1;
    }
    cells.push(output);
  }

  const openAt: (number | undefined)[][] = Array.from({ length: height }, () => new Array(width).fill(undefined));
  for (const cell of raw) {
    if (cell.kind === PETAL && cell.output?.openDelay !== undefined) {
      openAt[cell.y][cell.x] = cell.output.openDelay;
    }
  }

  for (const point of pathPoints) {
    const thickness = point.usage >= 3 ? 3 : 2;
    const glyph = point.dx >= 1 ? '/' : point.dx <= -1 ? '\\' : '|';
    const left = point.x - (thickness === 3 ? 1 : 0);
    for (let offset = 0; offset < thickness; offset++) {
      const x = left + offset;
      if (x < 0 || x >= width) continue;
      const under = grid[point.y]?.[x];
      if (under?.kind === LEAF) continue;
      const seed = hash(x * 3.1, point.y * 1.7);
      const shade = lerp(1, 0.5, thickness > 1 ? offset / (thickness - 1) : 0.3) * (0.9 + 0.2 * seed);
      const output: FlowerCell = {
        x, y: point.y,
        ch: offset === 0 || offset === thickness - 1 ? glyph : seed > 0.5 ? ':' : '|',
        r: 80 * shade + 40, g: 190 * shade + 55, b: 105 * shade + 40,
        kind: 'stem', seed, phase: seed * Math.PI * 2,
        delay: point.delay + seed * 0.012
      };
      let firstPetalOpen = Number.POSITIVE_INFINITY;
      let nearbyPetals = 0;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const opening = openAt[point.y + dy]?.[x + dx];
          if (opening !== undefined) {
            nearbyPetals++;
            firstPetalOpen = Math.min(firstPetalOpen, opening);
          }
        }
      }
      if ((under || nearbyPetals >= 6) && Number.isFinite(firstPetalOpen)) {
        output.hideAt = firstPetalOpen + 0.1;
      }
      cells.push(output);
    }
  }

  cells.sort((a, b) => ({ stem: STEM, leaf: LEAF, petal: PETAL }[a.kind] - { stem: STEM, leaf: LEAF, petal: PETAL }[b.kind]));
  const maxTime = Math.max(...cells.map(cell => cell.kind === 'petal'
    ? (cell.openDelay ?? 0) + PETAL_DURATION
    : cell.delay + (cell.kind === 'leaf' ? LEAF_DURATION : STEM_DURATION))) + 0.03;
  const petalCells = cells.filter(cell => cell.kind === 'petal');
  return {
    width,
    height: totalHeight,
    cells,
    headX: petalCells.reduce((sum, cell) => sum + cell.x, 0) / petalCells.length,
    headY: petalCells.reduce((sum, cell) => sum + cell.y, 0) / petalCells.length,
    rootX: config.root,
    maxTime,
    palette: colors
  };
}
