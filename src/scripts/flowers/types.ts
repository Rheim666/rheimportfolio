export type FlowerId = 'pink-carnation' | 'carnation-bouquet' | 'white-carnation';
export type FlowerKind = 'stem' | 'leaf' | 'petal';

export interface FlowerArtwork {
  w: number;
  h: number;
  chars: string[];
  cols: string[];
}

export interface FlowerPalette {
  rose: boolean;
  bud: [number, number, number];
  flash: [number, number, number];
  glow: [number, number, number];
  glow2: [number, number, number];
}

export interface FlowerCell {
  x: number;
  y: number;
  ch: string;
  r: number;
  g: number;
  b: number;
  kind: FlowerKind;
  seed: number;
  phase: number;
  delay: number;
  hideAt?: number;
  duration?: number;
  anchorX?: number;
  anchorY?: number;
  vx0?: number;
  vy0?: number;
  headX?: number;
  headY?: number;
  distance?: number;
  angle?: number;
  budDelay?: number;
  openDelay?: number;
  inBud?: boolean;
}

export interface FlowerScene {
  width: number;
  height: number;
  cells: FlowerCell[];
  headX: number;
  headY: number;
  rootX: number;
  maxTime: number;
  palette: FlowerPalette;
}
