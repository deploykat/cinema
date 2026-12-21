export type Ease = 'linear' | 'inOut' | 'in' | 'out';
export interface Key { f: number; v: number[]; ease?: Ease }

export const easeFn = (e: Ease = 'inOut', t: number): number => {
  switch (e) {
    case 'linear': return t;
    case 'in': return t * t * t;
    case 'out': return 1 - Math.pow(1 - t, 3);
    default: return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
};

/** Value of keyed track at frame. Ease of the *destination* key shapes the segment. Clamped at both ends. */
export function interp(keys: Key[], frame: number): number[] {
  if (frame <= keys[0].f) return [...keys[0].v];
  const last = keys[keys.length - 1];
  if (frame >= last.f) return [...last.v];
  let i = 0;
  while (keys[i + 1].f < frame) i++;
  const a = keys[i], b = keys[i + 1];
  const t = easeFn(b.ease ?? 'linear', (frame - a.f) / (b.f - a.f));
  return a.v.map((x, j) => x + (b.v[j] - x) * t);
}

/** Single-value convenience. */
export const interp1 = (keys: [number, number, Ease?][], frame: number): number =>
  interp(keys.map(([f, v, ease]) => ({ f, v: [v], ease })), frame)[0];

/** Shot whose `from` is the latest one <= frame (shots sorted by from). */
export function shotAt<T extends { from: number }>(shots: T[], frame: number): T {
  let s = shots[0];
  for (const x of shots) if (x.from <= frame) s = x;
  return s;
}
