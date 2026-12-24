import React from 'react';
import { Limb, Part } from '../engine/toon';
import { Room, WindowFrame } from './Room';

const WALL = '#4f6b63', PANEL = '#5a3d33', TRIM = '#8a6248', RED = '#8c2f38', WOOD = '#4a3029';
/** Old house, three pieces, each around its own origin. All light levels 0..1. */

/** Upstairs corridor: x -1.1..1.1, z -4 (the child's door) .. 3. door = opening angle, slit = light behind the door. */
export const Corridor: React.FC<{ light: number; door?: number; slit?: number }> = ({ light, door = 0, slit = 0 }) => (
  <group>
    <ambientLight color="#6f86a8" intensity={0.1 + light * 0.28} />
    <pointLight position={[0.75, 1.95, -2.1]} color="#ffb067" intensity={light * 4.2} distance={5} decay={1.5} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.003} />
    <pointLight position={[-0.75, 1.95, 1.2]} color="#ffb067" intensity={light * 2.4} distance={4.5} decay={1.5} />
    <Part shape={{ s: 'box', w: 2.2, h: 0.1, d: 7 }} p={[0, -0.05, -0.5]} color={WOOD} outline={0} />
    <Part shape={{ s: 'box', w: 1.0, h: 0.012, d: 6.8 }} p={[0, 0.006, -0.5]} color={RED} outline={0} />
    <Part shape={{ s: 'box', w: 2.4, h: 0.1, d: 7 }} p={[0, 2.65, -0.5]} color="#2f3a3d" outline={0} />
    {[-1, 1].map((s) => (
      <group key={s}>
        <Part shape={{ s: 'box', w: 0.1, h: 2.7, d: 7 }} p={[s * 1.15, 1.3, -0.5]} color={WALL} outline={0} />
        <Part shape={{ s: 'box', w: 0.04, h: 0.95, d: 7 }} p={[s * 1.09, 0.47, -0.5]} color={PANEL} outline={0} />
        <Part shape={{ s: 'box', w: 0.07, h: 0.06, d: 7 }} p={[s * 1.07, 0.97, -0.5]} color={TRIM} outline={0} />
        {[-3.1, -1.3, 0.5].map((z) => <group key={z} position={[s * 1.08, 1.6, z]}>
          <Part shape={{ s: 'box', w: 0.05, h: 0.62, d: 0.46 }} color="#b08a4a" /><Part shape={{ s: 'box', w: 0.03, h: 0.5, d: 0.34 }} p={[-s * 0.02, 0, 0]} color="#2c2a2a" outline={0} />
          <Part shape={{ s: 'sphere', r: 0.085 }} p={[-s * 0.03, 0.05, 0]} sc={[0.2, 1.15, 1]} color="#b9a993" outline={0} /><Part shape={{ s: 'sphere', r: 0.13 }} p={[-s * 0.03, -0.17, 0]} sc={[0.15, 0.7, 1]} color="#6b5a58" outline={0} />
        </group>)}
        <Part shape={{ s: 'cone', r: 0.09, h: 0.15 }} p={[s * 0.98, 1.95, s > 0 ? -2.1 : 1.2]} color="#f3d9a5" emissive="#ffb067" ei={Math.round(light * 10) / 10} />
      </group>
    ))}
    {[-0.79, 0.79].map((x) => <Part key={x} shape={{ s: 'box', w: 0.64, h: 2.7, d: 0.1 }} p={[x, 1.3, -4.05]} color={WALL} outline={0} />)}
    <Part shape={{ s: 'box', w: 0.95, h: 0.62, d: 0.1 }} p={[0, 2.35, -4.05]} color={WALL} outline={0} />
    {[-0.5, 0.5].map((x) => <Part key={x} shape={{ s: 'box', w: 0.09, h: 2.08, d: 0.16 }} p={[x, 1.03, -4]} color={TRIM} outline={0.03} />)}
    <Part shape={{ s: 'box', w: 1.09, h: 0.1, d: 0.16 }} p={[0, 2.08, -4]} color={TRIM} outline={0.03} />
    <group position={[-0.46, 0, -4.02]} rotation={[0, door, 0]}>
      <Part shape={{ s: 'box', w: 0.92, h: 2.03, d: 0.06 }} p={[0.46, 1.02, 0]} color="#7a4a34" outline={0.015} />
      {[0.55, 1.45].map((y) => <Part key={y} shape={{ s: 'box', w: 0.62, h: 0.7, d: 0.02 }} p={[0.46, y, 0.035]} color="#8d5a40" outline={0.01} />)}
      <Part shape={{ s: 'sphere', r: 0.04 }} p={[0.82, 1.0, 0.08]} color="#e0b95a" />
    </group>
    <Part shape={{ s: 'box', w: 1.4, h: 2.4, d: 0.02 }} p={[0, 1.1, -4.9]} color="#1a2140" emissive="#5a78d8" ei={Math.round(slit * 10) / 10} outline={0} />
    {slit > 0 && <pointLight position={[0, 0.6, -4.3]} color="#7f9cff" intensity={slit * 2} distance={2.6} decay={1.5} />}
  </group>
);

/** The child's room, 3 x 3.4 m: small bed at the back under a barred window, door side at +z. */
export const ChildRoom: React.FC<{ moon: number }> = ({ moon }) => (
  <group>
    <ambientLight color="#6f7fc8" intensity={0.14 + moon * 0.3} />
    <pointLight position={[0.5, 2.0, 0.7]} color="#a9bcff" intensity={moon * 3.6} distance={5} decay={1.5} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.003} />
    <Room w={3} d={3.4} h={2.5} wall="#6c5f80" floor="#4b3a3a" ceil="#352f45" back={{ x: 0, y: 1.65, w: 0.9, h: 0.9 }} boards="#392a2b" />
    <WindowFrame hole={{ x: 0, y: 1.65, w: 0.9, h: 0.9 }} z={-1.68} bars={false} color="#b8b2c4" />
    {[-0.3, -0.1, 0.1, 0.3].map((x) => <Part key={x} shape={{ s: 'cyl', rt: 0.018, rb: 0.018, h: 0.9 }} p={[x, 1.65, -1.66]} color="#2a2833" outline={0} />)}
    <mesh position={[0.35, 2.2, -5]}><circleGeometry args={[0.36, 32]} /><meshBasicMaterial color="#f3f0d8" fog={false} /></mesh>
    <Part shape={{ s: 'box', w: 1.5, h: 0.22, d: 0.8 }} p={[0, 0.14, -1.15]} color="#7a5a4a" />
    <Part shape={{ s: 'box', w: 1.44, h: 0.12, d: 0.76 }} p={[0, 0.29, -1.15]} color="#b9aac6" outline={0.02} />
    <Part shape={{ s: 'capsule', r: 0.09, len: 0.3 }} p={[-0.52, 0.4, -1.2]} r={[1.57, 0, 0]} color="#e6e0ee" />
    {/* counting the nights */}
    {Array.from({ length: 45 }, (_, i) => { const g = Math.floor(i / 5), k = i % 5, x = -1.25 + (g % 3) * 0.24 + (g > 5 ? 1.9 : 0), y = 1.85 - (Math.floor(g / 3) % 2) * 0.28; return k < 4
      ? <Limb key={i} a={[x + k * 0.035, y, -1.64]} b={[x + k * 0.035 + 0.006, y + 0.15, -1.64]} r={0.0055} color="#d9d2e2" outline={0} />
      : <Limb key={i} a={[x - 0.025, y + 0.02, -1.63]} b={[x + 0.13, y + 0.13, -1.63]} r={0.0055} color="#d9d2e2" outline={0} />; })}
    <group position={[0.95, 0.12, -0.75]} rotation={[0, -0.5, 0.25]}>
      <Part shape={{ s: 'sphere', r: 0.12 }} color="#9a6f4c" /><Part shape={{ s: 'sphere', r: 0.095 }} p={[0, 0.18, 0]} color="#9a6f4c" />
      {[-1, 1].map((s) => <Part key={s} shape={{ s: 'sphere', r: 0.035 }} p={[s * 0.07, 0.26, 0]} color="#7f5a3d" />)}
      <Part shape={{ s: 'sphere', r: 0.014 }} p={[-0.035, 0.2, 0.088]} color="#141018" outline={0} />
    </group>
  </group>
);

/** Ground floor: stairs climb from z -1.2 to -4.4 toward a dark landing; front door in the +z wall (z 3). */
export const STEPS = 10, RISE = 0.27, RUN = 0.32;
/** Standing point on step i (0 = floor in front of the stairs). */
export const onStep = (i: number): [number, number, number] => [0, RISE * i, i <= 0 ? -0.9 : -1.2 - RUN * (i - 0.5)];
export const Foyer: React.FC<{ light: number; day?: number; lamp?: boolean }> = ({ light, day = 0, lamp = true }) => (
  <group>
    <ambientLight color={day ? '#cfd8e8' : '#6f86a8'} intensity={0.08 + light * 0.26 + day * 0.7} />
    <pointLight position={[-0.95, 1.5, 1.2]} color="#ffb067" intensity={light * 5} distance={6} decay={1.4} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.003} />
    <pointLight position={[0.6, 2.3, -1.4]} color="#8fa6ff" intensity={light * 2.6 + day * 3} distance={5} decay={1.4} />
    <Part shape={{ s: 'box', w: 3.4, h: 0.1, d: 4.4 }} p={[0, -0.05, 0.9]} color={WOOD} outline={0} />
    <Part shape={{ s: 'box', w: 1.5, h: 0.012, d: 2.6 }} p={[0, 0.006, 1.2]} color={RED} outline={0} />
    {[-1, 1].map((s) => (
      <group key={s}>
        <Part shape={{ s: 'box', w: 0.1, h: 5.4, d: 9.2 }} p={[s * 1.75, 2.7, -1.6]} color={WALL} outline={0} />
        <Part shape={{ s: 'box', w: 0.04, h: 0.95, d: 4.2 }} p={[s * 1.69, 0.47, 0.9]} color={PANEL} outline={0} />
        <Part shape={{ s: 'box', w: 0.75, h: 5.4, d: 0.1 }} p={[s * 1.33, 2.7, -1.25]} color={WALL} outline={0} />
        <group position={[s * 0.88, 0, 0]}>
          <Part shape={{ s: 'box', w: 0.12, h: 1.15, d: 0.12 }} p={[0, 0.57, -1.1]} color={TRIM} /><Part shape={{ s: 'sphere', r: 0.09 }} p={[0, 1.22, -1.1]} color={TRIM} />
          <Limb a={[0, 1.0, -1.15]} b={[0, 1.0 + RISE * STEPS, -1.2 - RUN * STEPS]} r={0.035} color={TRIM} />
          {Array.from({ length: STEPS }, (_, i) => <Part key={i} shape={{ s: 'box', w: 0.035, h: 0.9, d: 0.035 }} p={[0, RISE * (i + 1) + 0.42, onStep(i + 1)[2]]} color={PANEL} outline={0.04} />)}
        </group>
      </group>
    ))}
    {Array.from({ length: STEPS }, (_, i) => { const [, y, z] = onStep(i + 1); return (
      <group key={i} position={[0, y, z]}>
        <Part shape={{ s: 'box', w: 1.9, h: 0.05, d: 0.36 }} p={[0, -0.025, 0.01]} color="#6f4635" outline={0.012} />
        <Part shape={{ s: 'box', w: 1.9, h: RISE, d: 0.03 }} p={[0, -RISE / 2, 0.15]} color={WOOD} outline={0} />
        <Part shape={{ s: 'box', w: 0.9, h: 0.012, d: 0.36 }} p={[0, 0.006, 0.01]} color={RED} outline={0} />
      </group>); })}
    <Part shape={{ s: 'box', w: 2.6, h: 0.1, d: 1.8 }} p={[0, RISE * STEPS - 0.05, -5.3]} color={WOOD} outline={0} />
    <Part shape={{ s: 'box', w: 3.4, h: 5.4, d: 0.1 }} p={[0, 2.7, -6.1]} color="#26332f" outline={0} />
    <Part shape={{ s: 'box', w: 3.4, h: 0.1, d: 9.2 }} p={[0, 5.3, -1.6]} color="#2f3a3d" outline={0} />
    {/* front door */}
    <Part shape={{ s: 'box', w: 3.4, h: 5.4, d: 0.1 }} p={[0, 2.7, 3.05]} color={WALL} outline={0} />
    <Part shape={{ s: 'box', w: 1.25, h: 2.3, d: 0.08 }} p={[0, 1.15, 2.98]} color={TRIM} outline={0.02} />
    <Part shape={{ s: 'box', w: 1.05, h: 2.15, d: 0.08 }} p={[0, 1.08, 2.95]} color="#6d3a2c" outline={0.015} />
    {[-0.26, 0.26].map((x) => [0.55, 1.5].map((y) => <Part key={`${x}${y}`} shape={{ s: 'box', w: 0.36, h: 0.75, d: 0.02 }} p={[x, y, 2.9]} color="#7f4837" outline={0.01} />))}
    <Part shape={{ s: 'sphere', r: 0.045 }} p={[-0.43, 1.02, 2.86]} color="#e0b95a" />
    {lamp && <group position={[-1.25, 0, 1.2]}>
      <Part shape={{ s: 'cyl', rt: 0.28, rb: 0.28, h: 0.04 }} p={[0, 0.6, 0]} color={TRIM} /><Part shape={{ s: 'cyl', rt: 0.03, rb: 0.05, h: 0.6 }} p={[0, 0.3, 0]} color={PANEL} />
      <Part shape={{ s: 'cyl', rt: 0.02, rb: 0.06, h: 0.3 }} p={[0, 0.77, 0]} color="#b08a4a" /><Part shape={{ s: 'cyl', rt: 0.12, rb: 0.2, h: 0.24 }} p={[0, 1.02, 0]} color="#f3d9a5" emissive="#ffb067" ei={Math.round(light * 10) / 10} />
    </group>}
  </group>
);
