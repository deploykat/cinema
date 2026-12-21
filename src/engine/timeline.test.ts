import { describe, it, expect } from 'vitest';
import { interp, shotAt } from './timeline';
import { noise1 } from './noise';

describe('interp', () => {
  const keys = [{ f: 10, v: [0, 0] }, { f: 20, v: [10, 2] }];
  it('clamps before first key', () => expect(interp(keys, 0)).toEqual([0, 0]));
  it('clamps after last key', () => expect(interp(keys, 99)).toEqual([10, 2]));
  it('linear midpoint', () => expect(interp(keys, 15)).toEqual([5, 1]));
  it('single key', () => expect(interp([{ f: 5, v: [3] }], 100)).toEqual([3]));
});
describe('shotAt', () => {
  const shots = [{ from: 0, id: 'a' }, { from: 150, id: 'b' }, { from: 400, id: 'c' }];
  it('picks containing shot', () => expect(shotAt(shots, 200).id).toBe('b'));
  it('last frame -> last shot', () => expect(shotAt(shots, 599).id).toBe('c'));
});
describe('noise1', () => {
  it('deterministic and in range', () => {
    for (let t = 0; t < 50; t += 0.37) {
      const n = noise1(7, t);
      expect(n).toBe(noise1(7, t));
      expect(Math.abs(n)).toBeLessThanOrEqual(1);
    }
    expect(noise1(1, 3.3)).not.toBe(noise1(2, 3.3));
  });
});
