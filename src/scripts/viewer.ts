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
  const title = dialog.querySelector<HTMLElement>('#viewer-title')!;
  const meta = dialog.querySelector<HTMLElement>('#viewer-meta')!;
  const description = dialog.querySelector<HTMLElement>('#viewer-description')!;
  const zoomControls = dialog.querySelector<HTMLElement>('.zoom-controls')!;

  function render(id: string) {
    const item = items.find((entry) => entry.id === id);
    if (!item) return;
    currentId = id;
    title.textContent = item.title;
    meta.textContent = `${item.year} · ${item.medium}`;
    description.textContent = item.description;
    image.alt = item.alt;
    scale = 1;
    image.style.transform = `scale(${scale})`;
    if (image.dataset.fullFor !== id) {
      image.dataset.fullFor = id;
      image.src = item.fullSrc;
    }
    zoomControls.hidden = item.group !== 'selfdev';
  }

  function open(id: string, opener: HTMLElement) {
    const item = items.find((entry) => entry.id === id);
    if (!item) return;
    origin = opener;
    group = item.group;
    render(id);
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';
  }

  function close() {
    if (dialog.open) dialog.close();
    document.body.style.overflow = '';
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
  dialog.querySelector('[data-zoom="in"]')?.addEventListener('click', () => { scale = Math.min(3, scale + 0.25); image.style.transform = `scale(${scale})`; });
  dialog.querySelector('[data-zoom="out"]')?.addEventListener('click', () => { scale = Math.max(1, scale - 0.25); image.style.transform = `scale(${scale})`; });
}
