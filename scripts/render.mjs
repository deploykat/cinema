// Render compositions to out/<id>.mp4, one after another: npm run render -- <Id> [<Id>...]  (no ids = all)
import fs from 'node:fs';
import { bundle } from '@remotion/bundler';
import { getCompositions, renderMedia } from '@remotion/renderer';
const ids = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: 'src/index.ts' });
const chromiumOptions = { gl: 'angle' };
const all = await getCompositions(serveUrl, { chromiumOptions });
const bad = ids.filter((i) => !all.some((c) => c.id === i));
if (bad.length) { console.error(`unknown: ${bad.join(', ')} (have: ${all.map((c) => c.id).join(', ')})`); process.exit(1); }
fs.mkdirSync('out', { recursive: true });
for (const composition of all.filter((c) => !ids.length || ids.includes(c.id))) {
  const outputLocation = `out/${composition.id.toLowerCase()}.mp4`;
  await renderMedia({ serveUrl, composition, codec: 'h264', outputLocation, chromiumOptions, concurrency: 4 });
  console.log(outputLocation, (composition.durationInFrames / composition.fps).toFixed(1) + 's');
}
process.exit(0);
