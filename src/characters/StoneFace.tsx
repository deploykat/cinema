import React, { useMemo } from 'react';
import * as THREE from 'three';
import { rand } from '../engine/noise';
import { INK, V3, toonMat } from '../engine/toon';
import { FacePatch, N, X, Y, paint } from './WrongFace';

export const NECK = 0.1;
/** Long narrow head. */
export const STONE_HEAD: { position: V3; scale: V3 } = { position: [0, 0.04, 0], scale: [0.86, 1.2, 0.94] };
const BLACK = '#07060a', HOLLOW = new THREE.MeshBasicMaterial({ color: '#0b0b10', side: THREE.BackSide });

/** Carved to scare: pits for eyes with a pale ball and a drilled pupil that aims, brows cut down to the nose, centuries of black
    water under them, and stone teeth. mouth 0 = clenched, 1 = the jaw has broken loose. */
function draw(lx: number, ly: number, mouth: number) {
  return paint(`stone|${lx}|${ly}|${mouth}`, (c) => {
    let k = 0; const r = () => rand(11, k++);
    for (let i = 0; i < 260; i++) { c.fillStyle = r() > 0.4 ? 'rgba(40,44,48,.28)' : 'rgba(235,240,240,.22)'; c.beginPath(); c.arc(r() * N, 60 + r() * (N - 120), 1 + r() * 5, 0, 7); c.fill(); }
    [-1, 1].forEach((s) => { // cheek hollows
      const g = c.createRadialGradient(X(s * 40), Y(112), 10, X(s * 40), Y(112), 130); g.addColorStop(0, 'rgba(20,20,28,.6)'); g.addColorStop(1, 'rgba(20,20,28,0)'); c.fillStyle = g; c.fillRect(0, 0, N, N);
      const x = X(s * 21), y = Y(84), e = c.createRadialGradient(x, y, 50, x, y, 118); e.addColorStop(0, BLACK); e.addColorStop(0.5, 'rgba(7,6,10,.92)'); e.addColorStop(1, 'rgba(7,6,10,0)'); c.fillStyle = e; c.fillRect(x - 125, y - 125, 250, 250);
      for (let i = 0; i < 7; i++) { // black water
        const sx = x + (i - 3) * 20 + r() * 8, len = 130 + r() * 330; const w = c.createLinearGradient(0, y, 0, y + len); w.addColorStop(0, BLACK); w.addColorStop(1, 'rgba(7,6,10,0)');
        c.strokeStyle = w; c.lineWidth = 5 + r() * 13; c.beginPath(); c.moveTo(sx, y + 40); c.quadraticCurveTo(sx + s * 14, y + len * 0.5, sx + s * r() * 20, y + len); c.stroke();
      }
      c.fillStyle = '#eef0ea'; c.beginPath(); c.ellipse(x, y + 4, 47, 43, 0, 0, 7); c.fill();
      c.fillStyle = BLACK; c.beginPath(); c.arc(x + lx * 26, y + 4 - ly * 22, 10.5, 0, 7); c.fill();
      // the brow is a ledge that cuts the eye
      c.fillStyle = '#8b9296'; c.strokeStyle = BLACK; c.lineWidth = 7; c.beginPath(); c.moveTo(X(s * 6), Y(84)); c.lineTo(X(s * 8), Y(72)); c.quadraticCurveTo(X(s * 24), Y(63), X(s * 38), Y(68)); c.quadraticCurveTo(X(s * 24), Y(73), X(s * 6), Y(84)); c.fill(); c.stroke();
      c.strokeStyle = BLACK; c.lineWidth = 6; c.beginPath(); c.moveTo(X(s * 3.5), Y(101)); c.lineTo(X(s * 5.5), Y(105)); c.stroke();
    });
    // nose, broken off
    c.fillStyle = 'rgba(14,13,18,.85)'; c.beginPath(); c.moveTo(X(-1), Y(90)); c.lineTo(X(4), Y(102)); c.lineTo(X(0), Y(105)); c.lineTo(X(-4), Y(102)); c.closePath(); c.fill();
    // mouth
    const W = 205 - mouth * 45, top = Y(117), up = (t: number) => top - 46 * t * t + 6, lo = (t: number) => up(t) + (62 + mouth * 215) * Math.sqrt(Math.max(0, 1 - t ** 4));
    const path = () => { c.beginPath(); for (let i = -30; i <= 30; i++) c.lineTo(512 + (i / 30) * W, up(i / 30)); for (let i = 30; i >= -30; i--) c.lineTo(512 + (i / 30) * W, lo(i / 30)); c.closePath(); };
    c.strokeStyle = BLACK; c.lineWidth = 16; path(); c.stroke(); c.fillStyle = BLACK; c.fill();
    c.save(); path(); c.clip();
    const n = 11;
    for (const row of [0, 1]) for (let i = 0; i < n; i++) {
      if ((i === 3 && !row) || (i === 7 && row)) continue; // knocked out
      const t0 = -1 + (2 * i) / n + 0.012, t1 = -1 + (2 * (i + 1)) / n - 0.012, m = (t0 + t1) / 2, b = row ? lo : up, d = row ? -1 : 1, len = Math.min((lo(m) - up(m)) * 0.5, 44 + r() * 26 + mouth * 26);
      c.fillStyle = ['#c9cdca', '#a9b0b0', '#dcdfda'][i % 3]; c.strokeStyle = BLACK; c.lineWidth = 5;
      c.beginPath(); c.moveTo(512 + t0 * W, b(t0) - d * 12); c.lineTo(512 + t1 * W, b(t1) - d * 12); c.lineTo(512 + t1 * W, b(m) + d * len * (0.8 + r() * 0.2)); c.lineTo(512 + t0 * W, b(m) + d * len); c.closePath(); c.fill(); c.stroke();
    }
    c.restore();
    // cracks: from the mouth corners and across the forehead
    const crack = (x: number, y: number, a: number, len: number, w: number) => { for (let i = 0; i < len; i++) { const nx = x + Math.cos(a) * 26, ny = y + Math.sin(a) * 26; c.strokeStyle = BLACK; c.lineWidth = w * (1 - i / len) + 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); x = nx; y = ny; a += (r() - 0.5) * 1.3; if (i === 3 && len > 5) crack(x, y, a + 0.9, 4, w * 0.6); } };
    crack(512 - W, up(1), Math.PI * 1.15, 8, 11); crack(512 + W, up(1), -0.35, 9, 11); crack(X(14), Y(66), -1.9, 9, 12); crack(X(-30), Y(66), -1.2, 5, 7);
  });
}
const q = (x: number, n: number) => Math.round(x * n) / n;
export const StoneFace: React.FC<{ R: number; look?: [number, number]; mouth?: number }> = ({ R, look = [0, 0], mouth = 0 }) => {
  const map = draw(q(look[0], 5), q(look[1], 5), q(Math.max(0, Math.min(1, mouth)), 10));
  const mat = useMemo(() => { const m = toonMat('#ffffff').clone(); m.map = map; m.transparent = true; m.emissive.set('#ffffff'); m.emissiveMap = map; m.emissiveIntensity = 0.12; return m; }, [map]);
  return <FacePatch R={R}><primitive object={mat} attach="material" /></FacePatch>;
};

/** Carved cloth: rows of [y, radius, half opening at the front]; folds deepen downwards. */
export function cloth(rows: V3[], folds: number, depth: number) {
  const n = 96, pos: number[] = [], idx: number[] = [], m = 5, all: V3[] = [];
  rows.slice(1).forEach((b, i) => { for (let j = i ? 1 : 0; j <= m; j++) all.push([0, 1, 2].map((k) => rows[i][k] + ((b[k] - rows[i][k]) * j) / m) as V3); });
  all.forEach(([y, rad, open], i) => { for (let j = 0; j <= n; j++) { const a = open + ((Math.PI * 2 - open * 2) * j) / n, d = rad * (1 + Math.cos(a * folds) * depth * (i / all.length)); pos.push(Math.sin(a) * d, y, Math.cos(a) * d); } });
  for (let i = 0; i < all.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const HOOD = cloth([[1.42, 0.02, 0], [1.34, 0.5, 0], [1.08, 0.94, 0.25], [0.7, 1.2, 0.62], [0, 1.3, 0.78], [-0.8, 1.2, 0.72], [-1.25, 1.3, 0.5], [-1.9, 1.75, 0.4], [-2.6, 1.85, 0.75]], 9, 0.09);
const ROBE = cloth([[1.36, 0.19, 0], [0.95, 0.2, 0], [0.7, 0.25, 0], [0.02, 0.38, 0]], 13, 0.12);
export const Shroud: React.FC<{ R: number; color: string }> = ({ R, color }) => (
  <group scale={R}><mesh geometry={HOOD} material={toonMat(color)} castShadow /><mesh geometry={HOOD} material={HOLLOW} /><mesh geometry={HOOD} material={INK} scale={[1.035, 1.015, 1.035]} /></group>
);
export const Robe: React.FC<{ color: string }> = ({ color }) => <group><mesh geometry={ROBE} material={toonMat(color)} castShadow /><mesh geometry={ROBE} material={INK} scale={[1.05, 1, 1.05]} /></group>;
