// Real recordings → public/sfx/f_*.wav. Sources in scripts/foley/<n>.flac are CC0 from bigsoundbank.com (sound number = n).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { SR, normalize } from './lib-audio.mjs';

const pitch = (k) => `asetrate=${SR}*${k},aresample=${SR}`;           // slower and deeper together
const ROOM = 'aecho=0.8:0.6:43|97|151:0.3|0.22|0.14';
const cut = (from, len, fade = 0.15) => `atrim=${from}:${from + len},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=${len - fade}:d=${fade}`;
// name: [source, filter, loops]
const SFX = {
  f_stone1: ['0580', `${cut(0.3, 1.0)},${pitch(0.78)},bass=g=6:f=110,${ROOM}`],
  f_stone2: ['0580', `${cut(17.0, 1.1)},${pitch(0.7)},bass=g=6:f=110,${ROOM}`],
  f_stone3: ['0580', `${cut(7.7, 1.2)},${pitch(0.74)},bass=g=6:f=110,${ROOM}`],
  f_creak: ['0305', `${pitch(0.72)},${ROOM}`],
  f_slam: ['0103', `${cut(1.6, 2.2, 0.8)},afftdn=nr=20:nf=-35,bass=g=5:f=100,${ROOM}`],
  f_stairs: ['0181', ROOM],
  f_clock: ['0007', ROOM, 3],
  f_cry: ['2552', `${pitch(1.07)},highpass=f=250,aecho=0.8:0.7:70|160|270:0.4|0.28|0.18`, 3],
  f_laugh: ['1660', `${cut(0.2, 3.4, 0.6)},${pitch(0.84)},aecho=0.8:0.7:90|210|340:0.5|0.35|0.2`],
  // one throat, three sizes
  f_scream: ['1662', `asplit=3[a][b][c];[b]${pitch(0.62)},volume=1.3[x];[c]${pitch(1.19)},volume=0.6[y];[a][x][y]amix=inputs=3:normalize=0,acrusher=bits=8:mix=0.25,alimiter=limit=0.9`],
  f_bone1: ['0596', `${cut(3.4, 0.7)},bass=g=4:f=180`],
  f_bone2: ['0596', `${cut(1.95, 0.6)},${pitch(0.85)},bass=g=4:f=180`],
  f_bone3: ['0596', `${cut(6.6, 0.8)},${pitch(0.8)},bass=g=4:f=180`],
  f_tear: ['2593', `asplit[a][b];[b]${pitch(0.6)},adelay=120[x];[a][x]amix=inputs=2:normalize=0`],
  f_thunder: ['3115', `${cut(0.9, 6, 3)}`],
  f_hit: ['3115', `${cut(1.0, 1.6, 1.0)},${pitch(0.6)},lowpass=f=260,bass=g=6:f=60`],
  f_wind_up: ['1674', `${cut(1.4, 2.6, 0.2)},${ROOM}`],
  f_breath: ['2195', `${cut(8.6, 7.6, 0.3)},${pitch(0.74)},afftdn=nr=14:nf=-38,${ROOM}`],
};
for (const [name, [src, af, loops = 1]] of Object.entries(SFX)) {
  const out = `public/sfx/${name}.wav`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-stream_loop', String(loops - 1), '-i', `scripts/foley/${src}.flac`, '-filter_complex', `aresample=${SR},aformat=channel_layouts=mono,${af}`, '-ac', '1', '-ar', String(SR), out]);
  normalize(out);
  console.log(name, (fs.statSync(out).size / 2 / SR).toFixed(1) + 's');
}
