// Thai TTS for every line of an episode → public/<ep>/<id>.wav + audio.json envelopes.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { CAST, MODEL, speak } from './gemini.mjs';
import { split } from './split.mjs';
import { envelope, loudness, normalize, SR } from './lib-audio.mjs';

const eps = process.argv[2] ? process.argv.slice(2) : fs.readdirSync('src/episodes').filter((d) => fs.existsSync(`src/episodes/${d}/lines.json`));
// random-phase FFT turns speech into breath; a little dry voice keeps the words readable
const WHISPER = "asplit[a][b];[a]afftfilt=real='hypot(re,im)*cos((random(0)*2-1)*2*3.14)':imag='hypot(re,im)*sin((random(1)*2-1)*2*3.14)':win_size=128:overlap=0.8,highpass=f=300,volume=1.6[w];[b]volume=0.3[d];[w][d]amix=inputs=2:normalize=0";
// TTS=vox uses the old local VoxCPM2 voices (scripts/tts.py) instead of Gemini
const VOX = process.env.TTS === 'vox';
// voice → who speaks it (CAST in scripts/gemini.mjs) and what is done to the recording. No pitch shifts for normal people: each has their own voice.
// SLOW: VoxCPM2 talks at chat speed. Gemini gets its pace from the style, so nothing is stretched.
const SLOW = VOX ? 'atempo=0.86' : 'anull';
const VOICES = {
  narrator: ['pim', SLOW],
  man: ['man', SLOW],
  man_polite: ['owner', SLOW + ',aecho=0.8:0.6:45|90:0.3|0.2'],
  man_door: ['owner', SLOW + ',lowpass=f=1500,aecho=0.8:0.6:60|150:0.35|0.2,volume=1.4'],
  man_radio: ['owner', SLOW + ',highpass=f=350,lowpass=f=3000,acrusher=bits=9:mix=0.25'],
  man_low: ['owner', 'asetrate=48000*0.74,aresample=48000,aecho=0.8:0.6:60|130:0.35|0.2,bass=g=4:f=120'],
  man_whisper: ['man', WHISPER],
  man_phone: ['man', SLOW + ',highpass=f=350,lowpass=f=3000,acrusher=bits=9:mix=0.25'],
  man_door2: ['man', 'lowpass=f=1500,aecho=0.8:0.6:60|150:0.35|0.2,volume=1.4'],
  granny: ['granny', (VOX ? 'atempo=0.95' : 'anull') + ',aecho=0.8:0.5:50:0.2'],
  woman: ['mom', SLOW],
  mom: ['pim', SLOW],
  mom_radio: ['mom', 'highpass=f=450,lowpass=f=2800,acrusher=bits=8:mix=0.35'],
  mom_far: ['mom', 'lowpass=f=1100,aecho=0.8:0.7:90|210|340:0.5|0.35|0.2'],
  // mum's voice with a second, much lower throat under it
  mom_thing: ['mom', "asplit[a][b];[a]asetrate=48000*0.94,aresample=48000[x];[b]asetrate=48000*0.58,aresample=48000,atempo=1.6,volume=1.3[y];[x][y]amix=inputs=2:normalize=0,aecho=0.8:0.6:70|160:0.35|0.2"],
  mom_whisper: ['mom', WHISPER],
  mom_muffled: ['mom', 'lowpass=f=1400,aecho=0.8:0.6:40:0.25,volume=1.4'],
  mom_creepy: ['mom', 'asetrate=48000*0.86,aresample=48000,atempo=0.95,aecho=0.8:0.5:60|120:0.3|0.2,volume=1.3'],
  // the narrator herself, once something is wrong with her
  narrator_wrong: ['pim', 'asetrate=48000*0.92,aresample=48000,aecho=0.8:0.5:60|120:0.3|0.2,volume=1.2'],
  host: ['host', 'anull'],
  hero: ['hero', 'anull'],
  elder: ['elder', 'aecho=0.8:0.5:90|180:0.25|0.15'],
  beast: ['beast', 'asetrate=48000*0.72,aresample=48000,atempo=1.2,aecho=0.8:0.6:70|150:0.35|0.2,bass=g=5:f=110'],
  kid: ['kid', 'anull'],
  teacher: ['teacher', 'anull'],
  kid_whisper: ['kid', WHISPER],
};
const linesOf = (ep) => JSON.parse(fs.readFileSync(`src/episodes/${ep}/lines.json`, 'utf8'));
// Dry recordings are cached in .tts/raw by voice + style + text + seed; change "seed" in lines.json for another take, "style" for another delivery.
const who = (l) => { const [v, style] = CAST[VOICES[l.voice][0]]; return [v, l.style ?? style]; };
const raw = (l) => path.resolve('.tts/raw', createHash('sha1').update(JSON.stringify(VOX ? [VOICES[l.voice][0], l.text, l.seed ?? 7] : [MODEL, ...who(l), l.text, l.seed ?? 7])).digest('hex').slice(0, 16) + '.wav');
fs.mkdirSync('.tts/raw', { recursive: true });
const jobs = [...new Map(eps.flatMap(linesOf).filter((l) => !fs.existsSync(raw(l))).map((l) => [raw(l), { cast: VOICES[l.voice][0], text: l.text, seed: l.seed ?? 7, out: raw(l), who: who(l) }])).values()];
// The free tier counts requests (10 a day), so everything one voice says in an episode is one reading, cut into lines afterwards.
if (!VOX) for (const ep of eps) {
  const takes = new Map();
  for (const l of linesOf(ep)) if (!fs.existsSync(raw(l))) { const k = JSON.stringify(who(l)); takes.set(k, [...(takes.get(k) ?? []), l]); }
  for (const [k, ls] of takes) {
    const texts = ls.map((l) => l.text), take = raw(ls[0]).replace(/\.wav$/, '.take.wav');
    await speak(texts.join('\n<long pause>\n'), ...JSON.parse(k), take);
    const margin = split(take, texts, ls.map(raw));
    console.log('spoke', ep, JSON.parse(k)[0], ls.map((l) => l.id).join(' '), margin < 0.05 ? `UNSURE CUT, listen: ${take}` : '');
  }
}
else if (jobs.length) execFileSync('.tts/voxenv/bin/python', ['-I', 'scripts/tts.py', process.cwd()], { input: JSON.stringify(jobs), stdio: ['pipe', 'inherit', 'ignore'], env: { ...process.env, HF_HUB_OFFLINE: '1' } });
for (const ep of eps) {
const lines = linesOf(ep);
const out = `public/${ep}`;
fs.mkdirSync(out, { recursive: true });
const meta = fs.existsSync(`${out}/audio.json`) ? JSON.parse(fs.readFileSync(`${out}/audio.json`, 'utf8')) : {};
for (const l of lines) {
  const wav = `${out}/${l.id}.wav`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw(l), '-af', `aresample=${SR},${VOICES[l.voice][1]}`, '-ac', '1', '-ar', String(SR), wav]);
  normalize(wav);
  meta[l.id] = envelope(wav);
  loudness(wav, /whisper|far/.test(l.voice) ? -15 : -12);
  console.log(ep, l.id, meta[l.id].durationSec.toFixed(2) + 's');
}
fs.writeFileSync(`${out}/audio.json`, JSON.stringify(meta));
}
