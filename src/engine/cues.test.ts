import { describe, it, expect } from 'vitest';
import { lineTimes, subsFrom } from './cues';
const meta = { a: { durationSec: 1, env: [] }, b: { durationSec: 0.51, env: [] } };
describe('lineTimes', () => {
  it('chains lines from real audio length plus gaps', () => {
    const t = lineTimes(meta, [['a', 10], ['b', 5]]);
    expect(t.a).toEqual({ at: 10, end: 40 });
    expect(t.b).toEqual({ at: 45, end: 61 });
  });
  it('throws on a line with no audio', () => expect(() => lineTimes(meta, [['zz', 0]])).toThrow(/zz/));
});
describe('subsFrom', () => {
  it('holds each caption to the end of its audio and never overlaps the next', () => {
    const t = lineTimes(meta, [['a', 0], ['b', 2]]);
    const s = subsFrom([{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }], t);
    expect(s[0].to).toBe(32);
    expect(s[1].to).toBeGreaterThanOrEqual(t.b.end);
  });
});
