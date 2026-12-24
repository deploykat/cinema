import React from 'react';
import { rand } from '../engine/noise';
import { B, Bg, Board, Lamp } from '../engine/kit';
import { Limb, Part, V3 } from '../engine/toon';

/** Bathroom. The mirror is a hole at z -1.2: put the reflection behind it, facing +z, at z = -2.4 - (z of the real one). */
export const Bath: React.FC<{ light?: number }> = ({ light = 1 }) => (
  <group>
    <Bg c="#0a1214" amb={0.2 + 0.3 * light} ac="#a8c8c8" /><Lamp p={[0, 2.3, -0.4]} c="#f4fff8" i={2.6 * light} d={5} shadow /><Lamp p={[0, 2.3, -2.0]} c="#dff4ee" i={2.2 * light} d={4} />
    {[[-0.95, 0.9], [0.95, 0.9]].map(([x, w]) => <B key={x} s={[w, 2.6, 0.08]} p={[x, 1.3, -1.2]} c="#7fb0ac" />)}<B s={[1, 1.0, 0.08]} p={[0, 0.5, -1.2]} c="#7fb0ac" /><B s={[1, 0.55, 0.08]} p={[0, 2.33, -1.2]} c="#7fb0ac" />
    {[[0, 1.02, 1.08, 0.06], [0, 2.06, 1.08, 0.06], [-0.52, 1.54, 0.06, 1.05], [0.52, 1.54, 0.06, 1.05]].map(([x, y, w, h], i) => <B key={i} s={[w, h, 0.12]} p={[x, y, -1.17]} c="#e8ece8" o={0.02} />)}
    <mesh position={[0, 1.54, -1.16]}><planeGeometry args={[1, 1]} /><meshBasicMaterial color="#bfe6ea" transparent opacity={0.07} depthWrite={false} /></mesh>
    <B s={[2.8, 0.1, 3]} p={[0, -0.05, 0.2]} c="#c8d2cc" />{[0, 1, 2, 3, 4, 5].map((i) => <B key={i} s={[2.8, 0.004, 0.015]} p={[0, 0.003, -1 + i * 0.45]} c="#93a49e" />)}{[-1, 1].map((s) => <B key={s} s={[0.1, 2.6, 5.2]} p={[s * 1.4, 1.3, -0.9]} c="#7fb0ac" />)}<B s={[2.8, 0.1, 5.2]} p={[0, 2.62, -0.9]} c="#d5e2de" /><B s={[2.8, 2.6, 0.1]} p={[0, 1.3, -3.5]} c="#6fa09c" /><B s={[2.8, 2.6, 0.1]} p={[0, 1.3, 1.7]} c="#7fb0ac" />
    <B s={[1.0, 0.14, 0.5]} p={[0, 0.88, -0.93]} c="#f6f8f6" o={0.015} /><Part shape={{ s: 'cyl', rt: 0.02, rb: 0.02, h: 0.16 }} p={[0, 1.02, -1.08]} color="#c9d0d4" /><Part shape={{ s: 'cyl', rt: 0.04, rb: 0.035, h: 0.11 }} p={[0.36, 1.0, -1.0]} color="#e8743a" />
  </group>
);
/** Laundromat: machines along z -1.2, number n turns by `spin`. */
export const Laundry: React.FC<{ spin?: number; run?: boolean; light?: number; cloth?: string; children?: React.ReactNode }> = ({ spin = 0, run, light = 1, cloth = '#c8b0e0', children }) => (
  <group>
    <Bg c="#070b14" amb={0.18 + 0.28 * light} ac="#a8c0d8" /><Lamp p={[0, 2.5, 0.6]} c="#eaf6ff" i={3.2 * light} d={6} shadow />
    <B s={[6, 0.1, 5]} p={[0, -0.05, 0.6]} c="#aeb6bd" />{Array.from({ length: 11 }, (_, i) => <B key={i} s={[0.015, 0.004, 5]} p={[-2.75 + i * 0.55, 0.003, 0.6]} c="#838d96" />)}<B s={[6, 2.8, 0.1]} p={[0, 1.4, -1.75]} c="#3f7fa8" /><B s={[6, 0.3, 0.05]} p={[0, 2.35, -1.68]} c="#f2c14e" /><B s={[6, 2.8, 0.1]} p={[0, 1.4, 3.1]} c="#2f5f80" /><B s={[6, 0.1, 5]} p={[0, 2.8, 0.6]} c="#d5dde2" />{[-1, 1].map((s) => <B key={s} s={[0.1, 2.8, 5]} p={[s * 3, 1.4, 0.6]} c="#3f7fa8" />)}
    {[-1.9, -0.95, 0, 0.95, 1.9].map((x, i) => <group key={x} position={[x, 0, -1.25]}>
      <B s={[0.9, 1.5, 0.8]} p={[0, 0.75, 0]} c="#eef1f2" o={0.01} /><B s={[0.8, 0.2, 0.03]} p={[0, 1.33, 0.4]} c="#3a4450" />{[0, 1, 2].map((k) => <Part key={k} shape={{ s: 'sphere', r: 0.025 }} p={[-0.25 + k * 0.12, 1.33, 0.42]} color={i === 2 && run ? '#7dff9a' : '#59636e'} emissive={i === 2 && run ? '#7dff9a' : '#000000'} ei={0.9} outline={0} />)}
      <Part shape={{ s: 'torus', r: 0.32, tube: 0.045, arc: 6.3 }} p={[0, 0.78, 0.41]} color="#b8c2c9" outline={0.06} /><mesh position={[0, 0.78, 0.402]}><circleGeometry args={[0.31, 32]} /><meshBasicMaterial color={i === 2 ? '#1c2a34' : '#0e161c'} /></mesh>
      {i === 2 && <group position={[0, 0.78, 0.4]} rotation={[0, 0, spin]}>{[0, 1, 2, 3, 4].map((k) => <Part key={k} shape={{ s: 'sphere', r: 0.11 }} p={[Math.cos(k * 1.3) * 0.16, Math.sin(k * 1.3) * 0.16 - 0.03, 0]} sc={[1.3, 0.9, 0.12]} color={k % 2 ? cloth : ['#4b4668', '#f4efe4', '#4b4668'][k >> 1]} outline={0.05} />)}</group>}
    </group>)}
    <group position={[0, 0.78, -0.84]}>{children}</group>
    <B s={[2, 0.45, 0.45]} p={[1.5, 0.22, 2.2]} c="#e8743a" o={0.01} />
  </group>
);
/** Classroom seen from the front: teacher's desk at z 0, pupils' desks at z 1.. facing -z. Blackboard at z -1.6. */
export const SEATS: V3[] = [0, 1, 2].flatMap((r) => [-1.5, -0.5, 0.5, 1.5].map((x) => [x, 0, 1.5 + r * 1.15] as V3));
export const Classroom: React.FC<{ light?: number }> = ({ light = 1 }) => (
  <group>
    <Bg c="#6f7f86" amb={0.3 + 0.3 * light} ac="#cfd4c8" /><Lamp p={[-1.6, 2.4, 0.8]} c="#fff0cf" i={4 * light} d={8} shadow />
    <B s={[6, 0.1, 8]} p={[0, -0.05, 1.8]} c="#8a5f3f" /><B s={[6, 3, 0.1]} p={[0, 1.5, -1.7]} c="#d8cfae" /><B s={[6, 3, 0.1]} p={[0, 1.5, 5.6]} c="#d8cfae" /><B s={[6, 0.1, 8]} p={[0, 3.0, 1.8]} c="#e8e2cc" />{[-1, 1].map((s) => <B key={s} s={[0.1, 3, 8]} p={[s * 3, 1.5, 1.8]} c="#cfc6a4" />)}<B s={[6, 0.9, 0.03]} p={[0, 0.45, 5.53]} c="#5f8a70" />
    <Board k="chalk" w={3.4} h={1.2} p={[0, 1.65, -1.63]} glow={false} draw={(c, W, H) => { c.fillStyle = '#2b5a46'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a5f3f'; c.lineWidth = 12; c.strokeRect(0, 0, W, H); c.fillStyle = '#e8f2ea'; c.font = '30px sans-serif'; c.fillText('นักเรียนทั้งหมด ๓๐ คน', W / 2, 60); c.fillText('มาเรียน ๓๑ คน', W / 2, 115); }} />
    {[0.6, 2.4, 4.2].map((z) => <B key={z} s={[0.03, 1.2, 1.2]} p={[-2.94, 1.7, z]} c="#fff6dc" e="#fff0cc" ei={0.7 * light} />)}
    <B s={[1.5, 0.06, 0.6]} p={[0, 0.76, 0]} c="#9a6a44" o={0.01} /><B s={[1.4, 0.7, 0.04]} p={[0, 0.38, 0.2]} c="#855a39" />
    {SEATS.map(([x, , z], i) => <group key={i} position={[x, 0, z]}><B s={[0.66, 0.04, 0.4]} p={[0, 0.62, -0.38]} c="#b98a5a" o={0.02} />{[-0.28, 0.28].map((k) => <B key={k} s={[0.04, 0.6, 0.3]} p={[k, 0.3, -0.38]} c="#5a6068" />)}<B s={[0.4, 0.36, 0.36]} p={[0, 0.18, 0.02]} c="#a87848" /></group>)}
  </group>
);
/** Wooden house front at night (wall z -2, door at x 0), yard towards +z, gate at z 4. shrine = spirit house at x 1.4. */
export const Yard: React.FC<{ porch?: number; open?: number; shrine?: boolean; moon?: number; full?: number; gate?: boolean }> = ({ porch = 0.6, open = 0, shrine, moon = 1, full = 1, gate }) => (
  <group>
    <Bg c="#080e1c" amb={0.16 + moon * 0.16} ac="#7f98d0" /><Lamp p={[-2.5, 4.5, 5]} c="#9fb8ff" i={5 * moon} d={13} shadow /><Lamp p={[0.9, 2.1, -1.5]} c="#ffb067" i={3.4 * porch} d={5} />
    <B s={[40, 0.1, 40]} p={[0, -0.05, 4]} c="#2a3a30" /><B s={[1.2, 0.02, 7]} p={[0, 0.01, 1.8]} c="#57504a" />
    <B s={[2.6, 3, 0.12]} p={[-1.85, 1.5, -2]} c="#6d4a36" /><B s={[2.6, 3, 0.12]} p={[1.85, 1.5, -2]} c="#6d4a36" /><B s={[1.1, 0.9, 0.12]} p={[0, 2.55, -2]} c="#6d4a36" />{Array.from({ length: 11 }, (_, i) => [-1.85, 1.85].map((x) => <B key={`${i}${x}`} s={[2.6, 0.015, 0.02]} p={[x, 0.25 + i * 0.26, -1.93]} c="#4e3325" />))}
    <Part shape={{ s: 'cone', r: 4.4, h: 1.8 }} p={[0, 3.85, -3.6]} r={[0, 0.785, 0]} color="#7a3a30" outline={0.01} /><B s={[1.2, 2.2, 0.02]} p={[0, 1.1, -2.5]} c="#050508" />
    <group position={[-0.5, 0, -1.98]} rotation={[0, -open, 0]}><B s={[1.0, 2.1, 0.06]} p={[0.5, 1.05, 0]} c="#8d5a3a" o={0.015} />{[0.55, 1.5].map((y) => <B key={y} s={[0.7, 0.7, 0.02]} p={[0.5, y, 0.04]} c="#7a4a2e" o={0.01} />)}<Part shape={{ s: 'sphere', r: 0.04 }} p={[0.88, 1, 0.07]} color="#e0b95a" /></group>
    {[-1.9, 1.9].map((x) => <group key={x} position={[x, 1.5, -1.92]}><B s={[0.9, 1.0, 0.05]} c="#1a2436" o={0.01} /><B s={[0.05, 1, 0.07]} c="#a87a52" /><B s={[0.9, 0.05, 0.07]} c="#a87a52" /></group>)}<Part shape={{ s: 'sphere', r: 0.09 }} p={[0.8, 2.15, -1.85]} color="#ffe2a8" emissive="#ffb067" ei={porch} />
    {gate && <>{[-1, 1].map((s) => <group key={s}><B s={[0.25, 1.6, 0.25]} p={[s * 1.0, 0.8, 4]} c="#8a857c" o={0.01} /><B s={[5, 1.2, 0.12]} p={[s * 3.6, 0.6, 4]} c="#77726a" /></group>)}{[-0.6, -0.3, 0, 0.3, 0.6].map((x) => <B key={x} s={[0.04, 1.2, 0.04]} p={[x, 0.62, 4]} c="#2a2c33" />)}<B s={[1.7, 0.05, 0.05]} p={[0, 1.15, 4]} c="#2a2c33" /></>}
    {Array.from({ length: 12 }, (_, i) => <Part key={i} shape={{ s: 'sphere', r: 1 }} p={[(i % 2 ? 1 : -1) * (4 + rand(2, i) * 4), 0.9 + rand(3, i), -4 + i * 1.1]} sc={[1.2, 1.5, 1.2]} color="#17261d" outline={0} />)}
    {shrine && <group position={[1.35, 0, 0.6]}><Part shape={{ s: 'cyl', rt: 0.09, rb: 0.14, h: 1.0 }} p={[0, 0.5, 0]} color="#e6e0d0" /><B s={[0.85, 0.07, 0.75]} p={[0, 1.02, 0]} c="#e6e0d0" o={0.02} /><B s={[0.44, 0.36, 0.34]} p={[0, 1.24, -0.12]} c="#c9382e" o={0.02} /><B s={[0.2, 0.26, 0.02]} p={[0, 1.2, 0.06]} c="#1a0c0a" /><Part shape={{ s: 'cone', r: 0.42, h: 0.42 }} p={[0, 1.62, -0.12]} r={[0, 0.785, 0]} color="#e0b030" />{[-1, 1].map((s) => <Part key={s} shape={{ s: 'capsule', r: 0.025, len: 0.1 }} p={[s * 0.33, 1.12, 0.2]} color="#f2c14e" />)}
      <Part shape={{ s: 'cyl', rt: 0.05, rb: 0.042, h: 0.14 }} p={[0.12, 1.13, 0.26]} color="#dfeef2" outline={0.05} />{full > 0.02 && <Part shape={{ s: 'cyl', rt: 0.053, rb: 0.045, h: 0.13 * full }} p={[0.12, 1.06 + 0.065 * full, 0.26]} color="#d81e34" emissive="#d81e34" ei={0.35} outline={0} />}{[0, 1, 2].map((i) => <group key={i}><Limb a={[-0.1 + i * 0.03, 1.06, 0.28]} b={[-0.12 + i * 0.05, 1.24, 0.28]} r={0.005} color="#7a4a2a" outline={0} /><Part shape={{ s: 'sphere', r: 0.009 }} p={[-0.12 + i * 0.05, 1.25, 0.28]} color="#ff8a3a" emissive="#ff6a1a" ei={1} outline={0} /></group>)}<Lamp p={[0, 1.25, 0.5]} c="#ff9a4a" i={0.5} d={1.6} /></group>}
  </group>
);
/** Underground car park along z. mine = the owner's car at x 2.6 z -2 (tail lights on = flash). */
export const CarPark: React.FC<{ flash?: number; light?: number }> = ({ flash = 0, light = 1 }) => (
  <group>
    <Bg c="#040506" amb={0.1 + 0.16 * light} ac="#9fb0a0" /><Lamp p={[0, 2.4, 0.6]} c="#eaf4d8" i={3 * light} d={6} shadow /><Lamp p={[0, 2.4, -6]} c="#d8f0c8" i={1.6 * light} d={6} />
    <B s={[16, 0.1, 26]} p={[0, -0.05, -6]} c="#5d5f5c" /><B s={[16, 0.15, 26]} p={[0, 2.8, -6]} c="#3c3e3d" />{[1.5, -1.5, -4.5, -7.5, -10.5].map((z) => [-1.7, 1.7].map((x) => <group key={`${x}${z}`} position={[x, 0, z]}><B s={[0.45, 2.8, 0.45]} p={[0, 1.4, 0]} c="#8b8e88" /><B s={[0.47, 0.4, 0.47]} p={[0, 0.6, 0]} c="#e0b030" /><B s={[2.6, 0.01, 0.08]} p={[Math.sign(x) * 1.7, 0.006, 0]} c="#d8d8c8" /></group>))}
    {[[-3.2, 0, '#6a7686'], [-3.2, -3, '#8a4a40'], [3.2, -3, '#3f7f8c'], [3.2, -6, '#77706a'], [-3.2, -9, '#4a5a48']].map(([x, z, c], i) => <group key={i} position={[x as number, 0, z as number]} rotation={[0, Math.PI / 2, 0]}><B s={[1.6, 0.5, 2.6]} p={[0, 0.55, 0]} c={c as string} o={0.012} /><B s={[1.35, 0.45, 1.4]} p={[0, 1.0, 0]} c="#1a2028" o={0.02} />{[-0.55, 0.55].map((k) => [-1, 1].map((s) => <B key={`${k}${s}`} s={[0.26, 0.13, 0.04]} p={[k, 0.62, s * 1.31]} c="#ffb030" e="#ffa020" ei={i === 2 ? flash : 0} />))}{[-0.75, 0.75].map((k) => [-0.8, 0.8].map((q) => <Part key={`${k}${q}`} shape={{ s: 'cyl', rt: 0.27, rb: 0.27, h: 0.18 }} p={[k, 0.27, q]} r={[0, 0, Math.PI / 2]} color="#15161a" />))}</group>)}
  </group>
);
/** Hallway behind the front door: door in the -z wall, shake = rattle in metres. hole = light in the peephole. */
export const DoorHall: React.FC<{ shake?: number; open?: number; light?: number }> = ({ shake = 0, open = 0, light = 1 }) => (
  <group>
    <Bg c="#07070c" amb={0.14 + 0.14 * light} ac="#8a88b0" /><Lamp p={[0.8, 2.0, 0.7]} c="#ffb878" i={2.4 * light} d={5} shadow /><Lamp p={[0, 0.15, -1.7]} c="#ffd9a0" i={0.7} d={1.6} />
    <B s={[2.6, 0.1, 5]} p={[0, -0.05, 0.6]} c="#6a4a38" /><B s={[2.6, 0.1, 5]} p={[0, 2.65, 0.6]} c="#4d4a5c" />{[-1, 1].map((s) => <B key={s} s={[0.1, 2.7, 5]} p={[s * 1.3, 1.35, 0.6]} c="#6c6484" />)}{[-1, 1].map((s) => <B key={s} s={[0.82, 2.7, 0.1]} p={[s * 0.9, 1.35, -1.9]} c="#6c6484" />)}<B s={[1, 0.6, 0.1]} p={[0, 2.38, -1.9]} c="#6c6484" /><B s={[2.6, 2.7, 0.1]} p={[0, 1.35, 3.1]} c="#6c6484" />
    {[[-0.52, 1.05, 0.08, 2.1], [0.52, 1.05, 0.08, 2.1], [0, 2.1, 1.12, 0.08]].map(([x, y, w, h], i) => <B key={i} s={[w, h, 0.16]} p={[x, y, -1.88]} c="#d8cbb0" o={0.02} />)}
    <group position={[-0.48 + shake, 0, -1.86]} rotation={[0, -open, 0]}><B s={[0.96, 2.05, 0.06]} p={[0.48, 1.03, 0]} c="#7d4a2c" o={0.012} />{[0.5, 1.2].map((y) => <B key={y} s={[0.68, 0.55, 0.02]} p={[0.48, y, 0.04]} c="#6a3d24" o={0.01} />)}<Part shape={{ s: 'cyl', rt: 0.03, rb: 0.03, h: 0.03 }} p={[0.48, 1.62, 0.05]} r={[1.57, 0, 0]} color="#e0b95a" /><Part shape={{ s: 'sphere', r: 0.012 }} p={[0.48, 1.62, 0.066]} color="#fff" emissive="#fff" ei={0.8} outline={0} /><Part shape={{ s: 'sphere', r: 0.042 }} p={[0.86, 1.0, 0.07]} color="#e0b95a" /></group>
    <Limb a={[-0.95, 1.6, -1.8]} b={[-0.95, 1.2, -1.8]} r={0.11} color="#4a6a80" />
  </group>
);
/** Adult lying in the kids'/guest bed of sets/Bedroom: wrap a Person in this. */
export const Lying: React.FC<{ children: React.ReactNode }> = ({ children }) => <group position={[0, 0.98, 0.82]} rotation={[-Math.PI / 2, 0, 0]}>{children}</group>;
/** Round fisheye frame for a peephole view. */
export const Peephole: React.FC = () => <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 42%, transparent 0 390px, rgba(30,18,10,.75) 430px, #030203 480px)' }} />;
