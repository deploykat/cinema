// Procedural SFX (no downloads) → public/sfx/*.wav. Deterministic (seeded).
import fs from 'node:fs';
import { writeWav, SR } from './lib-audio.mjs';

fs.mkdirSync('public/sfx', { recursive: true });
let seed = 12345;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const buf = (sec) => new Float32Array(Math.floor(sec * SR));
const onePole = (x, a) => { let y = 0; return x.map((v) => (y += a * (v - y))); };

// rain: layered filtered noise + random drips, 20s, seamless enough
function rain(sec = 20) {
  const n = buf(sec).map(() => rnd());
  const lo = onePole(n, 0.08), hi = n.map((v, i) => v - lo[i]);
  const out = buf(sec);
  for (let i = 0; i < out.length; i++) {
    const swell = 0.75 + 0.25 * Math.sin(i / SR * 0.4);
    out[i] = (lo[i] * 0.9 + hi[i] * 0.12) * 0.35 * swell;
  }
  for (let k = 0; k < sec * 40; k++) { // drips
    const at = Math.floor(((rnd() + 1) / 2) * (out.length - SR * 0.05)), f = 1800 + rnd() * 1200;
    for (let j = 0; j < SR * 0.03; j++) out[at + j] += Math.sin((2 * Math.PI * f * j) / SR) * Math.exp(-j / (SR * 0.006)) * 0.05;
  }
  return out;
}
// knock: wooden thud = low sine burst + click, n knocks with spacing
function knock(times = 3, gap = 0.55, loud = 1) {
  const out = buf(times * gap + 0.6);
  for (let t = 0; t < times; t++) {
    const at = Math.floor(t * gap * SR);
    for (let j = 0; j < SR * 0.25; j++) {
      const e = Math.exp(-j / (SR * 0.035));
      out[at + j] += (Math.sin((2 * Math.PI * 110 * j) / SR) * 0.8 + Math.sin((2 * Math.PI * 190 * j) / SR) * 0.4 + rnd() * 0.5 * Math.exp(-j / (SR * 0.004))) * e * 0.8 * loud;
    }
  }
  return onePole(out, 0.35);
}
function thunder(sec = 4) {
  const n = onePole(onePole(buf(sec).map(() => rnd()), 0.02), 0.05);
  return n.map((v, i) => { const t = i / SR; return v * 9 * (t < 0.08 ? t / 0.08 : Math.exp(-(t - 0.08) / 1.1)) * (1 + 0.5 * Math.sin(t * 13)); });
}
// power down: mains hum falling in pitch + click
function powerDown(sec = 1.6) {
  const out = buf(sec); let ph = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR, f = 120 * Math.exp(-t * 2.2) + 20;
    ph += (2 * Math.PI * f) / SR;
    out[i] = (Math.sign(Math.sin(ph)) * 0.25 + Math.sin(ph * 2) * 0.2) * Math.exp(-t * 1.6) * 0.6;
  }
  for (let j = 0; j < 400; j++) out[j] += rnd() * (1 - j / 400) * 0.6;
  return onePole(out, 0.3);
}
// drone: detuned low sines + breathing noise
function drone(sec = 20) {
  const n = onePole(buf(sec).map(() => rnd()), 0.01);
  return buf(sec).map((_, i) => {
    const t = i / SR;
    return (Math.sin(2 * Math.PI * 55 * t) + Math.sin(2 * Math.PI * 55.7 * t) * 0.8 + Math.sin(2 * Math.PI * 82.4 * t) * 0.3) * 0.12 + n[i] * 1.5 * (0.6 + 0.4 * Math.sin(t * 0.7));
  });
}
// phone buzz: 2 short vibration pulses
function buzz() {
  const out = buf(0.9);
  for (const s of [0, 0.4]) for (let j = 0; j < SR * 0.22; j++) out[Math.floor(s * SR) + j] = Math.sign(Math.sin((2 * Math.PI * 160 * j) / SR)) * 0.25 * Math.min(1, j / 200);
  return onePole(out, 0.2);
}
// game bleeps: little chiptune loop
function game(sec = 6) {
  const notes = [523, 659, 784, 659, 587, 698, 880, 698], out = buf(sec), step = 0.18;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR, k = Math.floor(t / step), lt = t - k * step;
    out[i] = Math.sign(Math.sin(2 * Math.PI * notes[k % notes.length] * t)) * 0.06 * Math.exp(-lt * 14);
  }
  return out;
}
// sting: dissonant hit for the reveal
function sting(sec = 3) {
  return buf(sec).map((_, i) => {
    const t = i / SR;
    const s = [233, 247, 311, 466, 494].reduce((a, f) => a + Math.sin(2 * Math.PI * f * t + Math.sin(t * 30) * 0.4), 0);
    return s * 0.09 * Math.exp(-t * 1.2) * Math.min(1, t * 200);
  });
}
// lub-dub, 1 per second
function heartbeat(sec = 12) {
  const out = buf(sec);
  for (let b = 0; b < sec - 0.5; b++) for (const [d, a] of [[0, 1], [0.24, 0.7]]) {
    const at = Math.floor((b + d) * SR);
    for (let j = 0; j < SR * 0.2; j++) out[at + j] += Math.sin((2 * Math.PI * (62 - j / 900) * j) / SR) * Math.exp(-j / (SR * 0.05)) * a * 0.8;
  }
  return out;
}
// bare feet on boards: soft thud + a creak on every other step
function steps(n = 6, gap = 0.5) {
  const out = buf(n * gap + 0.6);
  for (let k = 0; k < n; k++) {
    const at = Math.floor(k * gap * SR);
    for (let j = 0; j < SR * 0.12; j++) out[at + j] += (Math.sin((2 * Math.PI * 85 * j) / SR) * 0.7 + rnd() * 0.2) * Math.exp(-j / (SR * 0.025));
    if (k % 2) { let ph = 0; for (let j = 0; j < SR * 0.3; j++) { ph += (2 * Math.PI * (330 + 90 * Math.sin(j / 2600) + rnd() * 60)) / SR; out[at + j] += Math.sign(Math.sin(ph)) * 0.05 * Math.sin((Math.PI * j) / (SR * 0.3)); } }
  }
  return onePole(out, 0.3);
}
function crickets(sec = 20) {
  return buf(sec).map((_, i) => { const t = i / SR, c = t % 0.9; return c < 0.45 ? Math.sin(2 * Math.PI * 4300 * t) * Math.max(0, Math.sin(2 * Math.PI * 28 * t)) * 0.05 * Math.sin((Math.PI * c) / 0.45) : 0; });
}
function birds(sec = 8) {
  const out = buf(sec);
  for (let k = 0; k < sec * 2.2; k++) {
    const at = Math.floor(((rnd() + 1) / 2) * (out.length - SR * 0.5)), f0 = 2600 + rnd() * 700, n = 2 + Math.floor((rnd() + 1) * 1.5);
    for (let c = 0; c < n; c++) { let ph = 0; for (let j = 0; j < SR * 0.08; j++) { ph += (2 * Math.PI * (f0 + 900 * Math.sin((Math.PI * j) / (SR * 0.08)))) / SR; const q = at + c * Math.floor(SR * 0.11) + j; if (q < out.length) out[q] += Math.sin(ph) * 0.08 * Math.sin((Math.PI * j) / (SR * 0.08)); } }
  }
  return out;
}
const all = { rain: rain(), knock: knock(), knock_hard: knock(4, 0.38, 1.3), thunder: thunder(), power_down: powerDown(), drone: drone(), buzz: buzz(), game: game(), sting: sting(), heartbeat: heartbeat(), steps: steps(), crickets: crickets(), birds: birds() };
for (const [k, v] of Object.entries(all)) { writeWav(`public/sfx/${k}.wav`, v); console.log(k, (v.length / SR).toFixed(1) + 's'); }
