import React from 'react';
import { Part, V3 } from '../engine/toon';

export interface Hole { x: number; y: number; w: number; h: number }
/** Wall in the xy plane (faces ±z) with an optional rectangular hole centred at (hole.x, hole.y). */
export const Wall: React.FC<{ w: number; h: number; z: number; color: string; hole?: Hole }> = ({ w, h, z, color, hole }) => {
  if (!hole) return <Part shape={{ s: 'box', w, h, d: 0.1 }} p={[0, h / 2, z]} color={color} outline={0} />;
  const l = hole.x - hole.w / 2 + w / 2, r = w / 2 - hole.x - hole.w / 2, b = hole.y - hole.h / 2, t = h - hole.y - hole.h / 2;
  return (
    <>
      <Part shape={{ s: 'box', w: l, h, d: 0.1 }} p={[-w / 2 + l / 2, h / 2, z]} color={color} outline={0} />
      <Part shape={{ s: 'box', w: r, h, d: 0.1 }} p={[w / 2 - r / 2, h / 2, z]} color={color} outline={0} />
      {b > 0 && <Part shape={{ s: 'box', w: hole.w, h: b, d: 0.1 }} p={[hole.x, b / 2, z]} color={color} outline={0} />}
      {t > 0 && <Part shape={{ s: 'box', w: hole.w, h: t, d: 0.1 }} p={[hole.x, h - t / 2, z]} color={color} outline={0} />}
    </>
  );
};
/** Box room centred on x/z = 0, floor at y = 0. `back` = hole in the -z wall, `front` = hole in the +z wall. */
export const Room: React.FC<{ w: number; d: number; h: number; wall: string; floor: string; ceil?: string; back?: Hole; front?: Hole; boards?: string }> = ({ w, d, h, wall, floor, ceil = '#3a3a48', back, front, boards }) => (
  <group>
    <Part shape={{ s: 'box', w, h: 0.1, d }} p={[0, -0.05, 0]} color={floor} outline={0} />
    {boards && Array.from({ length: Math.floor(w / 0.4) }, (_, i) => <Part key={i} shape={{ s: 'box', w: 0.012, h: 0.002, d }} p={[-w / 2 + 0.2 + i * 0.4, 0.002, 0]} color={boards} outline={0} shadow={false} />)}
    <Part shape={{ s: 'box', w, h: 0.1, d }} p={[0, h + 0.05, 0]} color={ceil} outline={0} />
    {[-1, 1].map((s) => <Part key={s} shape={{ s: 'box', w: 0.1, h, d }} p={[s * (w / 2 + 0.05), h / 2, 0]} color={wall} outline={0} />)}
    <Wall w={w} h={h} z={-d / 2} color={wall} hole={back} />
    <Wall w={w} h={h} z={d / 2} color={wall} hole={front} />
  </group>
);
/** Frame + cross bars for a hole. */
export const WindowFrame: React.FC<{ hole: Hole; z: number; color?: string; bars?: boolean }> = ({ hole: { x, y, w, h }, z, color = '#e9dfc9', bars = true }) => (
  <group position={[x, y, z]}>
    {([[0, h / 2, w + 0.14, 0.08], [0, -h / 2, w + 0.14, 0.08], [-w / 2, 0, 0.08, h], [w / 2, 0, 0.08, h], ...(bars ? [[0, 0, 0.04, h], [0, 0, w, 0.04]] : [])] as number[][]).map(([px, py, pw, ph], i) => (
      <Part key={i} shape={{ s: 'box', w: pw, h: ph, d: 0.14 }} p={[px, py, 0]} color={color} outline={0.02} />
    ))}
  </group>
);
/** Audio baby monitor, ~0.2 m tall, front to +z. on = level lights 0..1. */
export const Monitor: React.FC<{ on: number; position?: V3; rotation?: V3; scale?: number }> = ({ on, position, rotation, scale = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <Part shape={{ s: 'box', w: 0.13, h: 0.18, d: 0.06 }} p={[0, 0.09, 0]} color="#f2efe8" outline={0.05} />
    <Part shape={{ s: 'cyl', rt: 0.009, rb: 0.012, h: 0.14 }} p={[0.045, 0.24, 0]} color="#4a4a55" outline={0.1} />
    {[0, 1, 2, 3].map((i) => <Part key={i} shape={{ s: 'box', w: 0.08, h: 0.006, d: 0.004 }} p={[0, 0.03 + i * 0.016, 0.031]} color="#6b6b78" outline={0} />)}
    {[0, 1, 2, 3, 4].map((i) => { const lit = on * 5 > i + 0.2; return <Part key={i} shape={{ s: 'sphere', r: 0.0085 }} p={[-0.04 + i * 0.02, 0.135, 0.031]} color={lit ? (i > 3 ? '#ff5a4a' : '#7dff9a') : '#3a3f45'} emissive={lit ? (i > 3 ? '#ff5a4a' : '#7dff9a') : '#000000'} ei={lit ? 1 : 0} outline={0} />; })}
    <pointLight position={[0, 0.14, 0.12]} color="#7dff9a" intensity={on * 0.07} distance={0.9} decay={1.5} />
  </group>
);
