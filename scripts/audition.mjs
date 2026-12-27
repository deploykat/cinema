// One story read by several narrators, to pick from: node scripts/audition.mjs <episode> <Voice>... → out/audition/<episode>-<Voice>.wav
// The whole story is one request per voice: the free tier only allows a few requests a minute.
import fs from 'node:fs';
import { CAST, speak } from './gemini.mjs';
const [ep, ...voices] = process.argv.slice(2);
const text = JSON.parse(fs.readFileSync(`src/episodes/${ep}/lines.json`, 'utf8')).map((l) => l.text).join('\n<short pause>\n');
fs.mkdirSync('out/audition', { recursive: true });
const done = await Promise.allSettled(voices.map(async (v) => {
  const out = `out/audition/${ep}-${v}.wav`;
  await speak(text, v, CAST.pim[1], out);
  console.log(out);
}));
done.forEach((d, i) => { if (d.status === 'rejected') { console.error(voices[i], d.reason.message); process.exitCode = 1; } });
