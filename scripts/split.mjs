// Cut one reading of several lines back into the lines. The free tier counts requests, so a story is read in one go per voice.
import { execFileSync, spawnSync } from 'node:child_process';
/** How long a line should take: letters that make a sound; a space in Thai is a small pause. */
export const weight = (text) => text.replace(/<[^>]*>/g, '').replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e.!?,"]/g, '').replace(/\s+/g, '  ').length + 2;
/**
 * Pick the pauses that separate the lines: each line about as long as its text says, long pauses preferred.
 * pauses = [{from, to}] in seconds inside 0..total. Returns the chosen pauses and `margin` (how much worse the second best choice is; near 0 = a guess).
 */
export function choose(texts, pauses, total) {
  const n = texts.length - 1;
  if (!n) return { cuts: [], margin: Infinity };
  if (pauses.length < n) throw new Error(`${texts.length} lines but only ${pauses.length} pauses`);
  const w = texts.map(weight), sum = w.reduce((a, b) => a + b), speech = total - pauses.reduce((a, p) => a + p.to - p.from, 0), longest = Math.max(...pauses.map((p) => p.to - p.from));
  const spoken = (a, b) => b - a - pauses.filter((p) => p.from >= a && p.to <= b).reduce((s, p) => s + p.to - p.from, 0);
  const best = [];
  const walk = (i, from, start, cost, cuts) => {
    const fit = (end) => 1.2 * Math.log(Math.max(0.05, spoken(start, end)) / ((speech * w[i]) / sum)) ** 2;
    if (i === n) { best.push({ cost: cost + fit(total), cuts }); best.sort((a, b) => a.cost - b.cost); best.length = Math.min(best.length, 2); return; }
    for (let k = from; k <= pauses.length - (n - i); k++) {
      const c = cost + fit(pauses[k].from) + 1 - (pauses[k].to - pauses[k].from) / longest;
      if (best.length < 2 || c < best[1].cost) walk(i + 1, k + 1, pauses[k].to, c, [...cuts, pauses[k]]);
    }
  };
  walk(0, 0, 0, 0, []);
  return { cuts: best[0].cuts, margin: best[1] ? best[1].cost - best[0].cost : Infinity };
}
export function pausesOf(wav) {
  const log = spawnSync('ffmpeg', ['-hide_banner', '-i', wav, '-af', 'silencedetect=n=-38dB:d=0.18', '-f', 'null', '-']).stderr.toString();
  const total = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]);
  const at = [...log.matchAll(/silence_start: (-?[\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map((m) => ({ from: Math.max(0, +m[1]), to: +m[2] }));
  return { total, pauses: at.filter((p) => p.from > 0.1 && p.to < total - 0.1) };
}
/** Write each line of `wav` to outs[i]; a little of the pause stays so soft endings are not clipped. */
export function split(wav, texts, outs) {
  const { total, pauses } = pausesOf(wav), { cuts, margin } = choose(texts, pauses, total);
  outs.forEach((out, i) => {
    const a = i ? cuts[i - 1].to - 0.06 : 0, b = i < cuts.length ? Math.min(cuts[i].from + 0.12, cuts[i].to) : total;
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-af', `atrim=${a}:${b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,areverse,afade=t=in:d=0.05,areverse`, out]);
  });
  return margin;
}
