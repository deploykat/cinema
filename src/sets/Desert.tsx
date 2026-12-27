import React, { useMemo } from 'react';
import * as THREE from 'three';
import { rand } from '../engine/noise';
import { B, Bg, Board } from '../engine/kit';
import { Part, V3 } from '../engine/toon';

/** Desert planet by day: open sand, dunes, two moons. */
export const Desert: React.FC<{ f?: number; sky?: string }> = ({ f = 0, sky = '#e9a764' }) => (
  <group><Bg c={sky} amb={1.5} ac="#ffd9b0" /><directionalLight position={[4, 7, 6]} intensity={2.3} color="#fff0d0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={9} shadow-camera-bottom={-4} shadow-bias={-0.002} />
    <B s={[90, 0.1, 70]} p={[0, -0.05, -20]} c="#d99a55" />
    {Array.from({ length: 16 }, (_, i) => <Part key={i} shape={{ s: 'sphere', r: 5, seg: 40 }} p={[-26 + (i % 8) * 7.4 + rand(1, i) * 3, -2.6, i < 8 ? -30 : -21 - rand(2, i) * 3]} sc={[1.7, i < 8 ? 1.15 + rand(3, i) * 0.5 : 0.75 + rand(3, i) * 0.2, 1]} color={i < 8 ? '#c98544' : '#d28f4c'} outline={0} shadow={false} />)}
    {Array.from({ length: 30 }, (_, i) => <B key={i} s={[1 + rand(4, i) * 2.2, 0.006, 0.05]} p={[(rand(5, i) - 0.5) * 14, 0.004, 3 - rand(6, i) * 18]} r={[0, (rand(7, i) - 0.5) * 0.3, 0]} c="#c4823f" />)}
    <Part shape={{ s: 'sphere', r: 1.7 }} p={[-6.5, 15, -34]} color="#fbe3bd" emissive="#fbe3bd" ei={0.7} outline={0} shadow={false} /><Part shape={{ s: 'sphere', r: 0.8 }} p={[-2.6, 18.5, -34]} color="#f6cf9c" emissive="#f6cf9c" ei={0.7} outline={0} shadow={false} />
    {Array.from({ length: 24 }, (_, i) => <B key={i} s={[0.12, 0.01, 0.01]} p={[((rand(8, i) * 8 + f * (0.03 + rand(9, i) * 0.03)) % 8) - 4, rand(10, i) * 3, 1.5 - rand(11, i) * 6]} c="#ffe2b0" />)}
  </group>
);
/** Drifting smoke. Puffs leave `p` every few frames, rise and grow. */
export const Smoke: React.FC<{ f: number; p: V3; n?: number; size?: number; rise?: number; c?: string; o?: number; drift?: number }> = ({ f, p, n = 9, size = 0.12, rise = 0.9, c = '#f3f0e6', o = 0.5, drift = 0.25 }) => (
  <group>{Array.from({ length: n }, (_, i) => { const life = 54, a = (((f + (i * life) / n) % life) + life) % life / life, k = Math.floor((f + (i * life) / n) / life) * 13 + i; return (
    <mesh key={i} position={[p[0] + (Math.sin(a * 5 + k) * 0.4 + a) * drift, p[1] + a * rise, p[2] + (rand(3, k) - 0.5) * 0.15]} scale={size * (0.3 + a * 1.5)} renderOrder={4}><sphereGeometry args={[1, 18, 14]} /><meshBasicMaterial color={c} transparent opacity={o * Math.min(1, a * 6) * (1 - a)} depthWrite={false} /></mesh>); })}</group>
);
/** Hand-rolled, from the mouth end a to the glowing tip. */
export const Joint: React.FC<{ p: V3; r?: V3; hot?: number }> = ({ p, r, hot = 0.5 }) => <group position={p} rotation={r}><Part shape={{ s: 'cyl', rt: 0.034, rb: 0.016, h: 0.3 }} p={[0, 0, 0.15]} r={[Math.PI / 2, 0, 0]} color="#fbf6e6" outline={0.18} /><Part shape={{ s: 'sphere', r: 0.036 }} p={[0, 0, 0.305]} color="#ff7a2a" emissive="#ff5a10" ei={0.5 + hot} outline={0} /></group>;

/** Same call as Smoke, but little coloured stars. */
export const Sparkle: typeof Smoke = ({ f, p, n = 9, size = 0.12, rise = 0.9, drift = 0.25 }) => <group>{Array.from({ length: n }, (_, i) => { const a = ((f + (i * 54) / n) % 54) / 54, s = size * 0.55 * Math.sin(a * Math.PI), c = ['#ff7fd0', '#ffe14a', '#7fe0ff', '#b48cff'][i % 4]; return <group key={i} position={[p[0] + (rand(5, i) - 0.5) * drift * 5 * (0.4 + a), p[1] + a * rise, p[2]]} rotation={[0, 0, f * 0.06 + i]} scale={Math.max(0.001, s)}>{[0, 1].map((k) => <Part key={k} shape={{ s: 'box', w: 2, h: 0.28, d: 0.2 }} r={[0, 0, (k * Math.PI) / 2]} color={c} emissive={c} ei={0.6} outline={0} shadow={false} />)}</group>; })}</group>;
/** Square of brownie with icing. bite 1 = corner gone, crumbs. */
export const Brownie: React.FC<{ p: V3; r?: V3; bite?: number }> = ({ p, r, bite = 0 }) => <group position={p} rotation={r} scale={0.75}><B s={[bite ? 0.15 : 0.24, 0.1, 0.2]} p={[bite ? 0.045 : 0, 0, 0]} c="#5a3018" o={0.05} /><B s={[bite ? 0.155 : 0.245, 0.03, 0.205]} p={[bite ? 0.045 : 0, 0.06, 0]} c="#2e160c" />{[0, 1, 2, 3, 4, 5].map((i) => <Part key={i} shape={{ s: 'sphere', r: 0.013 }} p={[(bite ? 0.045 : 0) + (rand(1, i) - 0.5) * (bite ? 0.12 : 0.2), 0.08, (rand(2, i) - 0.5) * 0.17]} color={['#ff7fd0', '#ffe14a', '#7fe0ff'][i % 3]} outline={0} />)}{bite > 0 && [0, 1, 2].map((i) => <Part key={i} shape={{ s: 'sphere', r: 0.014 }} p={[-0.07 - i * 0.03, -0.05 - i * 0.045, 0.06]} color="#5a3018" outline={0.1} />)}</group>;

const UP = new THREE.Vector3(0, 0, 1);
/** Sand worm along `path`; the head sits at the last point and looks along the path. donut 0..1 = how he sees it. high 0..1 = red sleepy eyes. */
export const Worm: React.FC<{ path: V3[]; f: number; r?: number; donut?: number; high?: number; open?: number; aim?: V3; eye?: string; children?: React.ReactNode }> = ({ path, f, r = 1.3, donut = 0, high = 0, open = 1, aim, eye = '#ffb3a8', children }) => {
  const key = JSON.stringify(path);
  const c = useMemo(() => new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p))), [key]);
  const n = 26, head = c.getPoint(1), dir = aim ? new THREE.Vector3(...aim).sub(head).normalize() : c.getTangent(1);
  const m = new THREE.Matrix4().lookAt(dir, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)), q = new THREE.Quaternion().setFromRotationMatrix(m);
  const w = 1 + Math.sin(f * 0.15) * 0.015;
  return <group>
    {Array.from({ length: n }, (_, i) => { const t = i / n, p = c.getPoint(t), qq = new THREE.Quaternion().setFromUnitVectors(UP, c.getTangent(t)); return <group key={i} position={p.toArray()} quaternion={qq}><Part shape={{ s: 'sphere', r: r * (i % 2 ? 1.0 : 0.93) }} sc={[1, 1, 0.42]} color={i % 2 ? '#a9805a' : '#8c6646'} outline={0.018} /></group>; })}
    <group position={head.clone().addScaledVector(dir, r * 0.45).toArray()} quaternion={q} scale={[w, w, 1]}>
      <group visible={donut < 0.5}>
        <Part shape={{ s: 'torus', r: r * 0.8, tube: r * 0.3, arc: 6.3 }} color="#b98d63" outline={0.02} />
        <Part shape={{ s: 'cyl', rt: r * 0.78, rb: r * 0.78, h: 0.05, seg: 40 }} r={[Math.PI / 2, 0, 0]} p={[0, 0, -r * 0.12]} color="#5a1d22" outline={0} /><Part shape={{ s: 'cyl', rt: r * 0.34, rb: r * 0.34, h: 0.05 }} r={[Math.PI / 2, 0, 0]} p={[0, 0, -r * 0.08]} color="#1c080c" outline={0} />
        {[0.7, 0.52].map((k, j) => Array.from({ length: j ? 16 : 24 }, (_, i, N = j ? 16 : 24) => { const a = (i / N) * 6.283 + j * 0.2; return <Part key={`${j}${i}`} shape={{ s: 'cone', r: r * 0.055, h: r * 0.3 }} p={[Math.cos(a) * r * k * open, Math.sin(a) * r * k * open, r * 0.08]} r={[0, 0, a + Math.PI / 2]} color="#fff3d6" outline={0.06} />; }))}
      </group>
      <group visible={donut >= 0.5}>
        <Part shape={{ s: 'torus', r: r * 0.72, tube: r * 0.4, arc: 6.3 }} color="#d99a4e" outline={0.02} /><Part shape={{ s: 'torus', r: r * 0.72, tube: r * 0.37, arc: 6.3 }} p={[0, 0, r * 0.08]} color="#ff7fb8" outline={0} />
        {Array.from({ length: 46 }, (_, i) => { const a = rand(1, i) * 6.283, k = 0.5 + rand(2, i) * 0.44, d = (k - 0.72) / 0.37, z = r * (0.08 + 0.37 * Math.sqrt(1 - d * d)); return <Part key={i} shape={{ s: 'capsule', r: r * 0.018, len: r * 0.08 }} p={[Math.cos(a) * r * k, Math.sin(a) * r * k, z]} r={[0, 0, rand(3, i) * 3]} color={['#ffe14a', '#5ad1ff', '#ffffff', '#8df06a', '#ff4a4a'][i % 5]} outline={0} />; })}
      </group>
      {high > 0 && [-1, 1].map((s) => <group key={s} position={[s * r * 0.5, r * 1.12, r * 0.12]} scale={high}><Part shape={{ s: 'sphere', r: r * 0.36 }} color={eye} outline={0.04} /><Part shape={{ s: 'sphere', r: r * 0.14 }} p={[-s * r * 0.04, -r * 0.08, r * 0.27]} color="#1a1420" outline={0} /><Part shape={{ s: 'sphere', r: r * 0.04 }} p={[-s * r * 0.04 + r * 0.05, -r * 0.03, r * 0.39]} color="#fff" emissive="#fff" ei={1} outline={0} /><Part shape={{ s: 'cap', r: r * 0.39, theta: 1.4 }} r={[0.22, 0, 0]} color="#8c6646" outline={0.03} /></group>)}
      {children}
    </group>
  </group>;
};
/** Convenience store, front at z 0 facing +z, 4 m wide. */
export const Store: React.FC<{ position?: V3; scale?: number; glow?: number }> = ({ position, scale = 1, glow = 1 }) => (
  <group position={position} scale={scale}>
    <B s={[4, 2.6, 2.4]} p={[0, 1.3, -1.2]} c="#f4f1e8" o={0.008} /><B s={[4.2, 0.16, 2.7]} p={[0, 2.66, -1.15]} c="#dcd8cc" o={0.01} />
    {['#e8622c', '#f7f4ea', '#d8262e', '#1f8f4e'].map((c, i) => <B key={i} s={[4.06, 0.14, 0.05]} p={[0, 2.46 - i * 0.14, 0.03]} c={c} e={c} ei={0.25 * glow} />)}
    <Board k="store" w={1.9} h={0.78} p={[0, 3.16, 0.06]} draw={(c, W, H) => { c.fillStyle = '#f7f4ea'; c.fillRect(0, 0, W, H); c.lineWidth = 14; c.strokeStyle = '#1f8f4e'; c.strokeRect(7, 7, W - 14, H - 14); c.fillStyle = '#d8262e'; c.font = 'bold 86px sans-serif'; c.fillText('8-TWELVE', W / 2, H * 0.42); c.fillStyle = '#1f8f4e'; c.font = 'bold 44px sans-serif'; c.fillText('เปิด 24 ชม.', W / 2, H * 0.78); }} /><B s={[1.98, 0.86, 0.08]} p={[0, 3.16, 0]} c="#2a2a30" />
    <B s={[3.7, 1.75, 0.03]} p={[0, 0.98, 0.01]} c="#dff6ff" e="#cfeeff" ei={0.55 * glow} />
    {[-1.35, 1.35].map((x) => [0.35, 0.75, 1.15].map((y, j) => <group key={`${x}${y}`}><B s={[0.85, 0.03, 0.05]} p={[x, y, 0.04]} c="#9aa5ad" />{[0, 1, 2, 3].map((k) => <B key={k} s={[0.15, 0.24, 0.05]} p={[x - 0.3 + k * 0.2, y + 0.14, 0.05]} c={['#e8604f', '#f2c14e', '#4f9ad8', '#6cc26b', '#d98cc0'][(k + j * 2 + (x > 0 ? 1 : 0)) % 5]} />)}</group>))}
    {[-0.42, 0.42].map((x) => <B key={x} s={[0.8, 1.7, 0.04]} p={[x, 0.95, 0.06]} c="#bfe6f5" e="#bfe6f5" ei={0.4 * glow} o={0.015} />)}<B s={[0.03, 0.4, 0.05]} p={[-0.08, 0.95, 0.1]} c="#5a646c" /><B s={[0.03, 0.4, 0.05]} p={[0.08, 0.95, 0.1]} c="#5a646c" />
  </group>
);
