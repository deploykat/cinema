import React from 'react';
import { rand } from '../engine/noise';
import { Arm, Limb, Part, V3, toonMat } from '../engine/toon';
import { Shroud, cloth } from './StoneFace';
import { Claw, FacePatch, N, X, Y, paint } from './WrongFace';

type Ctx = CanvasRenderingContext2D;
/** hollow: pits and a sewn mouth · slit: no face, it opens sideways · drown: waterlogged · many: too many eyes · wail: a mouth to the chest · granny: a kind old face */
export type Kind = 'hollow' | 'slit' | 'drown' | 'many' | 'wail' | 'granny';
const INK = '#08050a';
const SKIN: Record<Kind, string> = { hollow: '#a9a79c', slit: '#cdbdb0', drown: '#7d9896', many: '#b79d93', wail: '#c9c5bf', granny: '#c69d7d' };
const HEAD: Record<Kind, V3> = { hollow: [0.9, 1.12, 0.96], slit: [0.92, 1.14, 0.96], drown: [1.02, 1.06, 1], many: [1.06, 1.08, 1], wail: [0.84, 1.16, 0.94], granny: [0.96, 1, 1] };
const pit = (c: Ctx, x: number, y: number, r: number, col = '8,5,10') => { const g = c.createRadialGradient(x, y, r * 0.35, x, y, r); g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(0.55, `rgba(${col},.85)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const eye = (c: Ctx, x: number, y: number, r: number, k: number, o: { white?: string; iris?: string; dot?: number; dx?: number; dy?: number } = {}) => {
  pit(c, x, y, r * 1.8, '40,8,18');
  c.fillStyle = o.white ?? '#f1ece0'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(3, r * 0.08); c.stroke();
  for (let i = 0; i < 12; i++) { let a = rand(k, i) * 6.28, q = r * 0.95; c.strokeStyle = 'rgba(158,20,28,.7)'; c.lineWidth = 1 + r * 0.025; c.beginPath(); c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); for (let j = 0; j < 4; j++) { a += (rand(k + 1, i * 5 + j) - 0.5) * 0.4; q -= r * 0.11; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.stroke(); }
  const ix = x + (o.dx ?? 0) * r * 0.4, iy = y + (o.dy ?? 0) * r * 0.4;
  if (o.iris) { c.fillStyle = o.iris; c.beginPath(); c.arc(ix, iy, r * 0.34, 0, 7); c.fill(); }
  c.fillStyle = '#020103'; c.beginPath(); c.arc(ix, iy, r * (o.dot ?? 0.13), 0, 7); c.fill();
};
const teeth = (c: Ctx, cx: number, cy: number, w: number, h: number, n: number, len: number, k: number) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, d = 2.5 / n, q = 1 - len * (0.7 + rand(k, i) * 0.5); c.fillStyle = ['#e6dbb9', '#cdbb8d', '#f0e9d2'][i % 3]; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(cx + Math.cos(a - d) * w, cy + Math.sin(a - d) * h); c.lineTo(cx + Math.cos(a + d) * w, cy + Math.sin(a + d) * h); c.lineTo(cx + Math.cos(a) * w * q, cy + Math.sin(a) * h * q); c.closePath(); c.fill(); c.stroke(); } };
const DRAW: Record<Kind, (c: Ctx, jaw: number) => void> = {
  hollow(c, jaw) {
    [-1, 1].forEach((s) => { const x = X(s * 22), y = Y(84); pit(c, x, y, 150); c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, 74, 88, s * 0.15, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x - s * 6, y + 10, 9, 0, 7); c.fill();
      for (let i = 0; i < 5; i++) { c.strokeStyle = 'rgba(8,5,10,.8)'; c.lineWidth = 5 + rand(4, i) * 9; c.beginPath(); c.moveTo(x + (i - 2) * 24, y + 60); c.lineTo(x + (i - 2) * 26, y + 130 + rand(5, i) * 260); c.stroke(); } });
    const w = 250, y0 = Y(124), h = 8 + jaw * 190; c.fillStyle = INK; c.beginPath(); for (let i = -20; i <= 20; i++) c.lineTo(512 + (i / 20) * w, y0 - 40 * (i / 20) ** 2); for (let i = 20; i >= -20; i--) c.lineTo(512 + (i / 20) * w, y0 - 40 * (i / 20) ** 2 + h * (1 - (i / 20) ** 2) + 5); c.fill();
    for (let i = -6; i <= 6; i++) { const x = 512 + i * 36, t = (i * 36) / w, y = y0 - 40 * t * t; c.strokeStyle = '#4a1016'; c.lineWidth = 8; c.beginPath(); c.moveTo(x - 7, y - 28); c.lineTo(x + 7, y + 30 + h * (1 - t * t)); c.stroke(); }
  },
  slit(c, jaw) {
    [-1, 1].forEach((s) => pit(c, X(s * 24), Y(84), 95, '120,96,92')); pit(c, 512, Y(122), 80, '140,112,106');
    const w = 7 + jaw * 210, top = Y(48), bot = Y(150), cy = (top + bot) / 2, h = (bot - top) / 2;
    c.fillStyle = '#5a0f1a'; c.strokeStyle = '#2a0a10'; c.lineWidth = 12; c.beginPath(); c.moveTo(512, top); c.quadraticCurveTo(512 + w * 1.6, cy, 512, bot); c.quadraticCurveTo(512 - w * 1.6, cy, 512, top); c.fill(); c.stroke();
    if (jaw > 0.1) { c.fillStyle = '#0a0204'; c.beginPath(); c.moveTo(512, top + 40); c.quadraticCurveTo(512 + w * 1.2, cy, 512, bot - 40); c.quadraticCurveTo(512 - w * 1.2, cy, 512, top + 40); c.fill();
      [-1, 1].forEach((s) => { for (let i = 1; i < 17; i++) { const t = i / 17, y = top + 2 * h * t, e = w * 1.6 * 2 * t * (1 - t), l = e * (0.42 + rand(8, i) * 0.25); c.fillStyle = i % 2 ? '#e9dfc2' : '#cfbd90'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(512 + s * e, y - 20); c.lineTo(512 + s * e, y + 20); c.lineTo(512 + s * (e - l), y); c.closePath(); c.fill(); c.stroke(); } });
      eye(c, 512, cy - 20, 30 + jaw * 48, 31, { dot: 0.16, iris: '#7a2a2a' }); }
  },
  drown(c, jaw) {
    for (let i = 0; i < 22; i++) { let x = rand(1, i) * N, y = rand(2, i) * N, a = rand(3, i) * 6.28; c.strokeStyle = 'rgba(24,58,66,.5)'; c.lineWidth = 2 + rand(4, i) * 4; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 8; j++) { a += (rand(5, i * 9 + j) - 0.5) * 1.4; x += Math.cos(a) * 28; y += Math.sin(a) * 28; c.lineTo(x, y); } c.stroke(); }
    [-1, 1].forEach((s) => { pit(c, X(s * 24), Y(86), 165, '14,34,44'); eye(c, X(s * 24), Y(84 + s), 76 - s * 5, 14 + s, { white: '#dfe7e0', iris: '#9fb4ae', dot: 0.1, dy: 0.2 }); });
    const h = 40 + jaw * 210, y = Y(122) + h * 0.7; c.fillStyle = '#1b2f36'; c.beginPath(); c.ellipse(512, y, 135, h + 18, 0, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(512, y, 112, h, 0, 0, 7); c.fill(); teeth(c, 512, y, 112, h, 18, 0.24, 41);
    for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(10,24,28,.9)'; c.lineWidth = 6 + rand(6, i) * 12; c.beginPath(); c.moveTo(430 + i * 20, y + h * 0.8); c.lineTo(425 + i * 21, y + h + 40 + rand(7, i) * 160); c.stroke(); }
  },
  many(c, jaw) {
    ([[-22, 86, 62], [24, 82, 70], [2, 62, 44], [-40, 68, 34], [44, 64, 38], [-44, 100, 40], [47, 101, 30], [-12, 104, 26], [15, 107, 30], [-20, 56, 24]] as number[][]).forEach(([x, y, r], i) => eye(c, X(x), Y(y), r, 50 + i * 3, { iris: ['#6a4a2a', '#4a5a4a', '#5a3030'][i % 3], dot: 0.15, dx: -x / 70, dy: (100 - y) / 90 }));
    const w = 190 + jaw * 60, y0 = Y(124), h = 46 + jaw * 170, up = (t: number) => y0 - 34 * t * t, lo = (t: number) => up(t) + h * (1 - t * t); c.fillStyle = INK; c.strokeStyle = '#3a0c14'; c.lineWidth = 14; c.beginPath(); for (let i = -20; i <= 20; i++) c.lineTo(512 + (i / 20) * w, up(i / 20)); for (let i = 20; i >= -20; i--) c.lineTo(512 + (i / 20) * w, lo(i / 20)); c.closePath(); c.stroke(); c.fill();
    for (let i = -7; i < 7; i++) { const t = (i + 0.5) / 7.4, x = 512 + t * w, l = Math.min(34, (lo(t) - up(t)) * 0.46); c.fillStyle = '#efe7cf'; c.strokeStyle = INK; c.lineWidth = 3; for (const [y, d] of [[up(t), 1], [lo(t), -1]]) { c.beginPath(); c.rect(x - w / 16, d > 0 ? y : y - l, w / 8, l); c.fill(); c.stroke(); } }
  },
  wail(c, jaw) {
    [-1, 1].forEach((s) => { pit(c, X(s * 21), Y(74), 120, '30,12,24'); eye(c, X(s * 21), Y(74), 44, 71 + s, { dot: 0.17, dx: -s * 0.2 }); c.strokeStyle = 'rgba(60,20,30,.7)'; c.lineWidth = 6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(X(s * (18 + i * 5)), Y(84)); c.quadraticCurveTo(X(s * (28 + i * 5)), Y(100), X(s * (24 + i * 4)), Y(118 + i * 4)); c.stroke(); } });
    const top = Y(92), h = 90 + jaw * 215, y = top + h, w = 96 + jaw * 78; c.fillStyle = '#5b1420'; c.beginPath(); c.ellipse(512, y, w + 20, h + 20, 0, 0, 7); c.fill(); c.fillStyle = '#050103'; c.beginPath(); c.ellipse(512, y, w, h, 0, 0, 7); c.fill(); teeth(c, 512, y, w, h, 30, 0.2, 77);
  },
  granny(c, jaw) {
    // jaw > 0: the lids go up and the smile keeps going
    if (jaw > 0) { [-1, 1].forEach((s) => eye(c, X(s * 21), Y(84), 58 + jaw * 40, 60 + s, { dot: 0.12 })); [58, 62, 66].forEach((y) => { c.strokeStyle = 'rgba(96,58,42,.6)'; c.lineWidth = 7; c.beginPath(); c.moveTo(370, Y(y)); c.quadraticCurveTo(512, Y(y - 5), 654, Y(y)); c.stroke(); });
      const w = 150 + jaw * 130, h = 26 + jaw * 120, my = Y(122); c.fillStyle = INK; c.beginPath(); c.ellipse(512, my, w, h, 0, 0, 7); c.fill(); teeth(c, 512, my, w, h, 26, 0.3, 71); c.strokeStyle = '#6a1c22'; c.lineWidth = 14; c.beginPath(); c.ellipse(512, my, w, h, 0, 0, 7); c.stroke(); return; }
    [-1, 1].forEach((s) => { for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(96,58,42,.55)'; c.lineWidth = 6; c.beginPath(); c.arc(X(s * 22), Y(92 + i * 4), 62 + i * 9, 0.5, 2.6); c.stroke(); } c.beginPath(); c.arc(X(s * 46), Y(84), 60, s > 0 ? 2.4 : -0.7, s > 0 ? 3.9 : 0.75); c.stroke();
      c.fillStyle = '#fbf6ea'; c.beginPath(); c.ellipse(X(s * 21), Y(85), 52, 42, 0, 0, 7); c.fill(); c.fillStyle = '#c69d7d'; c.fillRect(X(s * 21) - 60, Y(85) - 46, 120, 28); c.fillStyle = '#241a1a'; c.beginPath(); c.arc(X(s * 21), Y(86), 20, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(X(s * 21) + 7, Y(86) - 7, 6, 0, 7); c.fill();
      c.strokeStyle = '#d8d2cc'; c.lineWidth = 12; c.beginPath(); c.moveTo(X(s * 11), Y(72)); c.quadraticCurveTo(X(s * 22), Y(66), X(s * 33), Y(73)); c.stroke(); });
    c.strokeStyle = 'rgba(96,58,42,.5)'; c.lineWidth = 5; [58, 62, 66].forEach((y, i) => { c.beginPath(); c.moveTo(360 + i * 12, Y(y)); c.quadraticCurveTo(512, Y(y - 3), 664 - i * 12, Y(y)); c.stroke(); });
    c.strokeStyle = '#6a2c2c'; c.lineWidth = 11; c.beginPath(); c.moveTo(X(-16), Y(120)); c.quadraticCurveTo(512, Y(127), X(16), Y(120)); c.stroke();
  },
};
const HR = 0.3;
export interface GhostPose { jaw?: number; yaw?: number; pitch?: number; roll?: number; neck?: number; lean?: number; hands?: { l?: V3; r?: V3 }; glow?: number }
/** Head only, centred on the face. For close-ups. */
export const GhostHead: React.FC<{ kind: Kind; hair?: string | null; jaw?: number; glow?: number }> = ({ kind, hair = '#0c0a10', jaw = 0, glow = 0.75 }) => {
  const h = HEAD[kind], q = Math.round(Math.max(0, Math.min(1, jaw)) * 8) / 8, g = Math.round((0.2 + 0.8 * glow) * 255);
  return (
    <group>
      <group scale={[h[0], h[1] * (1 + (kind === 'wail' ? 0.22 : 0.1) * q), h[2]]}>
        <Part shape={{ s: 'sphere', r: HR }} color={SKIN[kind]} outline={0.03} />
        <FacePatch R={HR}><meshBasicMaterial map={paint(`g|${kind}|${q}`, (c) => DRAW[kind](c, q))} transparent toneMapped={false} fog={false} color={`rgb(${g},${g},${g})`} /></FacePatch>
      </group>
      {hair && kind !== 'granny' && <Shroud R={HR * 0.97} color={hair} />}
      {kind === 'granny' && <><Part shape={{ s: 'cap', r: HR * 1.1, theta: 1.35 }} p={[0, 0, -0.03]} r={[-0.6, 0, 0]} color="#cfcac6" outline={0.02} /><Part shape={{ s: 'sphere', r: 0.11 }} p={[0, 0.24, -0.24]} color="#cfcac6" /></>}
    </group>
  );
};
const GOWN = cloth([[1.4, 0.13, 0], [1.3, 0.2, 0], [0.85, 0.2, 0], [0.4, 0.3, 0], [0.04, 0.37, 0]], 11, 0.1);
/** Standing figure, origin on the floor, facing +z, face at y 1.78. feet=false floats. */
export const Ghost: React.FC<{ kind: Kind; dress?: string; hair?: string | null; pose?: GhostPose; position?: V3; rotation?: V3; scale?: number }> = ({ kind, dress = '#d9d5cc', hair, pose: o = {}, position, rotation, scale = 1 }) => {
  const kind0 = kind === 'granny', nk = o.neck ?? 0;
  return (
    <group position={position} rotation={rotation} scale={scale}><group rotation={[o.lean ?? 0, 0, 0]}>
      <mesh geometry={GOWN} material={toonMat(dress)} castShadow />
      {([[-1, o.hands?.l], [1, o.hands?.r]] as [number, V3 | undefined][]).map(([s, h]) => {
        const to: V3 = h ?? [s * 0.28, kind0 ? 0.78 : 0.5, 0.06];
        return kind0 ? <Arm key={s} from={[s * 0.2, 1.28, 0]} hand={to} bend={[s * 0.05, 0, -0.03]} r={0.055} sleeve={dress} skin={SKIN[kind]} />
          : <group key={s}><Limb a={[s * 0.18, 1.3, 0]} b={[(s * 0.2 + to[0]) / 2 + s * 0.07, (1.3 + to[1]) / 2, to[2] / 2 - 0.03]} r={0.05} color={dress} /><Limb a={[(s * 0.2 + to[0]) / 2 + s * 0.07, (1.3 + to[1]) / 2, to[2] / 2 - 0.03]} b={to} r={0.03} color={SKIN[kind]} /><group position={to} rotation={h ? [-0.3, 0, Math.PI] : [0.1, 0, 0]}><Claw skin={SKIN[kind]} s={1.1} curl={h ? 0.15 : 0.4} /></group></group>;
      })}
      <Limb a={[0, 1.36, 0]} b={[0, 1.52 + nk, 0]} r={0.055} color={SKIN[kind]} />
      <group position={[0, 1.5 + nk, 0]} rotation={[o.pitch ?? 0, o.yaw ?? 0, o.roll ?? 0]}><group position={[0, 0.29, 0.02]}><GhostHead kind={kind} hair={hair} jaw={o.jaw} glow={o.glow} /></group></group>
    </group></group>
  );
};
