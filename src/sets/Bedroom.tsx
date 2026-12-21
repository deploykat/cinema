import * as THREE from 'three';
import React, { useMemo } from 'react';
import { Part } from '../engine/toon';
import { noise1 } from '../engine/noise';

/*
 Upstairs kid's bedroom (metres). Bed centred x=0, head at z=-1.05 (back wall z=-1.35), feet at z=1.1, mattress top y=0.86,
 open space under it up to y=0.56. Tall window in the left wall x=-1.6, z -0.3..0.9, y 0.5..2.2. Right wall x=2.6, front wall z=4.
*/
export const MATTRESS_Y = 0.86;
export const WINDOW: [number, number, number] = [-1.6, 1.35, 0.3];
export interface BedroomState {
  day: number;       // 0 night .. 1 morning
  lamp: number;      // bedside lamp
  moon: number;      // moonlight fill
  curtain: number;   // 0 open .. 1 closed
  prints?: number;   // hand prints on the outside of the glass
}
const WALL = '#6f86a8', FLOOR = '#94674a', FRAME = '#a8683f', SHEET = '#efe8da';

/** Lumpy duvet between z0 and z1; `lift` raises the ridge over a sleeping body. */
export const Blanket: React.FC<{ z0?: number; z1?: number; lift?: number }> = ({ z0 = -0.35, z1 = 1.12, lift = 0.26 }) => {
  const g = useMemo(() => {
    const nx = 40, nz = 30, geo = new THREE.PlaneGeometry(1, 1, nx, nz), a = geo.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const u = a.getX(i) * 2, v = a.getY(i) + 0.5; // u -1..1 across, v 0..1 along
      const x = Math.max(-0.7, Math.min(0.7, u * 0.92)), over = Math.max(0, Math.abs(u) - 0.76) / 0.24;
      const y = MATTRESS_Y + 0.03 + lift * Math.exp(-((x / 0.27) ** 2)) * (1 - 0.35 * v) + noise1(3, u * 5 + v * 3) * 0.012 - over * 0.34;
      a.setXYZ(i, x, y, z0 + v * (z1 - z0));
    }
    geo.computeVertexNormals();
    return geo;
  }, [z0, z1, lift]);
  return <mesh geometry={g} castShadow receiveShadow><meshToonMaterial color="#e0785a" side={THREE.DoubleSide} /></mesh>;
};

const Print: React.FC<{ p: [number, number, number]; r: number; o: number }> = ({ p, r, o }) => (
  <group position={p} rotation={[0, Math.PI / 2, r]}>
    {[[0, 0, 0.066, 0.075], [-0.055, 0.09, 0.015, 0.05], [-0.02, 0.115, 0.015, 0.06], [0.018, 0.115, 0.015, 0.06], [0.053, 0.095, 0.014, 0.05], [0.085, 0.02, 0.016, 0.04]].map(([x, y, rx, ry], i) => (
      <mesh key={i} position={[x, y, 0]} scale={[rx, ry, 1]} renderOrder={3}><circleGeometry args={[1, 20]} /><meshBasicMaterial color="#5b3a2c" transparent opacity={o * 0.75} depthWrite={false} side={THREE.DoubleSide} /></mesh>
    ))}
  </group>
);

export const Bedroom: React.FC<{ s: BedroomState }> = ({ s }) => {
  const d = s.day;
  const mix = (a: string, b: string) => new THREE.Color(a).lerp(new THREE.Color(b), d);
  const sky = mix('#0d1428', '#9fd8f5');
  return (
    <group>
      <ambientLight color={mix('#5868a8', '#fff3e0')} intensity={0.1 + s.moon * 0.35 + s.lamp * 0.25 + d * 1.1} />
      <hemisphereLight args={['#cfe6ff', '#c08a60', d * 0.9]} />
      <pointLight position={[0.95, 1.25, -1.0]} color="#ffb567" intensity={s.lamp * 6} distance={6} decay={1.6} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.003} />
      {s.moon > 0 && <directionalLight position={[2, 4, 3]} color="#7f9cff" intensity={s.moon * 0.7} />}
      {d > 0 && <directionalLight position={[-5, 4.5, 1.6]} color="#ffe2b0" intensity={d * 2.6} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.001} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} />}

      <Part shape={{ s: 'box', w: 4.3, h: 0.1, d: 5.5 }} p={[0.5, -0.05, 1.35]} color={FLOOR} outline={0} />
      {Array.from({ length: 9 }, (_, i) => <Part key={i} shape={{ s: 'box', w: 0.012, h: 0.002, d: 5.4 }} p={[-1.4 + i * 0.5, 0.002, 1.35]} color="#74503a" outline={0} shadow={false} />)}
      <Part shape={{ s: 'box', w: 4.3, h: 2.8, d: 0.1 }} p={[0.5, 1.4, -1.4]} color={WALL} outline={0} />
      <Part shape={{ s: 'box', w: 4.3, h: 2.8, d: 0.1 }} p={[0.5, 1.4, 4.05]} color={WALL} outline={0} />
      <Part shape={{ s: 'box', w: 0.1, h: 2.8, d: 5.5 }} p={[2.65, 1.4, 1.35]} color={WALL} outline={0} />
      <Part shape={{ s: 'box', w: 4.3, h: 0.1, d: 5.5 }} p={[0.5, 2.85, 1.35]} color="#8d97ab" outline={0} />
      {/* left wall around the window */}
      <Part shape={{ s: 'box', w: 0.1, h: 2.8, d: 1.1 }} p={[-1.65, 1.4, -0.85]} color={WALL} outline={0} />
      <Part shape={{ s: 'box', w: 0.1, h: 2.8, d: 3.2 }} p={[-1.65, 1.4, 2.5]} color={WALL} outline={0} />
      <Part shape={{ s: 'box', w: 0.1, h: 0.5, d: 1.2 }} p={[-1.65, 0.25, 0.3]} color={WALL} outline={0} />
      <Part shape={{ s: 'box', w: 0.1, h: 0.6, d: 1.2 }} p={[-1.65, 2.5, 0.3]} color={WALL} outline={0} />
      <group position={WINDOW}>
        {[[0.85, 0, 0.07, 1.34], [-0.85, 0, 0.07, 1.34], [0, 0.63, 1.77, 0.07], [0, -0.63, 1.77, 0.07], [0.12, 0, 0.045, 1.2], [0, 0, 1.7, 0.045]].map(([y, z, h, w], i) => (
          <Part key={i} shape={{ s: 'box', w: 0.09, h, d: w }} p={[0, y, z]} color="#f1eadb" outline={0.03} />
        ))}
        <mesh rotation={[0, Math.PI / 2, 0]} position={[-0.03, 0, 0]} renderOrder={2}><planeGeometry args={[1.2, 1.7]} /><meshBasicMaterial color="#dff2ff" transparent opacity={d * 0.12} depthWrite={false} /></mesh>
        {!!s.prints && <><Print p={[-0.02, 0.36, 0.3]} r={0.15} o={s.prints} /><Print p={[-0.02, 0.33, -0.32]} r={-0.2} o={s.prints} /></>}
        {[-1, 1].map((k) => <Part key={k} shape={{ s: 'box', w: 0.05, h: 2.0, d: 0.3 + s.curtain * 0.42 }} p={[0.1, 0.02, k * (0.76 - s.curtain * 0.38)]} color="#f0c75e" outline={0.02} />)}
      </group>
      {/* outside: sky, and roofs far below = this is upstairs */}
      <mesh position={[-14, 2, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[40, 30]} /><meshBasicMaterial color={sky} fog={false} /></mesh>
      {d > 0 && <>
        {[[-8, -1.9, -1.5, '#c9665a'], [-9.5, -1.6, 2.2, '#7f8fa8'], [-7, -2.4, 1.2, '#d99a5b']].map(([x, y, z, c], i) => (
          <group key={i} position={[x as number, y as number, z as number]}>
            <Part shape={{ s: 'cone', r: 1.9, h: 1.3 }} p={[0, 1, 0]} color={c as string} />
            <Part shape={{ s: 'box', w: 2, h: 2, d: 2 }} p={[0, -0.6, 0]} color="#f3ead8" outline={0.02} />
          </group>
        ))}
        {[[-6, -1.9, -0.7], [-6.4, -2, 2.4], [-10, -0.6, 0.5]].map((q, i) => <Part key={i} shape={{ s: 'sphere', r: 1 }} p={q as [number, number, number]} color="#6fae5c" />)}
        {[[3.4, 0.6], [4.2, -1.6]].map(([y, z], i) => <Part key={i} shape={{ s: 'sphere', r: 0.6 }} p={[-12, y, z]} sc={[0.4, 0.5, 1.7]} color="#ffffff" emissive="#ffffff" ei={0.6} outline={0} />)}
      </>}
      {/* bed */}
      <Part shape={{ s: 'box', w: 1.36, h: 0.12, d: 2.2 }} p={[0, 0.62, 0.02]} color={FRAME} outline={0.015} />
      <Part shape={{ s: 'box', w: 1.28, h: 0.2, d: 2.1 }} p={[0, 0.76, 0.02]} color={SHEET} outline={0.012} />
      <Part shape={{ s: 'box', w: 1.44, h: 1.35, d: 0.09 }} p={[0, 0.68, -1.12]} color={FRAME} outline={0.015} />
      <Part shape={{ s: 'box', w: 1.44, h: 0.95, d: 0.09 }} p={[0, 0.48, 1.16]} color={FRAME} outline={0.015} />
      <Part shape={{ s: 'capsule', r: 0.13, len: 0.6 }} p={[0, 0.93, -0.86]} r={[0, 0, Math.PI / 2]} sc={[0.75, 1, 1.35]} color="#ffffff" outline={0.02} />
      {/* bedside table + lamp */}
      <Part shape={{ s: 'box', w: 0.42, h: 0.6, d: 0.42 }} p={[1.0, 0.3, -1.08]} color="#7a4b32" outline={0.02} />
      <Part shape={{ s: 'cyl', rt: 0.03, rb: 0.07, h: 0.2 }} p={[1.0, 0.7, -1.1]} color="#e9e0c8" />
      <Part shape={{ s: 'cyl', rt: 0.09, rb: 0.17, h: 0.2 }} p={[1.0, 0.89, -1.1]} color="#f7e2b5" emissive="#ffb36b" ei={s.lamp * 0.9} />
      {/* toys + poster */}
      <Part shape={{ s: 'box', w: 0.6, h: 0.75, d: 0.02 }} p={[1.75, 1.7, -1.34]} color="#f2d16b" outline={0.02} />
      <Part shape={{ s: 'sphere', r: 0.17 }} p={[1.75, 1.72, -1.32]} sc={[1, 1.1, 0.1]} color="#5fae62" outline={0} />
      <Part shape={{ s: 'sphere', r: 0.15 }} p={[-1.2, 0.15, 1.6]} color="#d9534f" />
    </group>
  );
};
