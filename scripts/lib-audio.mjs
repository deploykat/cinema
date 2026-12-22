import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
export const FPS = 30, SR = 48000;
/** Per-frame loudness 0..1 (RMS normalised to the line's peak) and duration of a wav. */
export function envelope(wav) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', wav, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 28 });
  const s = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  const per = SR / FPS, env = [];
  for (let i = 0; i < s.length; i += per) {
    let sum = 0; const end = Math.min(s.length, i + per);
    for (let j = i; j < end; j++) sum += s[j] * s[j];
    env.push(Math.sqrt(sum / (end - i)));
  }
  const peak = Math.max(...env, 1e-6);
  return { durationSec: s.length / SR, env: env.map((x) => +Math.min(1, x / (peak * 0.7)).toFixed(3)) };
}
/** Write mono 16-bit wav from Float32 samples. */
export function writeWav(path, samples) {
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), 44 + i * 2);
  fs.writeFileSync(path, b);
}
/** Peak-normalise a wav in place so every voice sits at the same level. */
export function normalize(wav, target = 0.9) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', wav, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 28 });
  const s = new Float32Array(new Uint8Array(raw).buffer);
  let peak = 1e-6; for (const v of s) peak = Math.max(peak, Math.abs(v));
  writeWav(wav, s.map((v) => (v / peak) * target));
}
