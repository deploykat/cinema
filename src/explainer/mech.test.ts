import { describe, expect, it } from 'vitest';
import { PACK, basketSpeed, gearOutline, meshAngle, plateA, power, pressureA, project, spin } from './mech';

const TAU = Math.PI * 2;
const mod = (x: number, m: number) => ((x % m) + m) % m;

describe('gears', () => {
  it('outline has 4 points a tooth around the pitch radius', () => {
    const o = gearOutline(14, 0.06), r = o.map(([x, y]) => Math.hypot(x, y));
    expect(o.length).toBe(56);
    expect(Math.max(...r)).toBeGreaterThan(0.42);
    expect(Math.min(...r)).toBeLessThan(0.42);
  });
  it.each([[14, 28], [20, 22], [20, 60]])('%i:%i a tooth always meets a gap', (na, nb) => {
    for (const dir of [0, 1.2, 4.4]) for (const a of [0, 0.37, 2.9, 11]) {
      const b = meshAngle(a, na, nb, dir);
      // contact point seen from each gear, in units of its own tooth pitch: A's tooth centre ⇔ B's gap centre
      const pa = mod((dir - a) / (TAU / na), 1), pb = mod((dir + Math.PI - b) / (TAU / nb), 1);
      expect(mod(pa + pb - 0.5 + 0.5, 1) - 0.5).toBeCloseTo(0, 6);
    }
  });
  it('spin adds up speed frame by frame', () => {
    expect(spin(() => 0.1, 30)).toBeCloseTo(3);
    expect(spin((f) => (f < 10 ? 1 : 0), 30)).toBeCloseTo(10);
  });
});

describe('clutch pack', () => {
  it('plates never overlap and stay inside the basket', () => {
    for (const l of [0, 0.3, 1]) {
      for (let i = 0; i < PACK.n; i++) expect(plateA(i + 1, l) - plateA(i, l)).toBeGreaterThanOrEqual(PACK.t - 1e-9);
      expect(pressureA(l)).toBeLessThanOrEqual(PACK.a0 + 0.95);
    }
    expect(pressureA(1)).toBeGreaterThan(pressureA(0));
  });
  it('power falls as the lever is pulled', () => {
    expect(power(0)).toBe(1); expect(power(0.15)).toBe(1); expect(power(0.6)).toBe(0); expect(power(1)).toBe(0);
    expect(power(0.3)).toBeGreaterThan(power(0.45));
  });
  it('clamped: the engine cannot turn at another speed than the hub', () => {
    expect(basketSpeed(0, 1, 0.4)).toBe(1);
    expect(basketSpeed(1, 1, 0.4)).toBeCloseTo(0.4);
  });
});

it('project puts the look-at point in the middle', () => {
  const [x, y] = project([3, 2, 5, 0.5, 0.2, 0], 35, 1.08, [0.5, 0.2, 0]);
  expect(x).toBeCloseTo(0.5); expect(y).toBeCloseTo(0.5);
  expect(project([0, 0, 5, 0, 0, 0], 35, 1, [1, 0, 0])[0]).toBeGreaterThan(0.5);
  expect(project([0, 0, 5, 0, 0, 0], 35, 1, [0, 1, 0])[1]).toBeLessThan(0.5);
});
