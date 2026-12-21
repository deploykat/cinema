const hash = (seed: number, i: number): number => {
  let h = (seed * 374761393 + i * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return ((h >>> 0) / 4294967295) * 2 - 1;
};
/** Smooth deterministic 1D value noise in [-1, 1]. */
export function noise1(seed: number, t: number): number {
  const i = Math.floor(t), f = t - i;
  const s = f * f * (3 - 2 * f);
  return hash(seed, i) * (1 - s) + hash(seed, i + 1) * s;
}
/** Deterministic random in [0,1) from seed+index. */
export const rand = (seed: number, i: number): number => (hash(seed, i) + 1) / 2;
