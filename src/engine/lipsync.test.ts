import { describe, it, expect } from 'vitest';
import { mouthOpen } from './lipsync';
describe('mouthOpen', () => {
  const env = [0, 0.2, 1, 1, 0.1, 0];
  it('0 before start and past end', () => {
    expect(mouthOpen(env, -3)).toBe(0);
    expect(mouthOpen(env, 50)).toBe(0);
  });
  it('open during loud frames, within 0..1', () => {
    expect(mouthOpen(env, 2)).toBeGreaterThan(0.5);
    for (let f = -2; f < 10; f++) { const m = mouthOpen(env, f); expect(m).toBeGreaterThanOrEqual(0); expect(m).toBeLessThanOrEqual(1); }
  });
});
