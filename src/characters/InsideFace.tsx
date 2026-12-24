import React from 'react';
import { rand } from '../engine/noise';
import { Part } from '../engine/toon';
import { FacePatch, N, X, Y, paint } from './WrongFace';

/** Never had eyelids or lips: wet skin over a skull, wide-set staring eyes, a round throat with rings of teeth. */
const draw = (jaw: number) => paint(`inside|${jaw}`, (c) => {
  let k = 0; const r = () => rand(29, k++);
  for (let i = 0; i < 26; i++) { let x = r() * N, y = r() * N, a = r() * 6.28; c.strokeStyle = `rgba(${r() > 0.5 ? '96,14,26' : '40,26,48'},${0.3 + r() * 0.35})`; c.lineWidth = 2 + r() * 3; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 9; j++) { a += (r() - 0.5) * 1.3; x += Math.cos(a) * 26; y += Math.sin(a) * 26; c.lineTo(x, y); } c.stroke(); }
  [-1, 1].forEach((s) => {
    const h = c.createRadialGradient(X(s * 48), Y(116), 10, X(s * 48), Y(116), 150); h.addColorStop(0, 'rgba(24,8,16,.75)'); h.addColorStop(1, 'rgba(24,8,16,0)'); c.fillStyle = h; c.fillRect(0, 0, N, N);
    const x = X(s * 28), y = Y(77 + (s > 0 ? 3 : 0)), e = 78 + (s > 0 ? 8 : 0);
    const g = c.createRadialGradient(x, y, e * 0.8, x, y, e * 1.75); g.addColorStop(0, '#16040a'); g.addColorStop(0.35, 'rgba(74,8,18,.95)'); g.addColorStop(1, 'rgba(40,6,16,0)'); c.fillStyle = g; c.fillRect(x - e * 2, y - e * 2, e * 4, e * 4);
    c.fillStyle = '#f1ebdf'; c.beginPath(); c.arc(x, y, e, 0, 7); c.fill();
    for (let i = 0; i < 18; i++) { let a = (i / 18) * 6.28 + r() * 0.2, q = e * 0.97; c.strokeStyle = 'rgba(160,18,26,.8)'; c.lineWidth = 1.5 + r() * 2.5; c.beginPath(); c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); for (let j = 0; j < 4; j++) { a += (r() - 0.5) * 0.3; q -= e * (0.05 + r() * 0.09); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.stroke(); }
    const ix = x - s * 9, iy = y + 5; c.fillStyle = '#5d6f74'; c.beginPath(); c.arc(ix, iy, e * 0.3, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = '#1b2226'; c.stroke();
    c.fillStyle = '#020103'; c.beginPath(); c.arc(ix, iy, e * 0.1, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - 9, iy - 10, 5, 0, 7); c.fill();
    c.fillStyle = '#16040a'; c.beginPath(); c.ellipse(512 + s * 15, Y(96), 7, 17, s * 0.3, 0, 7); c.fill();
  });
  const w = 120 + jaw * 95, h = 84 + jaw * 190, cy = Y(118) + jaw * 95;
  for (let i = 0; i < 30; i++) { const a = (i / 30) * 6.283, q = 1.12 + r() * 0.22; c.strokeStyle = 'rgba(46,6,16,.8)'; c.lineWidth = 7; c.beginPath(); c.moveTo(512 + Math.cos(a) * w, cy + Math.sin(a) * h); c.lineTo(512 + Math.cos(a) * w * q, cy + Math.sin(a) * h * q); c.stroke(); }
  c.fillStyle = '#5e0f1c'; c.strokeStyle = '#1a0409'; c.lineWidth = 14; c.beginPath(); c.ellipse(512, cy, w, h, 0, 0, 7); c.fill(); c.stroke();
  [[0.98, 26, 0.36], [0.68, 20, 0.3], [0.42, 14, 0.2]].forEach(([q, n, len], ring) => {
    c.fillStyle = ['#34070f', '#1d0409', '#050102'][ring]; c.beginPath(); c.ellipse(512, cy, w * q * 0.93, h * q * 0.93, 0, 0, 7); c.fill();
    for (let i = 0; i < n; i++) { const a = ((i + ring * 0.5) / n) * 6.283, d = 2.4 / n, i2 = q - len * (0.75 + r() * 0.35); c.fillStyle = ['#e8dcb8', '#d2c092', '#a8936a'][ring]; c.strokeStyle = '#1a0409'; c.lineWidth = 3; c.beginPath(); c.moveTo(512 + Math.cos(a - d) * w * q, cy + Math.sin(a - d) * h * q); c.lineTo(512 + Math.cos(a + d) * w * q, cy + Math.sin(a + d) * h * q); c.lineTo(512 + Math.cos(a) * w * i2, cy + Math.sin(a) * h * i2); c.closePath(); c.fill(); c.stroke(); }
  });
});
export const InsideFace: React.FC<{ R: number; jaw?: number; skin: string }> = ({ R, jaw = 0, skin }) => (
  <group scale={[0.84, 1.18 + jaw * 0.2, 0.92]}>
    <Part shape={{ s: 'sphere', r: R }} color={skin} outline={0.03} />
    <FacePatch R={R}><meshBasicMaterial map={draw(Math.round(Math.max(0, Math.min(1, jaw)) * 8) / 8)} transparent toneMapped={false} fog={false} /></FacePatch>
  </group>
);
