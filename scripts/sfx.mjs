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
// jump-scare shriek: rough detuned saws + breath, driven hard
function scream(sec = 1.1) {
  const ph = [0, 0, 0, 0], n = buf(sec).map(() => rnd()), lo = onePole(n, 0.25);
  return buf(sec).map((_, i) => {
    const t = i / SR, f = 620 + 520 * Math.min(1, t * 7) + 60 * Math.sin(t * 95);
    let s = 0; [1, 1.059, 1.414, 2.03].forEach((m, k) => { ph[k] = (ph[k] + (f * m) / SR) % 1; s += ph[k] * 2 - 1; });
    return Math.tanh((s * 0.5 + (n[i] - lo[i]) * 1.1) * (0.65 + 0.35 * Math.sin(2 * Math.PI * 71 * t)) * 2) * 0.75 * Math.min(1, t * 400) * Math.exp(-t * 0.8);
  });
}
function boom(sec = 1.8) { let ph = 0; return buf(sec).map((_, i) => { const t = i / SR; ph += (2 * Math.PI * (34 + 60 * Math.exp(-t * 14))) / SR; return Math.tanh(Math.sin(ph) * 2.2) * 0.85 * Math.exp(-t * 2.4); }); }
// neck cracking: a run of dry snaps
function crack() {
  const out = buf(0.4);
  for (const [at, a] of [[0, 1], [0.045, 0.6], [0.075, 0.8], [0.14, 0.5]]) for (let j = 0; j < SR * 0.02; j++) out[Math.floor(at * SR) + j] += (rnd() * 0.6 + Math.sin((2 * Math.PI * 1900 * j) / SR) * 0.4) * Math.exp(-j / (SR * 0.0025)) * a;
  return out;
}
const PLUCK = (out, at, f, a, dec) => { for (let j = 0; j < SR * dec * 5 && at + j < out.length; j++) out[at + j] += (Math.sin((2 * Math.PI * f * j) / SR) + 0.35 * Math.sin((2 * Math.PI * f * 3.01 * j) / SR) * Math.exp(-j / (SR * 0.05))) * a * Math.exp(-j / (SR * dec)); };
// original little music-box tune, slightly out of tune
function musicBox(sec = 14) {
  const out = buf(sec), tune = [76, 79, 84, 83, 79, 76, 77, 81, 79, 74, 77, 76, 72, 71, 74, 72];
  for (let k = 0; k * 0.42 < sec - 0.5; k++) { const m = tune[k % 16] + rnd() * 0.12; PLUCK(out, Math.floor(k * 0.42 * SR), 440 * 2 ** ((m - 69) / 12), 0.16, 0.35); if (k % 4 === 0) PLUCK(out, Math.floor(k * 0.42 * SR), 440 * 2 ** ((m - 93) / 12), 0.12, 0.5); }
  return out;
}
// vowel-ish voice: harmonics through three formants. notes = [start, dur, hz]
function voiceTone(sec, notes, form, vib = 5.2, breath = 0.02) {
  const out = buf(sec);
  for (const [s, d, hz, to] of notes) { let ph = 0; for (let j = 0; j < d * SR; j++) {
    const t = j / SR, i = Math.floor(s * SR) + j; if (i >= out.length) break;
    const f = (hz + ((to ?? hz) - hz) * (t / d)) * (1 + 0.012 * Math.sin(2 * Math.PI * vib * t) * Math.min(1, t * 2)); ph += (2 * Math.PI * f) / SR;
    let v = 0; for (let h = 1; h <= 14 && h * f < 6000; h++) v += Math.sin(ph * h) * form.reduce((a, [ff, bw, g]) => a + g * Math.exp(-(((h * f - ff) / bw) ** 2)), 0.02);
    out[i] += (v + rnd() * breath) * Math.min(1, t * 9) * Math.min(1, (d - t) * 6) * 0.3;
  } }
  return out;
}
const echo = (x, d, g) => { const n = Math.floor(d * SR); for (let i = n; i < x.length; i++) x[i] += x[i - n] * g; return x; };
const AH = [[800, 220, 1], [1250, 260, 0.6], [2900, 400, 0.25]], WAH = [[1100, 350, 1], [2300, 500, 0.7], [3600, 600, 0.4]];
// wordless singing over water
function siren() { const n = [440, 523, 659, 587, 523, 494, 440, 392, 440]; const mk = (k, dt) => n.map((f, i) => [i * 1.5 + dt, 1.65, f * k, n[Math.min(8, i + (i % 3 === 2 ? 0 : 0))] * k]); return echo(voiceTone(15, [...mk(1, 0), ...mk(1.5, 0.05), ...mk(0.5, 0.1)], AH), 0.31, 0.45); }
function babyCry() { return voiceTone(6, [0, 1.1, 2.3, 3.4, 4.6].map((s, i) => [s, 0.95, 430 + (i % 2) * 40, 360]), WAH, 8, 0.12); }
function giggle() { const n = []; for (const s of [0, 1.5]) for (let i = 0; i < 6; i++) n.push([s + i * 0.17, 0.12, 620 - i * 25 + (i % 2) * 60, 520 - i * 20]); return echo(voiceTone(3.2, n, WAH, 9, 0.15), 0.09, 0.2); }
function wind(sec = 20) { const n = onePole(buf(sec).map(() => rnd()), 0.03), m = onePole(n, 0.03); return n.map((v, i) => (v - m[i] * 0.5) * 2.2 * (0.55 + 0.3 * Math.sin(i / SR * 0.9) + 0.15 * Math.sin(i / SR * 2.3))); }
function sea(sec = 20) { const n = onePole(buf(sec).map(() => rnd()), 0.12); return n.map((v, i) => v * 1.1 * (0.35 + 0.65 * Math.max(0, Math.sin(i / SR * 1.1)) ** 2)); }
function ding() { const out = buf(2); PLUCK(out, 0, 1318, 0.4, 0.4); PLUCK(out, Math.floor(0.35 * SR), 1046, 0.4, 0.5); return out; }
function hits(n, gap, fs, dec, noise) { const out = buf(n * gap + 1); for (let k = 0; k < n; k++) for (let j = 0; j < SR * dec * 6; j++) { const i = Math.floor(k * gap * SR) + j; if (i < out.length) out[i] += fs.reduce((a, f, q) => a + Math.sin((2 * Math.PI * f * j) / SR) / (q + 1), 0) * 0.45 * Math.exp(-j / (SR * dec)) + rnd() * noise * Math.exp(-j / (SR * 0.003)); } return out; }
function beep(sec = 12) { const out = buf(sec); for (let k = 0; k < sec; k++) for (let j = 0; j < SR * 0.12; j++) out[Math.floor(k * SR) + j] += Math.sin((2 * Math.PI * 1480 * j) / SR) * 0.18 * Math.min(1, j / 200); return out; }
function breath(sec = 12) { const n = buf(sec).map(() => rnd()), lo = onePole(n, 0.3), l2 = onePole(n, 0.05); return n.map((_, i) => { const c = (i / SR) % 2.4; return (lo[i] - l2[i]) * 0.55 * (c < 1 ? Math.sin(Math.PI * c) : c < 1.2 ? 0 : 0.8 * Math.sin((Math.PI * (c - 1.2)) / 1.2)); }); }
function hum(sec = 20) { return buf(sec).map((_, i) => { const t = i / SR; return (Math.sin(2 * Math.PI * 100 * t) * 0.5 + Math.sin(2 * Math.PI * 200.6 * t) * 0.25 + Math.sin(2 * Math.PI * 47 * t) * 0.5) * 0.14 + rnd() * 0.008; }); }
function squelch() { const out = buf(0.35); for (let j = 0; j < out.length; j++) out[j] = rnd() * 0.3 * (j < SR * 0.2 ? 1 : 0.3) * Math.exp(-j / (SR * 0.15)); return onePole(out, 0.5); }
// a child sobbing: short falling moans with shaky breath between
function sob() { const n = []; for (const s of [0, 2.6, 5.2]) { n.push([s, 0.75, 520, 400]); for (let i = 0; i < 3; i++) n.push([s + 0.95 + i * 0.3, 0.2, 470 - i * 25, 400 - i * 20]); } return echo(echo(voiceTone(8, n, WAH, 7, 0.22), 0.13, 0.35), 0.31, 0.2); }
// stone dragged on stone
function scrape() { const n = buf(0.9).map(() => rnd()), lo = onePole(n, 0.12), l2 = onePole(n, 0.02); return n.map((_, i) => { const t = i / SR; return (lo[i] - l2[i]) * 2.6 * (0.55 + 0.45 * Math.sign(Math.sin(2 * Math.PI * (38 + 9 * Math.sin(t * 7)) * t))) * Math.min(1, t * 14) * Math.min(1, (0.9 - t) * 5); }); }
function tick(sec = 20) { const out = buf(sec); for (let k = 0; k < sec; k++) for (let j = 0; j < SR * 0.05; j++) out[Math.floor(k * SR) + j] += (Math.sin((2 * Math.PI * (k % 2 ? 1500 : 1900) * j) / SR) * 0.5 + rnd() * 0.3) * Math.exp(-j / (SR * 0.006)) * 0.4; return out; }
function ring() { const out = buf(2.2); for (const s of [0, 1.1]) for (let j = 0; j < SR * 0.8; j++) { const t = j / SR; out[Math.floor(s * SR) + j] += Math.sin(2 * Math.PI * 425 * t) * 0.22 * Math.min(1, t * 60) * Math.min(1, (0.8 - t) * 60); } return out; }
// wet tear opening up: rising crackle over a low groan
function split() { const out = buf(3); let ph = 0; for (let i = 0; i < out.length; i++) { const t = i / SR; ph += (2 * Math.PI * (46 + 22 * t)) / SR; out[i] = Math.sin(ph) * 0.35 * Math.min(1, t) + Math.sin(ph * 2.02) * 0.2 * Math.min(1, t) + (rnd() > 0.985 - t * 0.012 ? rnd() * 0.9 : 0); } return onePole(out, 0.4).map((v, i) => v * Math.min(1, (3 - i / SR) * 8)); }
// one dog bark: pitch jumps up then falls, rough at the start
function bark() { const out = buf(0.42); let ph = 0; for (let i = 0; i < out.length; i++) { const t = i / SR, f = t < 0.035 ? 300 + t * 9000 : 615 * Math.exp(-(t - 0.035) * 5.2); ph += f / SR; const saw = 2 * (ph % 1) - 1, e = Math.min(1, t / 0.012) * Math.exp(-Math.max(0, t - 0.06) / 0.055); out[i] = (saw * 0.6 + rnd() * 0.5) * e; } const a = onePole(out, 0.32), b = onePole(a, 0.03); return echo(a.map((v, i) => (v - b[i]) * 1.5), 0.07, 0.18); }
// lazy offbeat groove: bass, organ skank, rim and hat
function reggae(sec = 48) { const out = buf(sec), beat = 60 / 76, ch = [[220, 261.6, 329.6], [220, 261.6, 329.6], [146.8, 220, 349.2], [164.8, 246.9, 392]], bass = [55, 55, 73.4, 82.4];
  const put = (at, len, fn) => { const s0 = Math.floor(at * SR); for (let j = 0; j < len * SR && s0 + j < out.length; j++) out[s0 + j] += fn(j / SR); };
  for (let b = 0; b * beat < sec; b++) { const bar = Math.floor(b / 4) % 4, q = b % 4;
    put((b + 0.5) * beat, 0.13, (t) => ch[bar].reduce((a, f) => a + Math.sin(6.283 * f * t) + 0.4 * Math.sin(12.566 * f * t), 0) * 0.06 * Math.min(1, t * 300) * Math.min(1, (0.13 - t) * 40));
    if (q !== 1) put((b + (q === 3 ? 0.5 : 0)) * beat, 0.42, (t) => Math.tanh(Math.sin(6.283 * bass[bar] * (q === 2 ? 1.5 : 1) * t) * 1.6) * 0.3 * Math.min(1, t * 120) * Math.exp(-t * 3.5));
    if (q === 2) { put(b * beat, 0.09, (t) => (Math.sin(6.283 * 820 * t) * 0.5 + rnd() * 0.3) * 0.32 * Math.exp(-t * 60)); put(b * beat, 0.25, (t) => Math.sin(6.283 * (45 + 60 * Math.exp(-t * 30)) * t) * 0.4 * Math.exp(-t * 14)); }
    for (const h of [0, 0.66]) put((b + h) * beat, 0.03, (t) => rnd() * 0.05 * Math.exp(-t * 130)); }
  return out; }
// film-trailer horn
function braam(sec = 3.2) { const ph = [0, 0, 0, 0]; return onePole(buf(sec).map((_, i) => { const t = i / SR; let s = 0; [55, 55.6, 82.4, 110.7].forEach((f, k) => { ph[k] = (ph[k] + f / SR) % 1; s += ph[k] * 2 - 1; }); return Math.tanh(s * 1.3) * 0.7 * Math.min(1, t * 14) * Math.exp(-t * 1.1); }), 0.16); }
// record scratch: the epic music dies
function scratch(sec = 0.55) { let ph = 0; const n = buf(sec).map(() => rnd()); return onePole(buf(sec).map((_, i) => { const t = i / SR, v = Math.sin(t * 24) * Math.exp(-t * 2.5); ph += (900 * Math.abs(v) + 80) / SR; return ((ph % 1) - 0.5 + n[i] * 0.5) * Math.abs(v) * 0.9; }), 0.4); }
// lighter: flint, flint, flame
function lighter(sec = 0.9) { return buf(sec).map((_, i) => { const t = i / SR; let v = 0; for (const a of [0, 0.22]) if (t > a) v += rnd() * Math.exp(-(t - a) * 55) * 0.7; return v + (t > 0.27 ? rnd() * 0.05 * Math.exp(-(t - 0.27) * 4) : 0); }); }
// truck air horn: two detuned reeds, no noise so the seeded sounds above stay the same
function horn(sec = 1.6) { const ph = [0, 0]; return onePole(buf(sec).map((_, i) => { const t = i / SR; let s = 0; [311, 370].forEach((f, k) => { ph[k] = (ph[k] + f / SR) % 1; s += ph[k] * 2 - 1; }); return Math.tanh(s * 1.4) * 0.6 * Math.min(1, t * 30) * Math.min(1, (sec - t) * 12); }), 0.45); }
// big engine: low saw with a firing pulse
function motor(sec = 6) { let ph = 0; return onePole(buf(sec).map((_, i) => { const t = i / SR; ph = (ph + 92 / SR) % 1; return Math.tanh(((ph * 2 - 1) + Math.sin(2 * Math.PI * 46 * t) * 0.8) * 1.5) * 0.4 * (0.75 + 0.25 * Math.sin(2 * Math.PI * 23 * t)); }), 0.25); }
const all = {  rain: rain(), knock: knock(), knock_hard: knock(4, 0.38, 1.3), thunder: thunder(), power_down: powerDown(), drone: drone(), buzz: buzz(), game: game(), sting: sting(), heartbeat: heartbeat(), steps: steps(), crickets: crickets(), birds: birds(), scream: scream(), boom: boom(), crack: crack(), music_box: musicBox(), siren: siren(), baby_cry: babyCry(), giggle: giggle(), wind: wind(), sea: sea(), ding: ding(), knock_glass: hits(3, 0.42, [900, 1730, 2600], 0.035, 0.5), knock_metal: hits(4, 0.5, [180, 437, 811, 1240], 0.12, 0.6), lock: hits(2, 0.13, [1400, 2300], 0.012, 0.9), beep: beep(), breath: breath(), hum: hum(), squelch: squelch(), sob: sob(), scrape: scrape(), tick: tick(), ring: ring(), split: split(), bark: bark(), reggae: reggae(), braam: braam(), scratch: scratch(), lighter: lighter(), horn: horn(), motor: motor() };
for (const [k, v] of Object.entries(all)) { writeWav(`public/sfx/${k}.wav`, v); console.log(k, (v.length / SR).toFixed(1) + 's'); }
