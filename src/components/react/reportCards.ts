import type { CardReport } from './types';
export function reportCards(host: HTMLElement, cards: CardReport[]): void { host.dataset.cards = JSON.stringify(cards); }
