// Contact sheet for review: node scripts/sheet.mjs <CompositionId> <frames,comma> → out/stills/<id>.jpg
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
const jobs = process.argv.slice(2).map((a) => a.split(':')); // Id:1,2,3 ...
fs.mkdirSync('out/stills', { recursive: true });
const serveUrl = await bundle({ entryPoint: 'src/index.ts' });
const chromiumOptions = { gl: 'angle' };
const browser = await openBrowser('chrome', { chromiumOptions });
await Promise.all(jobs.map(async ([id, list]) => {
  const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser });
  const frames = list === undefined ? Array.from({ length: 8 }, (_, i) => Math.round(((i + 0.5) / 8) * composition.durationInFrames)) : list.split(',').map(Number);
  const files = [];
  for (const frame of frames) {
    const output = `out/stills/${id}-${frame}.jpg`;
    await renderStill({ serveUrl, composition, frame, output, imageFormat: 'jpeg', scale: 0.4, chromiumOptions, puppeteerInstance: browser });
    files.push('-i', output);
  }
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...files, '-filter_complex', `hstack=${frames.length}`, `out/stills/${id}.jpg`]);
  console.log(id, composition.durationInFrames, frames.join(' '));
}));
await browser.close({ silent: true });
process.exit(0);
