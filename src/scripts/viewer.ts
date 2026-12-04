import type { GalleryItem } from '../data/galleryItems';

export function initViewer(): void {
  const dialog = document.querySelector<HTMLDialogElement>('dialog#artwork-viewer');
  const dataEl = document.querySelector<HTMLScriptElement>('script#viewer-data');
  if (!dialog || !dataEl) return;
  const items = JSON.parse(dataEl.textContent || '[]') as GalleryItem[];
  let group: string = '';
  let currentId = '';
  let scale = 1;
  let origin: HTMLElement | null = null;

  const image = dialog.querySelector<HTMLImageElement>('#viewer-image')!;
  const imageStatus = dialog.querySelector<HTMLElement>('.viewer-image-status')!;
  const title = dialog.querySelector<HTMLElement>('#viewer-title')!;
  const indexLabel = dialog.querySelector<HTMLElement>('#viewer-index')!;
  const meta = dialog.querySelector<HTMLElement>('#viewer-meta')!;
  const description = dialog.querySelector<HTMLElement>('#viewer-description')!;
  const zoomControls = dialog.querySelector<HTMLElement>('.zoom-controls')!;
  const stage = dialog.querySelector<HTMLElement>('.viewer-stage')!;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let closing = false;
  let closeAnimation: Animation | null = null;
  let closeToken = 0;
  let panX = 0;
  let panY = 0;
  let pointerStart: { x: number; y: number } | null = null;

  function render(id: string) {
    const item = items.find((entry) => entry.id === id);
    if (!item) return;
    currentId = id;
    title.textContent = item.title;
    const itemIndex = items.filter((entry) => entry.group === group).findIndex((entry) => entry.id === id);
    indexLabel.textContent = String(itemIndex + 1).padStart(2, '0');
    meta.textContent = `${item.year} · ${item.medium}`;
    description.textContent = item.description || '';
    description.hidden = !item.description;
    image.alt = item.alt;
    scale = 1;
    panX = 0;
    panY = 0;
    image.style.transform = '';
    if (image.dataset.fullFor !== id) {
      image.dataset.fullFor = id;
      delete image.dataset.failedFor;
      image.dataset.loading = '';
      stage.dataset.loading = '';
      imageStatus.textContent = 'Loading artwork…';
      image.src = item.fullSrc;
    } else if (image.complete && image.naturalWidth > 0) {
      delete image.dataset.loading;
      delete stage.dataset.loading;
      imageStatus.textContent = '';
    } else if (image.dataset.failedFor === id) {
      delete image.dataset.loading;
      delete stage.dataset.loading;
      imageStatus.textContent = 'This artwork could not be loaded. Please try another artwork.';
    } else {
      image.dataset.loading = '';
      stage.dataset.loading = '';
      imageStatus.textContent = 'Loading artwork…';
    }
    image.classList.remove('is-entering');
    void image.offsetWidth;
    image.classList.add('is-entering');
    zoomControls.hidden = item.group !== 'selfdev';
  }

  function open(id: string, opener: HTMLElement) {
    const item = items.find((entry) => entry.id === id);
    if (!item) return;
    closeToken++;
    closeAnimation?.cancel();
    closeAnimation = null;
    closing = false;
    dialog.style.removeProperty('opacity');
    dialog.style.removeProperty('transform');
    origin = opener;
    group = item.group;
    render(id);
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';
    dialog.querySelector<HTMLButtonElement>('.viewer-close')?.focus();
  }

  function applyImageTransform() {
    image.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${scale})`;
  }

  async function close() {
    if (!dialog.open || closing) return;
    closing = true;
    const token = ++closeToken;
    if (!reduceMotion.matches) {
      try {
        closeAnimation = dialog.animate(
          [{ opacity: 1, transform: 'translateY(0) scale(1)' }, { opacity: 0, transform: 'translateY(18px) scale(.97)' }],
          { duration: 220, easing: 'ease-in', fill: 'forwards' }
        );
        await closeAnimation.finished;
      } catch {
        if (token !== closeToken) return;
      }
    }
    if (token !== closeToken) return;
    closeAnimation?.cancel();
    closeAnimation = null;
    dialog.close();
    dialog.style.removeProperty('opacity');
    dialog.style.removeProperty('transform');
    document.body.style.overflow = '';
    closing = false;
    origin?.focus();
  }

  document.querySelectorAll<HTMLElement>('[data-viewer-id]').forEach((button) => {
    button.addEventListener('click', () => open(button.dataset.viewerId!, button));
  });
  document.addEventListener('viewer:open', ((event: CustomEvent) => {
    const id = event.detail?.id;
    const el = id ? document.querySelector<HTMLElement>(`[data-viewer-id="${CSS.escape(id)}"]`) : null;
    if (id) open(id, el || origin || document.body);
  }) as EventListener);

  dialog.querySelector('.viewer-close')?.addEventListener('click', close);
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); close(); });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });

  image.addEventListener('load', () => {
    if (image.dataset.fullFor !== currentId) return;
    delete image.dataset.loading;
    delete stage.dataset.loading;
    imageStatus.textContent = '';
  });
  image.addEventListener('error', () => {
    if (image.dataset.fullFor !== currentId) return;
    image.dataset.failedFor = currentId;
    delete image.dataset.loading;
    delete stage.dataset.loading;
    imageStatus.textContent = 'This artwork could not be loaded. Please try another artwork.';
  });

  function move(delta: number) {
    const groupItems = items.filter((item) => item.group === group);
    const index = groupItems.findIndex((item) => item.id === currentId);
    const next = (index + delta + groupItems.length) % groupItems.length;
    render(groupItems[next].id);
  }
  dialog.querySelector('.viewer-prev')?.addEventListener('click', () => move(-1));
  dialog.querySelector('.viewer-next')?.addEventListener('click', () => move(1));
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  });
  dialog.querySelector('[data-zoom="in"]')?.addEventListener('click', () => { scale = Math.min(3, scale + 0.25); applyImageTransform(); });
  dialog.querySelector('[data-zoom="out"]')?.addEventListener('click', () => { scale = Math.max(1, scale - 0.25); if (scale === 1) { panX = 0; panY = 0; } applyImageTransform(); });
  stage.addEventListener('pointerdown', (event) => {
    pointerStart = { x: event.clientX, y: event.clientY };
    if (group === 'selfdev' && scale > 1) {
      stage.setPointerCapture(event.pointerId);
      stage.dataset.panX = String(panX);
      stage.dataset.panY = String(panY);
    }
  });
  stage.addEventListener('pointermove', (event) => {
    if (!pointerStart || group !== 'selfdev' || scale <= 1 || !stage.hasPointerCapture(event.pointerId)) return;
    panX = Number(stage.dataset.panX || 0) + event.clientX - pointerStart.x;
    panY = Number(stage.dataset.panY || 0) + event.clientY - pointerStart.y;
    applyImageTransform();
  });
  stage.addEventListener('pointerup', (event) => {
    if (!pointerStart) return;
    const deltaX = event.clientX - pointerStart.x;
    if (Math.abs(deltaX) > 70 && scale === 1) move(deltaX < 0 ? 1 : -1);
    pointerStart = null;
  });
  stage.addEventListener('pointercancel', () => { pointerStart = null; });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = '';
    if (closing) closing = false;
    origin?.focus();
  });
}
