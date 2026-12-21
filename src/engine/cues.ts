export const FPS = 30;
export type AudioMeta = Record<string, { durationSec: number; env: number[] }>;
export interface LineTime { at: number; end: number }
export interface Line { id: string; text: string; voice?: string; color?: string; y?: number }
export interface Sub { from: number; to: number; text: string; color?: string; y?: number }

/** Chain voice lines: each starts `gap` frames after the previous one's real audio ends. */
export function lineTimes<K extends string>(meta: AudioMeta, order: [K, number][]): Record<K, LineTime> {
  const out = {} as Record<K, LineTime>;
  let t = 0;
  for (const [id, gap] of order) {
    if (!meta[id]) throw new Error(`no audio for line "${id}" (run npm run assets)`);
    const at = t + gap;
    t = at + Math.ceil(meta[id].durationSec * FPS);
    out[id] = { at, end: t };
  }
  return out;
}
/** Captions from lines: up for the whole audio + a short tail, cut by the next caption. */
export function subsFrom(lines: Line[], times: Record<string, LineTime>, tail = 8): Sub[] {
  const s = lines.map((l) => ({ from: times[l.id].at, to: times[l.id].end + tail, text: l.text, color: l.color, y: l.y })).sort((a, b) => a.from - b.from);
  s.forEach((x, i) => { if (s[i + 1]) x.to = Math.min(x.to, s[i + 1].from); });
  return s;
}
