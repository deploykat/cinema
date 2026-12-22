import * as THREE from 'three';
import React, { useMemo } from 'react';
import { Part, V3 } from '../engine/toon';
import { rand } from '../engine/noise';
import { Hole, Room, WindowFrame } from './Room';

/*
 Farmhouse room (4 x 5 m) with a window in the -z wall looking at a snow field. Snow surface y = 0.1 outside, z < -2.6.
*/
export const PANE: Hole = { x: 0, y: 1.5, w: 1.5, h: 1.4 };
export const PANE_Z = -2.5, SNOW_Y = 0.1;
let dot: THREE.CanvasTexture | undefined;
const flake = () => {
  if (!dot) {
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const x = c.getContext('2d')!, g = x.createRadialGradient(16, 16, 2, 16, 16, 15);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.6, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 32); dot = new THREE.CanvasTexture(c);
  }
  return dot;
};
export const Snowfall: React.FC<{ f: number; n?: number; speed?: number; color?: string }> = ({ f, n = 500, speed = 1, color = '#e8f0ff' }) => {
  const g = useMemo(() => new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(1600 * 3), 3)), []);
  const a = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < n; i++) {
    const v = 0.022 * (0.7 + rand(2, i) * 0.6) * speed, y = 5.5 - ((rand(1, i) * 5.4 + f * v) % 5.4);
    a.setXYZ(i, (rand(3, i) - 0.5) * 11 + Math.sin(f * 0.03 + i) * 0.15, y, -2.75 - rand(4, i) * 10);
  }
  a.needsUpdate = true; g.setDrawRange(0, n);
  return <points geometry={g} frustumCulled={false} renderOrder={1}><pointsMaterial map={flake()} color={color} size={0.055} transparent depthWrite={false} fog={false} /></points>;
};
/** Bare footprint, toes to -z. s = length in metres. */
export const Foot: React.FC<{ p: V3; r?: number; s?: number; left?: boolean; color?: string }> = ({ p, r = 0, s = 0.2, left, color = '#2c3a66' }) => (
  <group position={p} rotation={[-Math.PI / 2, 0, r]} scale={[left ? -s : s, s, s]}>
    {[[0, -0.28, 0.17, 0.2], [0.03, 0.05, 0.13, 0.26], [0, 0.2, 0.22, 0.17], [-0.17, 0.46, 0.075, 0.09], [-0.05, 0.49, 0.055, 0.07], [0.05, 0.47, 0.05, 0.065], [0.14, 0.43, 0.045, 0.06], [0.21, 0.36, 0.04, 0.05]].map(([x, y, rx, ry], i) => (
      <mesh key={i} position={[x, y, i * 0.001]} scale={[rx, ry, 1]}><circleGeometry args={[1, 20]} /><meshBasicMaterial color={color} /></mesh>
    ))}
  </group>
);
export const SnowField: React.FC<{ day?: number }> = ({ day = 0 }) => {
  const c = (n: string, d: string) => new THREE.Color(n).lerp(new THREE.Color(d), day);
  return (
    <group>
      <mesh position={[0, SNOW_Y, -20]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 34.9]} /><meshBasicMaterial color={c('#6d80b8', '#eef4ff')} fog={false} /></mesh>
      <mesh position={[0, 8, -37]}><planeGeometry args={[80, 40]} /><meshBasicMaterial color={c('#121a36', '#b8d3ea')} fog={false} /></mesh>
      {Array.from({ length: 26 }, (_, i) => {
        const x = (i - 13) * 1.35 + rand(6, i) * 0.8, z = -15 - rand(7, i) * 8, s = 1.3 + rand(8, i) * 1.1;
        return <group key={i} position={[x, SNOW_Y, z]} scale={s}>{[0, 1, 2].map((k) => <mesh key={k} position={[0, 0.7 + k * 0.6, 0]}><coneGeometry args={[0.75 - k * 0.18, 1, 12]} /><meshBasicMaterial color={c(k % 2 ? '#1b2546' : '#18203e', k % 2 ? '#6f8c8a' : '#5f7d7c')} fog={false} /></mesh>)}</group>;
      })}
    </group>
  );
};
export interface CabinState { lamp: number; day?: number; snow?: number; speed?: number }
export const SnowCabin: React.FC<{ s: CabinState; f: number; children?: React.ReactNode }> = ({ s, f, children }) => {
  const d = s.day ?? 0;
  return (
    <group>
      <ambientLight color={d ? '#dfe9ff' : '#5f70b0'} intensity={0.22 + d * 1.1 + s.lamp * 0.2} />
      <pointLight position={[1.2, 1.9, 0.6]} color="#ffb060" intensity={s.lamp * 5} distance={6} decay={1.6} castShadow shadow-bias={-0.003} />
      <pointLight position={[0, 1.9, -3.6]} color="#9fb4ff" intensity={1.6 + d * 4} distance={5} decay={1.3} />
      <Room w={4} d={5} h={2.7} wall="#80563c" floor="#6a4630" ceil="#4a3224" back={PANE} boards="#4f3322" />
      {[0.55, 1.1, 1.65, 2.2].map((y) => [-1, 1].map((k) => <Part key={`${y}${k}`} shape={{ s: 'box', w: 0.012, h: 0.015, d: 5 }} p={[k * 1.995, y, 0]} color="#5c3b28" outline={0} />))}
      <WindowFrame hole={PANE} z={PANE_Z} />
      <Part shape={{ s: 'box', w: 1.8, h: 0.05, d: 0.24 }} p={[0, 0.77, PANE_Z + 0.1]} color="#e9dfc9" outline={0.02} />
      <Part shape={{ s: 'box', w: 1.6, h: 0.07, d: 0.16 }} p={[0, 0.8, PANE_Z - 0.12]} color="#dfe8ff" outline={0} />
      {/* lamp on a side table */}
      <Part shape={{ s: 'box', w: 0.5, h: 0.65, d: 0.5 }} p={[1.6, 0.32, -0.2]} color="#5b3a28" outline={0.02} />
      <Part shape={{ s: 'cyl', rt: 0.1, rb: 0.18, h: 0.22 }} p={[1.6, 1.0, -0.2]} color="#f7e2b5" emissive="#ffb36b" ei={Math.round(s.lamp * 10) / 10} />
      <Part shape={{ s: 'cyl', rt: 0.03, rb: 0.07, h: 0.25 }} p={[1.6, 0.78, -0.2]} color="#c99a5b" />
      <SnowField day={d} />
      <Snowfall f={f} n={s.snow ?? 500} speed={s.speed} color={d ? '#ffffff' : '#dfe8ff'} />
      {children}
    </group>
  );
};
