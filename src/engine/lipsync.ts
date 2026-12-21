/** Mouth openness 0..1 for a voice line `localFrame` frames after it starts. env = per-frame loudness 0..1. */
export function mouthOpen(env: number[], localFrame: number): number {
  const at = (i: number) => (i >= 0 && i < env.length ? env[i] : 0);
  const f = Math.floor(localFrame);
  const v = at(f - 1) * 0.25 + at(f) * 0.5 + at(f + 1) * 0.25;
  return Math.max(0, Math.min(1, v * 1.3));
}
