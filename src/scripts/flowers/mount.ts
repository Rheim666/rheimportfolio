import type { FlowerArtwork, FlowerId } from './types';

export interface FlowerHandle {
  setVisible(visible: boolean): void;
  destroy(): void;
}

interface WorkerState {
  type: 'state';
  state: 'waiting' | 'bloom' | 'complete' | 'paused';
  bloomed: boolean;
}

interface WorkerReady {
  type: 'ready';
}

interface WorkerError {
  type: 'error';
  error: string;
}

type FlowerWorkerResponse = WorkerState | WorkerReady | WorkerError;

export async function mountFlower(host: HTMLElement, artwork: FlowerArtwork, id: FlowerId, signal?: AbortSignal): Promise<FlowerHandle | null> {
  if (signal?.aborted || !host.isConnected) return null;

  const canvas = document.createElement('canvas');
  canvas.className = 'flower-accent__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.dataset.live = 'true';
  host.replaceChildren(canvas);

  const offscreen = canvas.transferControlToOffscreen();

  const worker = new Worker(new URL('./animation.worker.ts', import.meta.url), { type: 'module' });
  let visible = true;
  let destroyed = false;
  let workerReady = false;
  let width = 1;
  let height = 1;
  let dpr = 1;
  let resolveReady!: () => void;
  let rejectReady!: (error: Error) => void;
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ready = new Promise<void>((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
  });

  const resizeObserver = new ResizeObserver(() => {
    const bounds = host.getBoundingClientRect();
    width = Math.max(bounds.width, 1);
    height = Math.max(bounds.height, 1);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    if (workerReady) {
      worker.postMessage({
        type: 'resize',
        width,
        height,
        dpr,
        mobile: window.matchMedia('(max-width: 700px)').matches
      });
    }
  });

  const removeListeners = () => {
    resizeObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    motionPreference.removeEventListener('change', onMotionChange);
    signal?.removeEventListener('abort', onAbort);
    worker.terminate();
  };
  const cleanup = () => {
    if (destroyed) return;
    destroyed = true;
    removeListeners();
    canvas.remove();
    delete host.dataset.flowerState;
    delete host.dataset.bloomed;
  };
  const onAbort = () => {
    cleanup();
    resolveReady();
  };
  const onVisibilityChange = () => {
    worker.postMessage({ type: 'visible', visible: visible && !document.hidden });
  };
  const onMotionChange = () => {
    worker.postMessage({ type: 'reduced-motion', enabled: motionPreference.matches });
  };

  worker.onmessage = (event: MessageEvent<FlowerWorkerResponse>) => {
    if (destroyed) return;
    if (event.data.type === 'ready') {
      workerReady = true;
      resolveReady();
      worker.postMessage({
        type: 'resize',
        width,
        height,
        dpr,
        mobile: window.matchMedia('(max-width: 700px)').matches
      });
    } else if (event.data.type === 'state') {
      host.dataset.flowerState = event.data.state;
      if (event.data.bloomed) host.dataset.bloomed = 'true';
      else delete host.dataset.bloomed;
    } else {
      const error = new Error(`Unable to render flower animation: ${event.data.error}`);
      if (workerReady) {
        console.error(`Unable to render the ${id} flower animation.`, error);
        host.dataset.flowerError = 'true';
      } else {
        cleanup();
        rejectReady(error);
      }
    }
  };
  worker.onerror = (event) => {
    const error = event.error ?? new Error(event.message || 'Flower animation worker failed.');
    if (workerReady) {
      console.error(`Unable to render the ${id} flower animation.`, error);
      host.dataset.flowerError = 'true';
    } else {
      cleanup();
      rejectReady(error);
    }
  };

  signal?.addEventListener('abort', onAbort, { once: true });
  resizeObserver.observe(host);
  document.addEventListener('visibilitychange', onVisibilityChange);
  motionPreference.addEventListener('change', onMotionChange);

  const bounds = host.getBoundingClientRect();
  width = Math.max(bounds.width, 1);
  height = Math.max(bounds.height, 1);
  dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  try {
    worker.postMessage({
      type: 'init',
      artwork,
      id,
      width,
      height,
      dpr,
      mobile: window.matchMedia('(max-width: 700px)').matches,
      visible: visible && !document.hidden,
      reducedMotion: motionPreference.matches,
      canvas: offscreen
    }, [offscreen]);
    await ready;
  } catch (error) {
    cleanup();
    throw error;
  }
  if (destroyed || signal?.aborted || !host.isConnected) return null;

  return {
    setVisible(nextVisible) {
      if (destroyed || visible === nextVisible) return;
      visible = nextVisible;
      worker.postMessage({ type: 'visible', visible: visible && !document.hidden });
    },
    destroy() {
      cleanup();
    }
  };
}
