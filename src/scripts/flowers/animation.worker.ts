import yujiLatinUrl from '@fontsource/yuji-syuku/files/yuji-syuku-latin-400-normal.woff2?url';
import yujiLatinExtUrl from '@fontsource/yuji-syuku/files/yuji-syuku-latin-ext-400-normal.woff2?url';
import { buildFlowerScene } from './scene';
import type { FlowerArtwork, FlowerId, FlowerScene } from './types';

const SECONDS_PER_UNIT = 2.5;
const PETAL_DURATION = 0.42;
const BUD_X = 0.1;
const BUD_Y = 0.22;
const STEM_DURATION = 0.2;
const LEAF_DURATION = 0.26;

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (value: number) => value * value * (3 - 2 * value);
const easeOutCubic = (value: number) => 1 - Math.pow(1 - value, 3);
const easeOutBack = (value: number) => {
  const c1 = 1.15;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(value - 1, 3) + c1 * Math.pow(value - 1, 2);
};

interface InitMessage {
  type: 'init';
  artwork: FlowerArtwork;
  id: FlowerId;
  canvas: OffscreenCanvas;
  width: number;
  height: number;
  dpr: number;
  mobile: boolean;
  visible: boolean;
  reducedMotion: boolean;
}

interface ResizeMessage {
  type: 'resize';
  width: number;
  height: number;
  dpr: number;
  mobile: boolean;
}

type WorkerMessage = InitMessage | ResizeMessage | { type: 'visible'; visible: boolean } |
  { type: 'reduced-motion'; enabled: boolean };
type WorkerResponse =
  | { type: 'ready' }
  | { type: 'state'; state: 'waiting' | 'bloom' | 'complete' | 'paused'; bloomed: boolean }
  | { type: 'error'; error: string };
type RenderCell = FlowerScene['cells'][number] & { start: number; end: number };

let scene: FlowerScene | null = null;
let id: FlowerId | null = null;
let canvas: OffscreenCanvas | null = null;
let context: OffscreenCanvasRenderingContext2D | null = null;
let completedCanvas: OffscreenCanvas | null = null;
let completedContext: OffscreenCanvasRenderingContext2D | null = null;
let visible = false;
let reducedMotion = false;
let animationFrame = 0;
let lastTime = 0;
let bloom = 0;
let width = 0;
let height = 0;
let dpr = 1;
let mobile = false;
let cellWidth = 0;
let cellHeight = 0;
let fontSize = 0;
let originX = 0;
let originY = 0;
let startIndex = 0;
let endIndex = 0;
let cacheDirty = true;
let cells: RenderCell[] = [];
let cellsByStart: number[] = [];
let cellsByEnd: number[] = [];
let cached = new Uint8Array();
let activeCells = new Set<number>();
let horizontalScale: Record<FlowerId, number> = {
  'pink-carnation': 1.45,
  'white-carnation': 1.9,
  'carnation-bouquet': 1.95
};

function post(response: WorkerResponse, transfer: Transferable[] = []) {
  self.postMessage(response, transfer);
}

function setState(state: 'waiting' | 'bloom' | 'complete' | 'paused') {
  if (!scene) return;
  post({ type: 'state', state, bloomed: bloom >= scene.maxTime });
}

function resize(nextWidth: number, nextHeight: number, nextDpr: number, nextMobile: boolean) {
  if (!scene || !canvas || !context || !completedCanvas || !completedContext) return;
  width = Math.max(nextWidth, 1);
  height = Math.max(nextHeight, 1);
  dpr = Math.min(nextDpr || 1, 1.5);
  mobile = nextMobile;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  completedCanvas.width = canvas.width;
  completedCanvas.height = canvas.height;
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  completedContext.setTransform(dpr, 0, 0, dpr, 0, 0);
  cellHeight = Math.min(
    height * 0.97 / scene.height,
    width * (mobile ? 2 : 1) / (scene.width * 0.6)
  );
  cellWidth = cellHeight * 0.6;
  fontSize = cellHeight * 1.02;
  originX = (width - scene.width * cellWidth) / 2;
  originY = (height - scene.height * cellHeight) / 2;
  cached.fill(0);
  activeCells.clear();
  startIndex = 0;
  endIndex = 0;
  cacheDirty = true;
}

function drawCell(target: OffscreenCanvasRenderingContext2D, index: number, at: number) {
  const cell = cells[index];
  let x = originX + (cell.x + 0.5) * cellWidth;
  let y = originY + (cell.y + 0.5) * cellHeight;
  let alpha = 1;
  let red = cell.r;
  let green = cell.g;
  let blue = cell.b;

  if (cell.kind === 'stem') {
    const progress = clamp((at - cell.delay) / STEM_DURATION);
    if (progress <= 0) return;
    const ease = easeOutCubic(progress);
    y += (1 - ease) * cellHeight * 0.9;
    alpha = smooth(progress);
    if (cell.hideAt !== undefined) alpha *= 1 - smooth(clamp((at - cell.hideAt) / 0.3));
    const fresh = 1 - ease;
    red = lerp(red, 190, fresh * 0.55);
    green = lerp(green, 240, fresh * 0.55);
    blue = lerp(blue, 160, fresh * 0.55);
  } else if (cell.kind === 'leaf') {
    const progress = clamp((at - cell.delay) / (cell.duration ?? LEAF_DURATION));
    if (progress <= 0) return;
    const anchorX = originX + ((cell.anchorX ?? cell.x) + 0.5) * cellWidth;
    const anchorY = originY + ((cell.anchorY ?? cell.y) + 0.5) * cellHeight;
    const ease = easeOutBack(progress);
    x = lerp(anchorX, x, ease);
    y = lerp(anchorY, y, ease);
    alpha = smooth(clamp(progress * 1.5));
  } else {
    const bud = smooth(clamp((at - (cell.budDelay ?? 0)) / 0.14));
    const open = clamp((at - (cell.openDelay ?? 0)) / PETAL_DURATION);
    if (bud <= 0 && open <= 0) return;
    const opening = easeOutCubic(open);
    const scaleX = BUD_X + (1 - BUD_X) * easeOutBack(open);
    const scaleY = BUD_Y + (1 - BUD_Y) * easeOutCubic(clamp(open * 1.35));
    const swelling = lerp(0.45 + 0.55 * bud, 1, opening);
    const velocityX = cell.vx0 ?? 0;
    const velocityY = cell.vy0 ?? 0;
    const dx = velocityX * cellWidth * scaleX * swelling;
    const dy = velocityY * cellHeight * scaleY * swelling;
    const rotation = -Math.tanh(velocityX / 10) * (1 - opening) * 0.6;
    const centerHeadX = originX + ((cell.headX ?? cell.x) + 0.5) * cellWidth;
    const centerHeadY = originY + ((cell.headY ?? cell.y) + 0.5) * cellHeight;
    x = centerHeadX + dx * Math.cos(rotation) - dy * Math.sin(rotation);
    y = centerHeadY + dx * Math.sin(rotation) + dy * Math.cos(rotation);
    alpha = bud * (cell.inBud ? 1 : smooth(clamp(open * 4)));
    const shade = 1 - opening;
    red = lerp(red, scene!.palette.bud[0], shade * 0.72);
    green = lerp(green, scene!.palette.bud[1], shade * 0.72);
    blue = lerp(blue, scene!.palette.bud[2], shade * 0.72);
    const flash = Math.sin(open * Math.PI) * 0.22;
    red = lerp(red, scene!.palette.flash[0], flash);
    green = lerp(green, scene!.palette.flash[1], flash);
    blue = lerp(blue, scene!.palette.flash[2], flash);
  }

  target.fillStyle = `rgba(${Math.round(clamp(red, 0, 255))}, ${Math.round(clamp(green, 0, 255))}, ${Math.round(clamp(blue, 0, 255))}, ${clamp(alpha)})`;
  target.fillText(cell.ch, x, y);
}

function draw() {
  if (!scene || !context || !completedContext || !canvas) return;
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.clearRect(0, 0, width, height);
  context.save();
  context.translate(width / 2, 0);
  context.scale(mobile ? 1 : horizontalScale[id!], 1);
  context.translate(-width / 2, 0);
  completedContext.save();
  completedContext.translate(width / 2, 0);
  completedContext.scale(mobile ? 1 : horizontalScale[id!], 1);
  completedContext.translate(-width / 2, 0);

  const grown = smooth(clamp(bloom / 0.85));
  const centerX = originX + (scene.headX + 0.5) * cellWidth;
  const centerY = originY + (scene.headY + 0.5) * cellHeight;
  const glowRadius = Math.max(cellWidth * scene.width * 0.17, cellHeight * 12);
  const glow = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, glowRadius);
  const [glowR, glowG, glowB] = scene.palette.glow;
  const [glow2R, glow2G, glow2B] = scene.palette.glow2;
  glow.addColorStop(0, `rgba(${glowR}, ${glowG}, ${glowB}, ${0.11 * grown})`);
  glow.addColorStop(0.52, `rgba(${glow2R}, ${glow2G}, ${glow2B}, ${0.06 * grown})`);
  glow.addColorStop(1, `rgba(${glow2R}, ${glow2G}, ${glow2B}, 0)`);
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);

  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = `400 ${fontSize}px "Yuji Syuku", "Noto Sans JP Variable", serif`;
  completedContext.textAlign = 'center';
  completedContext.textBaseline = 'middle';
  completedContext.font = context.font;

  if (cacheDirty) {
    activeCells.clear();
    for (let index = 0; index < cells.length; index++) {
      const cell = cells[index];
      if (bloom >= cell.end) {
        drawCell(completedContext, index, cell.end);
        cached[index] = 1;
      } else if (bloom >= cell.start) {
        activeCells.add(index);
      }
    }
    while (startIndex < cellsByStart.length && cells[cellsByStart[startIndex]].start <= bloom) startIndex++;
    while (endIndex < cellsByEnd.length && cells[cellsByEnd[endIndex]].end <= bloom) endIndex++;
    cacheDirty = false;
  } else {
    while (startIndex < cellsByStart.length && cells[cellsByStart[startIndex]].start <= bloom) {
      const index = cellsByStart[startIndex++];
      if (cells[index].end > bloom) activeCells.add(index);
    }
    while (endIndex < cellsByEnd.length && cells[cellsByEnd[endIndex]].end <= bloom) {
      const index = cellsByEnd[endIndex++];
      if (!cached[index]) {
        drawCell(completedContext, index, cells[index].end);
        cached[index] = 1;
      }
      activeCells.delete(index);
    }
  }
  completedContext.restore();
  context.restore();
  context.drawImage(completedCanvas!, 0, 0, width, height);

  context.save();
  context.translate(width / 2, 0);
  context.scale(mobile ? 1 : horizontalScale[id!], 1);
  context.translate(-width / 2, 0);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = `400 ${fontSize}px "Yuji Syuku", "Noto Sans JP Variable", serif`;
  for (const index of activeCells) drawCell(context, index, bloom);
  context.restore();
}

function renderFrame() {
  if (!scene || !canvas) return;
  draw();
  if (bloom >= scene.maxTime) setState('complete');
}

function schedule() {
  if (!visible || reducedMotion || animationFrame || !scene) return;
  animationFrame = self.requestAnimationFrame((now) => {
    animationFrame = 0;
    if (!visible || !scene) return;
    if (lastTime) bloom = Math.min(scene.maxTime, bloom + (now - lastTime) / 1000 / SECONDS_PER_UNIT);
    lastTime = now;
    renderFrame();
    if (bloom < scene.maxTime) schedule();
  });
}

async function initialize(message: InitMessage) {
  const [latinFont, extendedFont] = await Promise.all([
    new FontFace('Yuji Syuku', `url(${yujiLatinUrl})`).load(),
    new FontFace('Yuji Syuku', `url(${yujiLatinExtUrl})`).load()
  ]);
  self.fonts.add(latinFont);
  self.fonts.add(extendedFont);
  scene = buildFlowerScene(message.artwork, message.id);
  id = message.id;
  canvas = message.canvas;
  context = canvas.getContext('2d', { alpha: true });
  completedCanvas = new OffscreenCanvas(1, 1);
  completedContext = completedCanvas.getContext('2d', { alpha: true });
  if (!context || !completedContext) throw new Error('Unable to create the flower worker canvas context.');
  cells = scene.cells.map((cell): RenderCell => {
    const start = cell.kind === 'petal' ? Math.min(cell.budDelay ?? 0, cell.openDelay ?? 0) : cell.delay;
    const end = cell.kind === 'stem'
      ? Math.max(cell.delay + STEM_DURATION, cell.hideAt === undefined ? 0 : cell.hideAt + 0.3)
      : cell.kind === 'leaf'
        ? cell.delay + (cell.duration ?? LEAF_DURATION)
        : Math.max((cell.budDelay ?? 0) + 0.14, (cell.openDelay ?? 0) + PETAL_DURATION);
    return { ...cell, start, end };
  });
  cellsByStart = cells.map((_, index) => index).sort((a, b) => cells[a].start - cells[b].start);
  cellsByEnd = cells.map((_, index) => index).sort((a, b) => cells[a].end - cells[b].end);
  cached = new Uint8Array(cells.length);
  activeCells = new Set();
  reducedMotion = message.reducedMotion;
  visible = message.visible;
  resize(message.width, message.height, message.dpr, message.mobile);
  post({ type: 'ready' });
  setState('waiting');
  if (reducedMotion) {
    bloom = scene.maxTime;
    renderFrame();
    setState('complete');
  } else if (visible) {
    bloom = 0;
    lastTime = 0;
    setState('bloom');
    schedule();
  }
}

self.onmessage = (event: MessageEvent<WorkerMessage>) => {
  try {
    const message = event.data;
    if (message.type === 'init') {
      void initialize(message).catch((error: unknown) => {
        post({ type: 'error', error: error instanceof Error ? error.message : String(error) });
      });
      return;
    }
    if (!scene) return;
    if (message.type === 'resize') {
      resize(message.width, message.height, message.dpr, message.mobile);
      renderFrame();
      return;
    }
    if (message.type === 'visible') {
      visible = message.visible;
      if (animationFrame) self.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      lastTime = 0;
      if (visible) {
        if (reducedMotion) {
          bloom = scene.maxTime;
          renderFrame();
          setState('complete');
        } else {
          setState('bloom');
          schedule();
        }
      } else {
        setState('paused');
      }
      return;
    }
    if (message.type === 'reduced-motion') {
      reducedMotion = message.enabled;
      if (animationFrame) self.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      if (reducedMotion) {
        bloom = scene.maxTime;
        renderFrame();
        setState('complete');
      } else if (visible && bloom < scene.maxTime) {
        lastTime = 0;
        setState('bloom');
        schedule();
      }
      return;
    }
  } catch (error) {
    post({ type: 'error', error: error instanceof Error ? error.message : String(error) });
  }
};
