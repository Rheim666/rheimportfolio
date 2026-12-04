export interface CanvasLease { release(): void }

const MAX_LIVE = 1;
let leases = 0;
interface Waiter {
  resolve(lease: CanvasLease | null): void;
  signal?: AbortSignal;
  onAbort?: () => void;
}
const waiters: Waiter[] = [];

function grant(waiter: Waiter): void {
  if (waiter.signal?.aborted) {
    waiter.resolve(null);
    return;
  }
  if (waiter.onAbort) waiter.signal?.removeEventListener('abort', waiter.onAbort);
  leases++;
  let released = false;
  waiter.resolve({
    release() {
      if (released) return;
      released = true;
      leases--;
      while (waiters.length) {
        const next = waiters.shift();
        if (next && !next.signal?.aborted) {
          grant(next);
          break;
        }
        next?.resolve(null);
      }
    }
  });
}

export function requestCanvas(id: string, signal?: AbortSignal): Promise<CanvasLease | null> {
  void id;
  return new Promise((resolve) => {
    if (signal?.aborted) {
      resolve(null);
      return;
    }
    const waiter: Waiter = { resolve, signal };
    if (leases < MAX_LIVE && waiters.length === 0) {
      grant(waiter);
      return;
    }
    waiter.onAbort = () => {
      const index = waiters.indexOf(waiter);
      if (index >= 0) waiters.splice(index, 1);
      resolve(null);
    };
    signal?.addEventListener('abort', waiter.onAbort, { once: true });
    waiters.push(waiter);
  });
}
export function liveCount(): number { return leases; }
export { MAX_LIVE };
