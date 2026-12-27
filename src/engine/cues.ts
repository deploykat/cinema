export const FPS = 30;
export type AudioMeta = Record<string, { durationSec: number; env: number[] }>;
export interface LineTime { at: number; end: number }
export interface Line { id: string; text: string; voice?: string; color?: string; y?: number; cap?: string }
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
/** One cue per voiced line of public/<ep>/. */
export const voiceCues = (ep: string, lines: Line[], times: Record<string, LineTime>) => lines.map((l) => ({ id: l.id, at: times[l.id].at, src: `${ep}/${l.id}.wav`, vol: 1 }));
/** Jump-scare hit. */
export const scare = (at: number, to: number, vol = 0.6) => [{ id: `scream${at}`, at, src: 'sfx/scream.wav', vol, to }, { id: `boom${at}`, at, src: 'sfx/boom.wav', vol }];
export const blinkAt = (f: number, period = 71): number => Math.max(0, 1 - Math.abs((f % period) - 25) / 3);
/** Captions from lines: up for the whole audio + a short tail, cut by the next caption. */
export function subsFrom(lines: Line[], times: Record<string, LineTime>, tail = 8): Sub[] {
  const s = lines.map((l) => ({ from: times[l.id].at, to: times[l.id].end + tail, text: l.cap ?? l.text, color: l.color, y: l.y })).sort((a, b) => a.from - b.from);
  s.forEach((x, i) => { if (s[i + 1]) x.to = Math.min(x.to, s[i + 1].from); });
  return s;
}
