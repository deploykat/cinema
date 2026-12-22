import React from 'react';
import { Part, V3 } from '../engine/toon';
import { Room, WindowFrame, Hole } from './Room';

const WIN: Hole = { x: -0.85, y: 1.6, w: 0.9, h: 1.1 };
/** Mattress top inside the crib; crib centre is at CRIB (floor). */
export const CRIB: V3 = [0.2, 0, -1.2], CRIB_TOP = 0.5, RAIL_Y = 0.98;
export const Crib: React.FC = () => (
  <group position={CRIB}>
    <Part shape={{ s: 'box', w: 1.2, h: 0.12, d: 0.66 }} p={[0, 0.44, 0]} color="#fff6ea" outline={0.015} />
    {[-1, 1].map((k) => (
      <group key={k}>
        <Part shape={{ s: 'box', w: 1.3, h: 0.05, d: 0.05 }} p={[0, RAIL_Y, k * 0.36]} color="#f4efe4" outline={0.03} />
        <Part shape={{ s: 'box', w: 1.3, h: 0.06, d: 0.05 }} p={[0, 0.36, k * 0.36]} color="#f4efe4" outline={0.03} />
        {Array.from({ length: 10 }, (_, i) => <Part key={i} shape={{ s: 'cyl', rt: 0.014, rb: 0.014, h: 0.6 }} p={[-0.55 + i * 0.122, 0.67, k * 0.36]} color="#f4efe4" outline={0.12} />)}
        <Part shape={{ s: 'box', w: 0.05, h: 1.1, d: 0.76 }} p={[k * 0.65, 0.55, 0]} color="#f4efe4" outline={0.02} />
      </group>
    ))}
  </group>
);
/** Nursery 3.4 x 4.4 m: crib by the back wall, mobile above it, moonlit window. moon/lamp 0..1; spin = mobile angle; mobile=false for shots from above the crib (it swings through the lens). */
export const Nursery: React.FC<{ moon: number; lamp: number; spin?: number; mobile?: boolean }> = ({ moon, lamp, spin = 0, mobile = true }) => (
  <group>
    <ambientLight color="#6070b0" intensity={0.08 + moon * 0.3 + lamp * 0.3} />
    <pointLight position={[-0.75, 1.9, -1.3]} color="#8fa6ff" intensity={moon * 2.6} distance={4.5} decay={1.4} />
    <pointLight position={[1.35, 1.0, -1.7]} color="#ffb56b" intensity={lamp * 3} distance={4.5} decay={1.5} />
    <Room w={3.4} d={4.4} h={2.6} wall="#8f86b5" floor="#a77f63" ceil="#5a5474" back={WIN} boards="#8a664e" />
    <WindowFrame hole={WIN} z={-2.2} />
    <mesh position={[-1, 2, -5]}><planeGeometry args={[14, 10]} /><meshBasicMaterial color="#1a2450" fog={false} /></mesh>
    <mesh position={[-1.35, 2.3, -4.9]}><circleGeometry args={[0.3, 32]} /><meshBasicMaterial color="#f3f0d8" fog={false} /></mesh>
    <Crib />
    <Part shape={{ s: 'cyl', rt: 0.9, rb: 0.9, h: 0.015 }} p={[0.1, 0.008, 0.3]} color="#d98ca0" outline={0} />
    {/* mobile */}
    <group visible={mobile} position={[CRIB[0], 1.95, CRIB[2]]}>
      <Part shape={{ s: 'cyl', rt: 0.006, rb: 0.006, h: 0.65 }} p={[0, 0.32, 0]} color="#444" outline={0} />
      <group rotation={[0, spin, 0]}>
        {[0, 1, 2, 3].map((i) => { const a = i * 1.5708, x = Math.cos(a) * 0.3, z = Math.sin(a) * 0.3; return (
          <group key={i}>
            <Part shape={{ s: 'cyl', rt: 0.008, rb: 0.008, h: 0.3 }} p={[x / 2, 0, z / 2]} r={[0, -a, Math.PI / 2]} color="#caa56a" outline={0} />
            <Part shape={{ s: 'cyl', rt: 0.003, rb: 0.003, h: 0.24 }} p={[x, -0.12, z]} color="#ddd" outline={0} />
            <Part shape={{ s: 'sphere', r: 0.06 }} p={[x, -0.27, z]} sc={i % 2 ? [1, 1, 0.4] : 1} color={['#f2d16b', '#8fc7e8', '#f49b9b', '#a8d88a'][i]} />
          </group>); })}
      </group>
    </group>
    {/* shelf + lamp + teddy */}
    <Part shape={{ s: 'box', w: 0.5, h: 0.75, d: 0.45 }} p={[1.4, 0.37, -1.9]} color="#e9dfc9" outline={0.02} />
    <Part shape={{ s: 'sphere', r: 0.13 }} p={[1.4, 0.88, -1.9]} color="#fff0cc" emissive="#ffc37a" ei={Math.round(lamp * 10) / 10} />
    <group position={[-1.25, 0, -1.6]}>
      <Part shape={{ s: 'sphere', r: 0.17 }} p={[0, 0.16, 0]} color="#b07a4a" /><Part shape={{ s: 'sphere', r: 0.13 }} p={[0, 0.4, 0.02]} color="#b07a4a" />
      {[-1, 1].map((s) => <group key={s}><Part shape={{ s: 'sphere', r: 0.05 }} p={[s * 0.1, 0.5, 0]} color="#b07a4a" /><Part shape={{ s: 'sphere', r: 0.014 }} p={[s * 0.05, 0.42, 0.14]} color="#140f12" outline={0} /></group>)}
    </group>
  </group>
);
