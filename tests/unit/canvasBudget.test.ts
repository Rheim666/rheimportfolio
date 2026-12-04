import { afterEach, describe, expect, it } from 'vitest';
import { liveCount, requestCanvas } from '../../src/scripts/canvasBudget';

afterEach(() => {
  expect(liveCount()).toBe(0);
});

describe('canvas budget', () => {
  it('cancels a queued gallery without delaying the next visible gallery', async () => {
    const active = await requestCanvas('active');
    const cancelled = new AbortController();
    const waiting = requestCanvas('waiting', cancelled.signal);
    const next = requestCanvas('next');

    cancelled.abort();
    await expect(waiting).resolves.toBeNull();
    active?.release();

    const nextLease = await next;
    expect(liveCount()).toBe(1);
    nextLease?.release();
  });

  it('keeps only one WebGL gallery active at a time', async () => {
    const first = await requestCanvas('first-visible');
    const second = requestCanvas('second-visible');

    expect(liveCount()).toBe(1);
    first?.release();
    const secondLease = await second;
    expect(liveCount()).toBe(1);
    secondLease?.release();
  });

  it('keeps release idempotent', async () => {
    const lease = await requestCanvas('single');
    lease?.release();
    lease?.release();
    expect(liveCount()).toBe(0);
  });
});
