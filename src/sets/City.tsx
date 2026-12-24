import * as THREE from 'three';
import React from 'react';
import { rand } from '../engine/noise';
import { B, Bg, Board, Lamp } from '../engine/kit';
import { Part, V3 } from '../engine/toon';

const TRI = (() => { const s = new THREE.Shape(); s.moveTo(-1.05, 0); s.lineTo(1.05, 0); s.lineTo(0, 1.32); s.closePath(); return new THREE.ShapeGeometry(s); })();
export const PLATE = 'ผผ 1313';
export const Plate: React.FC<{ p?: V3; r?: V3 }> = ({ p, r }) => <Board k="plate" w={0.52} h={0.22} p={p} r={r} glow={false} draw={(c, W, H) => { c.fillStyle = '#f2c230'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1a1408'; c.lineWidth = 12; c.strokeRect(8, 8, W - 16, H - 16); c.fillStyle = '#1a1408'; c.font = 'bold 120px sans-serif'; c.fillText(PLATE, W / 2, H / 2 + 6); }} />;
/** Taxi, front to -z, origin on the road. wreck = the nose is folded in and the bonnet is up. */
export const TaxiCar: React.FC<{ wreck?: boolean; position?: V3; rotation?: V3; children?: React.ReactNode }> = ({ wreck, position, rotation, children }) => (
  <group position={position} rotation={rotation}>
    <B s={[1.7, 0.55, wreck ? 3.2 : 4]} p={[0, 0.62, wreck ? 0.4 : 0]} c="#d8447c" o={0.015} />
    <B s={[1.72, 0.12, wreck ? 3.2 : 4]} p={[0, 0.42, wreck ? 0.4 : 0]} c="#a92c5c" />
    {wreck && <><B s={[1.6, 0.4, 0.7]} p={[0.1, 0.5, -1.3]} r={[0.2, 0.3, 0.15]} c="#8a2850" o={0.03} /><B s={[1.5, 0.05, 1.0]} p={[0, 1.15, -1.05]} r={[-0.9, 0.12, 0]} c="#c23a6c" o={0.03} />{[0, 1, 2, 3].map((i) => <Part key={i} shape={{ s: 'sphere', r: 0.22 + i * 0.07 }} p={[0.1 - i * 0.05, 1.3 + i * 0.35, -1.2]} color="#3a3d46" outline={0} />)}</>}
    {/* cabin: posts + roof, open windows */}
    <B s={[1.5, 0.07, 1.9]} p={[0, 1.46, 0.35]} r={wreck ? [0, 0, 0.06] : undefined} c="#d8447c" o={0.03} />
    {[-1, 1].map((s) => [-0.55, 0.4, 1.25].map((z) => <B key={`${s}${z}`} s={[0.07, 0.6, 0.08]} p={[s * 0.72, 1.18, z]} c="#b8386a" o={0.05} />))}
    <B s={[1.4, 0.1, 1.7]} p={[0, 0.88, 0.35]} c="#22222b" />
    <group position={[0, 1.58, 0.3]}><B s={[0.5, 0.16, 0.16]} c="#f6e7a0" e="#ffd76a" ei={wreck ? 0.1 : 0.7} o={0.05} /></group>
    {[-1, 1].map((s) => [-1.2, 1.35].map((z) => <Part key={`${s}${z}`} shape={{ s: 'cyl', rt: 0.33, rb: 0.33, h: 0.22 }} p={[s * 0.8, 0.33, wreck && z < 0 ? -0.8 : z]} r={[0, wreck && z < 0 ? 0.5 : 0, Math.PI / 2]} color="#17171c" />))}
    {[-0.6, 0.6].map((x) => <B key={x} s={[0.3, 0.14, 0.04]} p={[x, 0.7, 2.01]} c="#ff3b30" e="#ff3b30" ei={0.8} />)}
    <Plate p={[0, 0.62, 2.015]} />
    {children}
  </group>
);
/** Night road running along z; f moves the lamps past at `speed` m per frame. */
export const Road: React.FC<{ f?: number; speed?: number; w?: number }> = ({ f = 0, speed = 0, w = 7 }) => (
  <group>
    <B s={[w, 0.1, 80]} p={[0, -0.05, -20]} c="#23242c" /><B s={[60, 0.08, 80]} p={[0, -0.08, -20]} c="#141b18" />
    {Array.from({ length: 16 }, (_, i) => <B key={i} s={[0.12, 0.01, 1.6]} p={[0, 0.006, 12 - ((i * 4 - f * speed) % 64 + 64) % 64]} c="#cfc9b0" />)}
    {Array.from({ length: 8 }, (_, i) => { const z = 14 - ((i * 9 - f * speed) % 72 + 72) % 72; return <group key={i} position={[i % 2 ? w / 2 + 0.6 : -w / 2 - 0.6, 0, z]}><B s={[0.1, 4.2, 0.1]} p={[0, 2.1, 0]} c="#2c2e38" /><Part shape={{ s: 'sphere', r: 0.16 }} p={[0, 4.2, 0]} color="#ffc27a" emissive="#ffb060" ei={1} outline={0} /></group>; })}
    {Array.from({ length: 24 }, (_, i) => <Part key={i} shape={{ s: 'sphere', r: 1 }} p={[(i % 2 ? 1 : -1) * (w / 2 + 3 + rand(3, i) * 5), 0.8, 14 - ((i * 3 - f * speed) % 72 + 72) % 72]} sc={[1.2, 1.4, 1.2]} color="#121d17" outline={0} />)}
  </group>
);
/** Inside the taxi, facing -z. Driver sits at x 0.4 z 0, back seat at z 0.95. */
export const CarInside: React.FC<{ front?: boolean }> = ({ front = true }) => (
  <group>
    {(front ? [0.4] : []).map((x) => <group key={x} position={[x, 0, 0.12]}><B s={[0.58, 0.5, 0.55]} p={[0, 0.3, 0]} c="#3d3f4c" o={0.02} /><B s={[0.56, 0.75, 0.14]} p={[0, 0.75, 0.3]} c="#474a58" o={0.03} /><B s={[0.3, 0.16, 0.1]} p={[0, 1.2, 0.3]} c="#474a58" o={0.05} /></group>)}
    <B s={[1.5, 0.45, 0.5]} p={[0, 0.3, 1.15]} c="#3d3f4c" o={0.01} /><B s={[1.5, 0.8, 0.16]} p={[0, 0.75, 1.48]} c="#474a58" o={0.01} />
    <B s={[1.66, 0.06, 2.9]} p={[0, 1.55, 0.25]} c="#8d8577" />
    {[-1, 1].map((s) => <group key={s}><B s={[0.08, 0.85, 2.9]} p={[s * 0.84, 0.42, 0.25]} c="#34353f" />{[-0.75, 0.42, 1.55].map((z) => <B key={z} s={[0.07, 0.75, 0.1]} p={[s * 0.82, 1.2, z]} c="#34353f" />)}</group>)}
    <B s={[1.66, 0.32, 0.35]} p={[0, 0.78, -0.98]} c="#25262e" o={0.01} /><B s={[0.32, 0.14, 0.02]} p={[0, 0.88, -0.79]} c="#0d1410" e="#ff5a3c" ei={0.5} />
    <Part shape={{ s: 'torus', r: 0.17, tube: 0.02, arc: 6.3 }} p={[0.4, 0.95, -0.62]} r={[-0.5, 0, 0]} color="#17171c" />
    <B s={[0.3, 0.08, 0.03]} p={[0, 1.42, -0.75]} c="#17171c" o={0.05} />
    {[0, 1, 2].map((i) => <Part key={i} shape={{ s: 'sphere', r: 0.025 }} p={[0, 1.34 - i * 0.045, -0.74]} color={i % 2 ? '#fff4d0' : '#ffb530'} />)}
  </group>
);
/** Shopping mall after closing: walkway along z, shutters both sides. */
export const Mall: React.FC<{ light?: number }> = ({ light = 1 }) => (
  <group>
    <Bg c="#05070a" amb={0.12 + light * 0.2} ac="#8fb0a8" />
    <Lamp p={[0, 2.8, 0]} c="#cfe8dc" i={3.2 * light} d={6} shadow /><Lamp p={[0, 2.8, -5]} c="#cfe8dc" i={1.2 * light} d={6} />
    <B s={[4, 0.1, 14]} p={[0, -0.05, -2]} c="#8c9490" />{Array.from({ length: 13 }, (_, i) => <B key={i} s={[4, 0.004, 0.02]} p={[0, 0.003, 4 - i]} c="#5f6664" />)}{[-1, 0, 1].map((x) => <B key={x} s={[0.02, 0.004, 14]} p={[x, 0.003, -2]} c="#5f6664" />)}
    <B s={[4, 0.1, 14]} p={[0, 3.1, -2]} c="#4a5250" /><B s={[4, 3.2, 0.1]} p={[0, 1.5, -9]} c="#20282a" />
    {[-1, 1].map((s) => [2.4, -0.4, -3.2, -6].map((z, i) => <group key={`${s}${z}`} position={[s * 2, 0, z]}><B s={[0.1, 3.2, 2.8]} p={[0, 1.5, 0]} c="#56605e" /><B s={[0.06, 2.1, 2.2]} p={[-s * 0.06, 1.05, 0]} c={['#7a8a94', '#6f7f7a', '#86838f'][i % 3]} />{Array.from({ length: 12 }, (_, k) => <B key={k} s={[0.02, 0.02, 2.2]} p={[-s * 0.1, 0.15 + k * 0.17, 0]} c="#48545a" />)}<B s={[0.1, 0.4, 2.3]} p={[-s * 0.1, 2.4, 0]} c={['#c25b4e', '#4e86c2', '#c2a04e', '#6fae5c'][(i + (s > 0 ? 1 : 0)) % 4]} o={0.01} /></group>))}
  </group>
);
/** Guard's desk facing -z, wall of screens behind it. */
export const GuardRoom: React.FC<{ light?: number }> = ({ light = 1 }) => (
  <group>
    <Bg c="#040608" amb={0.14 + 0.1 * light} ac="#7fa0b0" /><Lamp p={[0, 1.5, -0.7]} c="#9fe0ff" i={2.2 * light} d={4} /><Lamp p={[0.9, 2.3, 1.6]} c="#ffd6a0" i={0.7 * light} d={4} shadow />
    <B s={[3.6, 0.1, 4.6]} p={[0, -0.05, 0.7]} c="#3a3d44" /><B s={[3.6, 2.8, 0.1]} p={[0, 1.4, -1.6]} c="#39444c" />{[-1, 1].map((s) => <B key={s} s={[0.1, 2.8, 4.6]} p={[s * 1.8, 1.4, 0.7]} c="#414d56" />)}<B s={[3.6, 2.8, 0.1]} p={[0, 1.4, 3]} c="#39444c" />
    <B s={[0.95, 2.05, 0.06]} p={[0.7, 1.02, 2.94]} c="#5a4636" o={0.02} />
    <B s={[2.4, 0.08, 0.8]} p={[0, 0.78, -0.75]} c="#6a5848" o={0.01} /><B s={[2.3, 0.75, 0.06]} p={[0, 0.38, -0.5]} c="#4e4034" />
    {Array.from({ length: 9 }, (_, i) => <group key={i} position={[(i % 3 - 1) * 0.72, 2.25 - Math.floor(i / 3) * 0.5, -1.45]}><B s={[0.68, 0.46, 0.1]} c="#15181c" o={0.02} />
      <Board k={`mon${i}`} w={0.6} h={0.38} p={[0, 0, 0.06]} draw={(c, W, H) => { c.fillStyle = '#17302e'; c.fillRect(0, 0, W, H); c.fillStyle = '#2c5450'; c.beginPath(); c.moveTo(W * 0.2, H); c.lineTo(W * 0.42, H * 0.35); c.lineTo(W * 0.58, H * 0.35); c.lineTo(W * 0.8, H); c.fill(); for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(140,220,200,${rand(i, k) * 0.12})`; c.fillRect(0, rand(i + 9, k) * H, W, 3); } c.fillStyle = '#c8fff0'; c.font = 'bold 46px Menlo'; c.textAlign = 'left'; c.fillText(`CAM ${i + 1}`, 18, 34); }} /></group>)}
    <group position={[0, 0, 0.25]}><B s={[0.55, 0.08, 0.5]} p={[0, 0.5, 0]} c="#23262e" /><B s={[0.1, 0.5, 0.1]} p={[0, 0.25, 0]} c="#17181d" /></group>
    <Part shape={{ s: 'cyl', rt: 0.05, rb: 0.045, h: 0.11 }} p={[0.75, 0.88, -0.7]} color="#d9534f" />
  </group>
);
/** Skytrain car along z, benches on both sides (solid, so seated people just stand inside them, y -0.42). */
export const TrainCar: React.FC<{ f: number; light?: number }> = ({ f, light = 1 }) => (
  <group>
    <Bg c="#04060c" amb={0.2 + 0.25 * light} ac="#9fb4c8" /><Lamp p={[0, 2.2, 0.3]} c="#e8f4ff" i={3 * light} d={6} shadow /><Lamp p={[0, 2.2, -3.2]} c="#e8f4ff" i={1.8 * light} d={5} />
    <B s={[2.6, 0.1, 9]} p={[0, -0.05, -1]} c="#6d7480" /><B s={[2.6, 0.1, 9]} p={[0, 2.45, -1]} c="#c3c9d2" />{[-0.45, 0.45].map((x) => <B key={x} s={[0.12, 0.03, 8.6]} p={[x, 2.39, -1]} c="#ffffff" e="#f4fbff" ei={0.9 * light} />)}
    {[-1, 1].map((s) => <group key={s}><B s={[0.1, 1.05, 9]} p={[s * 1.32, 0.52, -1]} c="#b7bfca" /><B s={[0.1, 0.55, 9]} p={[s * 1.32, 2.18, -1]} c="#b7bfca" />
      {[2.4, 0.4, -1.6, -3.6, -5.4].map((z) => <B key={z} s={[0.12, 0.95, 0.22]} p={[s * 1.31, 1.5, z]} c="#a3acb8" />)}
      <B s={[0.5, 0.46, 3.6]} p={[s * 1.04, 0.23, 0.2]} c="#2f6fa8" o={0.006} /><B s={[0.08, 0.5, 3.6]} p={[s * 1.26, 0.72, 0.2]} c="#2f6fa8" /><B s={[0.03, 0.03, 8]} p={[s * 0.7, 2.05, -1]} c="#e0b030" />
      {[1.5, 0.7, -0.1, -0.9].map((z) => <Part key={z} shape={{ s: 'torus', r: 0.07, tube: 0.013, arc: 6.3 }} p={[s * 0.7, 1.86, z]} r={[Math.sin(f * 0.13 + z) * 0.12, Math.PI / 2, 0]} color="#f0f0f0" />)}</group>)}
    {Array.from({ length: 26 }, (_, i) => { const s = i % 2 ? 1 : -1, z = 6 - ((i * 1.1 - f * 0.5) % 28 + 28) % 28; return <B key={i} s={[0.05, 0.25 + rand(2, i) * 0.4, 0.3 + rand(4, i)]} p={[s * (4 + rand(3, i) * 3), 0.8 + rand(5, i) * 1.8, z]} c="#ffc27a" e={['#ffb060', '#7fc4ff', '#ff7a7a'][i % 3]} ei={0.8} />; })}
    <B s={[2.6, 2.5, 0.1]} p={[0, 1.2, -5.5]} c="#9aa3b0" /><B s={[0.8, 1.9, 0.12]} p={[0, 0.95, -5.45]} c="#5d6774" o={0.01} />
    {[-0.6, 1.9].map((z) => <Part key={z} shape={{ s: 'cyl', rt: 0.022, rb: 0.022, h: 2.4 }} p={[0, 1.2, z - 2]} color="#e0b030" />)}
  </group>
);
/** Platform: the train stands behind (z -2), lit windows. gone 0..1 slides it away. */
export const Platform: React.FC<{ gone?: number; children?: React.ReactNode }> = ({ gone = 0, children }) => (
  <group>
    <Bg c="#05070d" amb={0.22} ac="#7f98b8" /><Lamp p={[0.6, 2.7, 0.6]} c="#d8ecff" i={3} d={6} shadow />
    <B s={[12, 0.1, 5]} p={[0, -0.05, 1]} c="#70757e" /><B s={[12, 0.012, 0.18]} p={[0, 0.006, -1.0]} c="#e8c12a" /><B s={[12, 0.15, 5]} p={[0, 3.2, 1]} c="#2b303a" />
    {[-2.6, 2.6].map((x) => <B key={x} s={[0.35, 3.2, 0.35]} p={[x, 1.6, 0.4]} c="#4d5561" o={0.01} />)}
    <group position={[gone * -14, 0, -2.2]}><B s={[12, 1.0, 0.4]} p={[0, 0.5, 0]} c="#c3cad4" /><B s={[12, 0.5, 0.4]} p={[0, 2.4, 0]} c="#c3cad4" /><B s={[12, 0.12, 0.42]} p={[0, 0.85, 0]} c="#2f6fa8" />{[-4.2, -2.1, 0, 2.1, 4.2].map((x) => <B key={x} s={[0.5, 1.3, 0.4]} p={[x + 1.05, 1.6, 0]} c="#aab3bf" />)}<B s={[12, 2.4, 0.05]} p={[0, 1.4, -1.6]} c="#8fa3b5" e="#cfe8ff" ei={0.35} />{children}</group>
  </group>
);
/** Convenience store: counter near the camera, glass doors in the -z wall. open 0..1. */
export const Shop: React.FC<{ light?: number; open?: number }> = ({ light = 1, open = 0 }) => (
  <group>
    <Bg c="#070a12" amb={0.18 + 0.3 * light} ac="#b8ccd8" /><Lamp p={[0, 2.5, -0.6]} c="#eefaff" i={3.6 * light} d={7} shadow />
    <B s={[5, 0.1, 6]} p={[0, -0.05, -0.5]} c="#b9b7ae" /><B s={[5, 0.1, 6]} p={[0, 2.75, -0.5]} c="#dfe3e2" />{[-1.2, 1.2].map((x) => <B key={x} s={[0.2, 0.03, 4.5]} p={[x, 2.69, -0.6]} c="#fff" e="#f0fbff" ei={0.9 * light} />)}
    {[-1, 1].map((s) => <group key={s}><B s={[0.1, 2.8, 6]} p={[s * 2.5, 1.4, -0.5]} c="#cdd6d2" /><B s={[1.7, 2.8, 0.1]} p={[s * 1.65, 1.4, -3.5]} c="#cdd6d2" /><B s={[0.75, 2.0, 0.04]} p={[s * (0.4 + open * 0.72), 1.0, -3.44]} c="#8fb4c4" o={0.02} /><B s={[0.55, 1.7, 0.05]} p={[s * (0.4 + open * 0.72), 1.05, -3.43]} c="#10202c" /></group>)}
    <B s={[1.7, 0.8, 0.1]} p={[0, 2.4, -3.5]} c="#cdd6d2" />{['#e8743a', '#3f9a5a', '#d8433a'].map((c, i) => <B key={c} s={[5, 0.12, 0.04]} p={[0, 2.5 - i * 0.12, -3.42]} c={c} />)}
    <B s={[1.7, 2.0, 0.02]} p={[0, 1, -3.9]} c="#04060c" />
    {[-1.45, 1.45].map((x, a) => <group key={x} position={[x, 0, -1.4]}>{[0.3, 0.75, 1.2].map((y, b) => <group key={y}><B s={[0.8, 0.04, 2.2]} p={[0, y, 0]} c="#8a9296" />{Array.from({ length: 16 }, (_, i) => <B key={i} s={[0.16, 0.2 + rand(b + a * 5, i) * 0.12, 0.2]} p={[(i % 2 ? 0.25 : -0.25), y + 0.15, -0.98 + Math.floor(i / 2) * 0.28]} c={['#e2604f', '#f2c14e', '#4f9ad8', '#6cc26b', '#d98cc0', '#f4efe4'][Math.floor(rand(b * 3 + a, i + 7) * 6)]} o={0.03} />)}</group>)}</group>)}
    <B s={[3.4, 0.95, 0.6]} p={[0, 0.47, 1.35]} c="#e8743a" o={0.006} /><B s={[3.5, 0.05, 0.7]} p={[0, 0.97, 1.35]} c="#f4efe4" o={0.01} /><B s={[0.34, 0.26, 0.05]} p={[0.75, 1.15, 1.4]} r={[0, 0.3, 0]} c="#23262e" o={0.03} />
  </group>
);
/** Hospital ward: three beds along the -z wall, the middle one is x = 0. call = the red light above it. */
export const Ward: React.FC<{ light?: number; call?: number }> = ({ light = 1, call = 0 }) => (
  <group>
    <Bg c="#05080a" amb={0.14 + 0.2 * light} ac="#8fb8b0" /><Lamp p={[1.2, 2.5, 0.8]} c="#d0f0e4" i={3 * light} d={6} shadow /><Lamp p={[0, 2.0, -2.0]} c="#ff3b30" i={2 * call} d={3} />
    <B s={[7, 0.1, 6]} p={[0, -0.05, 0]} c="#7f918c" /><B s={[7, 0.1, 6]} p={[0, 2.75, 0]} c="#93a09c" /><B s={[7, 2.8, 0.1]} p={[0, 1.4, -2.6]} c="#a9c0b8" /><B s={[7, 1.0, 0.04]} p={[0, 0.5, -2.53]} c="#5f8a80" />{[-1, 1].map((s) => <B key={s} s={[0.1, 2.8, 6]} p={[s * 3.5, 1.4, 0]} c="#a9c0b8" />)}<B s={[7, 2.8, 0.1]} p={[0, 1.4, 3]} c="#a9c0b8" /><B s={[1.1, 2.1, 0.06]} p={[0.2, 1.05, 2.95]} c="#4f7068" />
    {[-2.2, 0, 2.2].map((x, i) => <group key={x} position={[x, 0, -1.5]}>
      <B s={[0.95, 0.16, 2.0]} p={[0, 0.55, 0]} c="#eef2ee" o={0.02} /><B s={[0.99, 0.1, 2.04]} p={[0, 0.42, 0]} c="#8b979a" o={0.01} />{[-1, 1].map((s) => [-0.9, 0.9].map((z) => <B key={`${s}${z}`} s={[0.05, 0.4, 0.05]} p={[s * 0.44, 0.2, z]} c="#8b979a" />))}<B s={[0.95, 0.5, 0.05]} p={[0, 0.8, -1.02]} c="#b9c6c8" o={0.02} /><Part shape={{ s: 'capsule', r: 0.12, len: 0.4 }} p={[0, 0.7, -0.75]} r={[0, 0, Math.PI / 2]} sc={[0.7, 1, 1.3]} color="#ffffff" outline={0.03} />
      <B s={[0.24, 0.24, 0.05]} p={[0, 1.95, -1.05]} c="#e9ede8" o={0.03} /><Board k={`bed${i}`} w={0.2} h={0.2} p={[0, 1.95, -1.02]} draw={(c, W, H) => { c.fillStyle = '#16302c'; c.font = 'bold 380px sans-serif'; c.fillText(String(6 + i), W / 2, H / 2 + 20); }} />
      <Part shape={{ s: 'sphere', r: 0.06 }} p={[0, 2.18, -1.02]} color="#ff5a4a" emissive="#ff2a1a" ei={i === 1 ? call : 0} />
      {i !== 1 && <B s={[0.03, 1.9, 1.9]} p={[x > 0 ? -0.62 : 0.62, 1.35, 0]} c="#6fa89a" />}
    </group>)}
  </group>
);
/** Pine forest at night with a tent at the origin, opening to +z. inside glow 0..1. */
export const Camp: React.FC<{ glow?: number; dawn?: number }> = ({ glow = 0, dawn = 0 }) => (
  <group>
    <Bg c={dawn ? '#5d7288' : '#101a30'} amb={0.55 + dawn * 0.6} ac="#7f98c8" /><Lamp p={[2.5, 4, 3]} c={dawn ? '#ffe2c0' : '#9fb8ff'} i={4 + dawn * 4} d={12} shadow /><Lamp p={[0, 0.7, 0.1]} c="#ffc070" i={glow * 2.5} d={3} />
    <B s={[40, 0.1, 40]} p={[0, -0.05, -8]} c="#26382c" />
    {Array.from({ length: 46 }, (_, i) => { const a = rand(1, i) * 6.28, d = 3.6 + rand(2, i) * 11, x = Math.sin(a) * d, z = Math.cos(a) * d * 0.9 - 3; return Math.abs(x) < 1.7 && z > 0 ? null : <group key={i} position={[x, 0, z]}><Part shape={{ s: 'cyl', rt: 0.09, rb: 0.17, h: 7 }} p={[0, 3.5, 0]} color="#2f2622" outline={0.02} />{[2.6, 3.7, 4.8].map((y, k) => <Part key={y} shape={{ s: 'cone', r: 1.25 - k * 0.25, h: 1.6 }} p={[0, y, 0]} color="#1b3327" outline={0.01} />)}</group>; })}
    {[-1, 1].map((s) => <B key={s} s={[1.62, 0.03, 2.2]} p={[s * 0.55, 0.68, 0]} r={[0, 0, -s * 0.89]} c="#d9782f" e="#ff9a40" ei={glow * 0.45} o={0.012} />)}
    <B s={[1.9, 0.02, 2.1]} p={[0, 0.02, 0]} c="#7a4a2a" />{[-1.12, 1.12].map((z) => <Part key={z} shape={{ s: 'cyl', rt: 0.02, rb: 0.02, h: 1.36 }} p={[0, 0.68, z]} color="#cfd4da" />)}
    <mesh position={[0, 0, -1.1]}><primitive object={TRI} attach="geometry" /><meshBasicMaterial color={glow ? '#a8602a' : '#8a4c20'} /></mesh>
  </group>
);
