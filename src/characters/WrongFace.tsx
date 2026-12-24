import * as THREE from 'three';
import React from 'react';
import { rand } from '../engine/noise';
import { Limb, Part, V3 } from '../engine/toon';

export const DEAD_SKIN = '#8f9088';
export const lerpColor = (a: string, b: string, t: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()}`;
export const N = 1024;
const SPAN_X = 150, TOP = 20, SPAN_Y = 145; // the patch spans these degrees of the head
export const X = (deg: number) => 512 + (deg / SPAN_X) * N, Y = (deg: number) => ((deg - TOP) / SPAN_Y) * N;
const cache = new Map<string, THREE.CanvasTexture>();
/** Cached 1024 px face painting. Draw with X/Y (degrees across the head; Y 90 = eye level). */
export function paint(key: string, fn: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  let t = cache.get(key);
  if (!t) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = N;
    const c = cv.getContext('2d')!;
    c.lineCap = c.lineJoin = 'round';
    fn(c);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    cache.set(key, t);
  }
  return t;
}

const rad = Math.PI / 180;
/** The piece of head sphere a painting sits on. */
export const FacePatch: React.FC<{ R: number; children: React.ReactNode }> = ({ R, children }) => (
  <mesh renderOrder={2}><sphereGeometry args={[R * 1.035, 48, 48, (90 - SPAN_X / 2) * rad, SPAN_X * rad, TOP * rad, SPAN_Y * rad]} />{children}</mesh>
);

/** wrong 0 = almost the cartoon face it copies (same eyes and cheeks, but lidless, dead centre, too many teeth) .. 1 = sunken sockets,
    unequal bloodshot eyes with pinprick pupils, ear-to-ear mouth. jaw 0 = clenched grin, 1 = gaping. */
function draw(jaw: number, wrong: number, seed: number): THREE.CanvasTexture {
  const key = `${jaw}|${wrong}|${seed}`, L = (a: number, b: number) => a + (b - a) * wrong;
  const hit = cache.get(key);
  if (hit) return hit;
  const cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const c = cv.getContext('2d')!;
  let k = 0;
  const r = () => rand(seed, k++);
  c.lineCap = c.lineJoin = 'round';

  // cheeks it copied
  if (wrong < 1) [-1, 1].forEach((s) => { c.fillStyle = `rgba(244,155,155,${1 - wrong})`; c.beginPath(); c.ellipse(X(s * 36), Y(103), 50, 30, 0, 0, 7); c.fill(); });
  // veins under the skin
  for (let i = 0; i < 16; i++) {
    let x = 90 + r() * 844, y = r() * 1000, a = r() * 6.28;
    c.strokeStyle = `rgba(38,30,44,${(0.25 + r() * 0.3) * wrong})`; c.lineWidth = 1.5 + r() * 2.5; c.beginPath(); c.moveTo(x, y);
    for (let j = 0; j < 7; j++) { a += (r() - 0.5) * 1.5; x += Math.cos(a) * 24; y += Math.sin(a) * 24; c.lineTo(x, y); }
    c.stroke();
  }
  // eyes
  ([[L(-23, -24), L(85, 82), L(84, 58)], [L(23, 25), L(85, 79), L(84, 74)]]).forEach(([dx, dy, er]) => {
    c.globalAlpha = wrong;
    const x = X(dx), y = Y(dy), g = c.createRadialGradient(x, y, er * 0.7, x, y, er * 2.1);
    g.addColorStop(0, 'rgba(6,3,8,1)'); g.addColorStop(0.45, 'rgba(12,6,14,.85)'); g.addColorStop(1, 'rgba(20,10,20,0)');
    c.fillStyle = g; c.fillRect(x - er * 2.2, y - er * 2.2, er * 4.4, er * 4.4);
    for (let i = 0; i < 5; i++) { // black running down the cheeks
      const sx = x + (r() - 0.5) * er * 1.5, len = 60 + r() * 190;
      c.strokeStyle = 'rgba(8,4,10,.85)'; c.lineWidth = 4 + r() * 9; c.beginPath(); c.moveTo(sx, y + er * 0.6); c.quadraticCurveTo(sx + (r() - 0.5) * 30, y + er + len * 0.5, sx + (r() - 0.5) * 24, y + er + len); c.stroke();
    }
    c.globalAlpha = 1; c.fillStyle = wrong < 0.3 ? '#ffffff' : '#f3efe2'; c.beginPath();
    for (let i = 0; i <= 28; i++) { const a = (i / 28) * 6.2832, q = er * (1 + (rand(seed + 5, i % 28) * 0.1 - 0.05) * wrong); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.fill();
    for (let i = 0; i < 13; i++) { // bloodshot, from the rim inwards
      let a = r() * 6.28, q = er * 0.94; c.strokeStyle = `rgba(150,20,24,${0.75 * wrong})`; c.lineWidth = 1.5 + r() * 2; c.beginPath(); c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
      for (let j = 0; j < 4; j++) { a += (r() - 0.5) * 0.35; q -= er * (0.08 + r() * 0.07); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
      c.stroke();
    }
    c.fillStyle = '#050307'; c.beginPath(); c.arc(x, y, er * L(0.36, 0.13), 0, 7); c.fill();
  });
  // nose: two slits
  c.globalAlpha = wrong; c.strokeStyle = '#0c070d'; c.lineWidth = 9;
  [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(512 + s * 15, Y(99)); c.lineTo(512 + s * 24, Y(104)); c.stroke(); });

  // mouth between an upper and a lower smile curve
  c.globalAlpha = 1;
  const W = L(235, 385), corner = Y(L(106, 97)), up = (t: number) => corner + (Y(L(120, 117)) - corner) * (1 - t * t), lo = (t: number) => up(t) + (L(66, 95) + jaw * 235) * Math.sqrt(Math.max(0, 1 - t * t));
  const path = () => { c.beginPath(); for (let i = -40; i <= 40; i++) c.lineTo(512 + (i / 40) * W, up(i / 40)); for (let i = 40; i >= -40; i--) c.lineTo(512 + (i / 40) * W, lo(i / 40)); c.closePath(); };
  c.lineWidth = L(14, 26); c.strokeStyle = '#1a0a10'; path(); c.stroke();
  c.fillStyle = '#050104'; c.fill();
  c.save(); path(); c.clip();
  const n = 17;
  for (const row of [0, 1]) for (let i = 0; i < n; i++) {
    const t0 = -1 + (2 * i) / n + 0.008, t1 = -1 + (2 * (i + 1)) / n - 0.008, tm = (t0 + t1) / 2;
    const gap = lo(tm) - up(tm), len = Math.min(gap * (jaw < 0.15 ? 0.52 : 0.6), 52 + r() * 34 * wrong + jaw * 34), tip = (r() - 0.5) * 12 * wrong;
    const base = row ? lo : up, d = row ? -1 : 1;
    c.fillStyle = wrong < 0.3 ? '#fffdf5' : ['#e9dfbf', '#d8caa0', '#efe8d0', '#c9b98e'][Math.floor(r() * 4)];
    c.beginPath(); c.moveTo(512 + t0 * W, base(t0) - d * 14); c.lineTo(512 + t1 * W, base(t1) - d * 14);
    c.lineTo(512 + (t1 - 0.012 - jaw * 0.02) * W, base(tm) + d * len); c.lineTo(512 + tm * W + tip, base(tm) + d * (len + 5 + jaw * 12)); c.lineTo(512 + (t0 + 0.012 + jaw * 0.02) * W, base(tm) + d * len); c.closePath();
    c.fill(); c.strokeStyle = '#1a0a10'; c.lineWidth = L(3, 5); c.stroke();
  }
  c.lineWidth = L(4, 34); c.strokeStyle = '#4a0f18'; path(); c.stroke(); // gums
  c.restore();
  // skin torn past the corners
  c.globalAlpha = wrong;
  [-1, 1].forEach((s) => { for (let i = 0; i < 4; i++) { c.strokeStyle = '#1a0a10'; c.lineWidth = 9 - i * 1.8; c.beginPath(); c.moveTo(512 + s * W * 0.98, corner + 4); c.quadraticCurveTo(512 + s * (W + 24), corner - 14 - i * 14, 512 + s * (W + 46 + r() * 26), corner - 44 - i * 22 + r() * 26); c.stroke(); } });

  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  cache.set(key, t);
  return t;
}
/** glow 0..1: how much of the face shows by itself in the dark. Goes over a head sphere of radius R at the origin. */
export const WrongFace: React.FC<{ R: number; jaw?: number; wrong?: number; glow?: number; seed?: number }> = ({ R, jaw = 0, wrong = 1, glow = 1, seed = 3 }) => {
  const g = 0.12 + 0.88 * glow;
  return (
    <mesh renderOrder={2}>
      <sphereGeometry args={[R * 1.035, 48, 48, (90 - SPAN_X / 2) * rad, SPAN_X * rad, TOP * rad, SPAN_Y * rad]} />
      <meshBasicMaterial map={draw(Math.round(Math.max(0, Math.min(1, jaw)) * 12) / 12, Math.round(wrong * 8) / 8, seed)} color={new THREE.Color(g, g * 0.97, g * 0.92)} transparent toneMapped={false} fog={false} />
    </mesh>
  );
};
/** Head stretches down as the jaw drops. */
export const jawStretch = (R: number, jaw = 0): { position: V3; scale: V3 } => ({ position: [0, -R * 0.24 * jaw, 0], scale: [1 - 0.08 * jaw, 1 + 0.3 * jaw, 1] });

/** Hand with fingers far too long. Origin = wrist, fingers along -y, palm facing +z. curl bends them forward. */
export const Claw: React.FC<{ s?: number; curl?: number; skin?: string }> = ({ s = 1, curl = 0.3, skin = DEAD_SKIN }) => (
  <group scale={s}>
    <Part shape={{ s: 'sphere', r: 0.05 }} p={[0, -0.03, 0]} sc={[0.95, 1.15, 0.5]} color={skin} outline={0.12} />
    {[-0.038, -0.013, 0.013, 0.038].map((x, i) => {
      const l = [0.15, 0.19, 0.2, 0.16][i], a: V3 = [x, -0.07, 0], b: V3 = [x * 1.9, -0.07 - l, curl * 0.05], e: V3 = [x * 2.1, -0.07 - l - 0.13 * Math.cos(curl * 1.4), curl * 0.05 + 0.13 * Math.sin(curl * 1.4)];
      return <group key={i}><Limb a={a} b={b} r={0.011} color={skin} outline={0.35} /><Limb a={b} b={e} r={0.009} color={skin} outline={0.35} /><Part shape={{ s: 'sphere', r: 0.013 }} p={e} color="#0c070d" outline={0} /></group>;
    })}
    <Limb a={[0.045, -0.03, 0]} b={[0.1, -0.14, 0.03]} r={0.011} color={skin} outline={0.35} />
  </group>
);
