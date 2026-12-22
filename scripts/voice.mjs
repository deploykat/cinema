// Thai TTS for every line of an episode → public/<ep>/<id>.wav + audio.json envelopes.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { envelope, normalize, SR } from './lib-audio.mjs';

const eps = process.argv[2] ? [process.argv[2]] : fs.readdirSync('src/episodes').filter((d) => fs.existsSync(`src/episodes/${d}/lines.json`));
// random-phase FFT turns speech into breath; a little dry voice keeps the words readable
const WHISPER = "asplit[a][b];[a]afftfilt=real='hypot(re,im)*cos((random(0)*2-1)*2*3.14)':imag='hypot(re,im)*sin((random(1)*2-1)*2*3.14)':win_size=128:overlap=0.8,highpass=f=300,volume=1.6[w];[b]volume=0.3[d];[w][d]amix=inputs=2:normalize=0";
const FILTERS = {
  mom: 'anull',
  narrator: 'asetrate=48000*0.92,aresample=48000,atempo=1.08',
  man: 'asetrate=48000*0.8,aresample=48000,atempo=1.22',
  man_polite: 'asetrate=48000*0.74,aresample=48000,atempo=1.2,aecho=0.8:0.6:45|90:0.3|0.2',
  man_door: 'asetrate=48000*0.76,aresample=48000,atempo=1.1,lowpass=f=1500,aecho=0.8:0.6:60|150:0.35|0.2,volume=1.4',
  mom_radio: 'highpass=f=450,lowpass=f=2800,acrusher=bits=8:mix=0.35,volume=1.5',
  mom_far: 'lowpass=f=1100,aecho=0.8:0.7:90|210|340:0.5|0.35|0.2',
  // mum's voice with a second, much lower throat under it
  mom_thing: "asplit[a][b];[a]asetrate=48000*0.94,aresample=48000[x];[b]asetrate=48000*0.58,aresample=48000,atempo=1.6,volume=1.3[y];[x][y]amix=inputs=2:normalize=0,aecho=0.8:0.6:70|160:0.35|0.2",
  mom_whisper: WHISPER,
  kid_whisper: `asetrate=48000*1.28,aresample=48000,atempo=0.85,${WHISPER}`,
  mom_muffled: 'lowpass=f=1400,aecho=0.8:0.6:40:0.25,volume=1.4',
  mom_creepy: 'asetrate=48000*0.86,aresample=48000,atempo=0.92,aecho=0.8:0.5:60|120:0.3|0.2,volume=1.3',
  kid: 'asetrate=48000*1.28,aresample=48000,atempo=0.85',
};
for (const ep of eps) {
const lines = JSON.parse(fs.readFileSync(`src/episodes/${ep}/lines.json`, 'utf8'));
const out = `public/${ep}`;
fs.mkdirSync(out, { recursive: true });
const meta = fs.existsSync(`${out}/audio.json`) ? JSON.parse(fs.readFileSync(`${out}/audio.json`, 'utf8')) : {};
for (const l of lines) {
  const aiff = path.join(os.tmpdir(), `cin-${ep}-${l.id}.aiff`);
  execFileSync('say', ['-v', 'Kanya', '-r', l.voice.startsWith('kid') ? '165' : '150', '-o', aiff, l.text]);
  const wav = `${out}/${l.id}.wav`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', aiff, '-af', `aresample=${SR},${FILTERS[l.voice]}`, '-ac', '1', '-ar', String(SR), wav]);
  normalize(wav);
  meta[l.id] = envelope(wav);
  console.log(ep, l.id, meta[l.id].durationSec.toFixed(2) + 's');
}
fs.writeFileSync(`${out}/audio.json`, JSON.stringify(meta));
}
