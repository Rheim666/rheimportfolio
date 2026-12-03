export interface CanvasLease { release(): void }

const MAX_LIVE = 1;
let leases = 0;
const waiters: Array<(lease: CanvasLease) => void> = [];

export function requestCanvas(id: string): Promise<CanvasLease> {
  void id;
  return new Promise((resolve) => {
    const grant = () => {
      leases++;
      let released = false;
      resolve({ release() { if (released) return; released = true; leases--; const next = waiters.shift(); if (next) next(); } });
    };
    if (leases < MAX_LIVE) grant(); else waiters.push(grant);
  });
}
export function liveCount(): number { return leases; }
export { MAX_LIVE };
