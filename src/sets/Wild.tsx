import React from 'react';
import { rand } from '../engine/noise';
import { B, Bg, Board, Lamp } from '../engine/kit';
import { Limb, Part, V3 } from '../engine/toon';

/** Plain room: back wall z -d/2, open towards the camera side only when back=false. */
export const Box: React.FC<{ w?: number; d?: number; h?: number; wall: string; floor: string; ceil?: string; light?: number; amb?: number; lc?: string; lp?: V3 }> = ({ w = 5, d = 6, h = 2.7, wall, floor, ceil = '#b9b2a6', light = 1, amb = 0.14, lc = '#ffd0a0', lp = [0.6, 2.2, 0.4] }) => (
  <group><Bg c="#06070b" amb={amb + light * 0.2} ac="#9a9cc0" /><Lamp p={lp} c={lc} i={3 * light} d={7} shadow />
    <B s={[w, 0.1, d]} p={[0, -0.05, 0]} c={floor} />{Array.from({ length: Math.floor(w / 0.5) }, (_, i) => <B key={i} s={[0.012, 0.004, d]} p={[-w / 2 + i * 0.5, 0.003, 0]} c="#3a2a22" />)}
    <B s={[w, 0.1, d]} p={[0, h + 0.05, 0]} c={ceil} />{[-1, 1].map((s) => <group key={s}><B s={[0.1, h, d]} p={[s * (w / 2), h / 2, 0]} c={wall} /><B s={[w, h, 0.1]} p={[0, h / 2, s * (d / 2)]} c={wall} /><B s={[w, 0.12, 0.03]} p={[0, 0.06, s * (d / 2 - 0.06)]} c="#e8e2d0" /><B s={[0.03, 0.12, d]} p={[s * (w / 2 - 0.06), 0.06, 0]} c="#e8e2d0" /></group>)}
  </group>
);
/** Lift lobby. Doors in the wall z -1.5, cabin behind it to z -3.1. floor = number on the sign, over = overload text. */
export const LiftHall: React.FC<{ open?: number; floor?: number; over?: boolean; light?: number; inside?: number }> = ({ open = 0, floor = 9, over, light = 1, inside = 1 }) => (
  <group><Bg c="#050608" amb={0.14 + 0.16 * light} ac="#a8b0c0" /><Lamp p={[0.7, 2.4, 0.4]} c="#ffe2b8" i={2.6 * light} d={5} shadow /><Lamp p={[0, 2.2, -2.2]} c="#e8f4ff" i={2.4 * inside} d={2.8} />
    <B s={[5, 0.1, 5]} p={[0, -0.05, 1]} c="#8a8178" /><B s={[5, 0.1, 5]} p={[0, 2.75, 1]} c="#c8c2b6" />{[-1, 1].map((s) => <group key={s}><B s={[1.95, 2.8, 0.12]} p={[s * 1.525, 1.4, -1.5]} c="#7a6a5c" /><B s={[0.1, 2.8, 5]} p={[s * 2.5, 1.4, 1]} c="#8a7a6a" /><B s={[0.54, 2.15, 0.04]} p={[s * (0.27 + open * 0.52), 1.08, -1.56]} c="#aab2ba" o={0.01} /><B s={[0.08, 2.25, 0.16]} p={[s * 0.58, 1.12, -1.5]} c="#cfd5da" /></group>)}
    <B s={[1.2, 0.65, 0.12]} p={[0, 2.48, -1.5]} c="#7a6a5c" /><B s={[5, 2.8, 0.1]} p={[0, 1.4, 3.4]} c="#7a6a5c" /><B s={[0.5, 0.22, 0.05]} p={[0, 2.38, -1.42]} c="#0d0f12" o={0.02} />
    <Board key={`${floor}`} k={`lift${floor}`} w={0.46} h={0.18} p={[0, 2.38, -1.39]} draw={(c, W, H) => { c.fillStyle = '#ff5a3c'; c.font = 'bold 170px Menlo'; c.fillText(`▼ ${floor}`, W / 2, H / 2 + 8); }} />
    <B s={[0.12, 0.24, 0.03]} p={[0.82, 1.15, -1.42]} c="#cfd5da" o={0.03} /><Part shape={{ s: 'sphere', r: 0.025 }} p={[0.82, 1.15, -1.4]} color="#ffb040" emissive="#ff9a20" ei={0.9} outline={0} />
    <group visible={inside > 0}><B s={[1.6, 0.06, 1.6]} p={[0, -0.02, -2.4]} c="#5a5f68" /><B s={[1.6, 0.06, 1.6]} p={[0, 2.5, -2.4]} c="#dfe6ea" /><B s={[1.6, 2.5, 0.06]} p={[0, 1.25, -3.18]} c="#8d99a5" /><B s={[1.4, 0.05, 0.05]} p={[0, 0.95, -3.1]} c="#e8edf0" />{[-1, 1].map((s) => <B key={s} s={[0.06, 2.5, 1.6]} p={[s * 0.8, 1.25, -2.4]} c="#7f8b97" />)}
      <B s={[0.03, 0.9, 0.3]} p={[-0.76, 1.3, -1.95]} c="#cfd5da" />{over && <Board k="over" w={0.62} h={0.2} p={[0, 2.2, -3.1]} draw={(c, W, H) => { c.fillStyle = '#c3221a'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = 'bold 82px sans-serif'; c.fillText('น้ำหนักเกิน', W / 2, H / 2 + 6); }} />}</group>
  </group>
);
/** Marsh at night, small boat at the origin along z. tilt = bow pulled down. */
export const Lake: React.FC<{ f: number; tilt?: number; children?: React.ReactNode }> = ({ f, tilt = 0, children }) => (
  <group><Bg c="#13243c" amb={0.4} ac="#7fa0c0" /><Lamp p={[-3, 5, 4]} c="#b8ccff" i={5} d={14} shadow /><Lamp p={[0.7, 1.2, -0.7]} c="#ffb860" i={2.4} d={4} />
    <mesh position={[0, 0, -6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 50]} /><meshBasicMaterial color="#10283a" transparent opacity={0.93} /></mesh>{Array.from({ length: 34 }, (_, i) => <B key={i} s={[0.4 + rand(1, i) * 1.4, 0.004, 0.025]} p={[(rand(2, i) - 0.5) * 14 + Math.sin(f * 0.02 + i) * 0.15, 0.006, 3 - rand(3, i) * 16]} c="#4a7898" />)}
    {Array.from({ length: 44 }, (_, i) => { const a = (i / 44) * 3.4 - 0.13, d = 10 + rand(4, i) * 4, x = Math.cos(a) * d, z = -Math.sin(a) * d; return <group key={i} position={[x, 0, z]}>{[0, 1, 2].map((k) => <Limb key={k} a={[k * 0.2, 0, 0]} b={[k * 0.25 + 0.15, 1.4 + rand(5, i + k) * 1.6, 0]} r={0.05} color="#12241c" outline={0} />)}</group>; })}
    <Part shape={{ s: 'sphere', r: 0.9 }} p={[4.5, 8, -20]} color="#fff6d8" emissive="#fff2c0" ei={1} outline={0} />
    <group position={[0, Math.sin(f * 0.05) * 0.02 - tilt * 0.06, 0]} rotation={[-tilt * 0.28, 0, Math.sin(f * 0.04) * 0.025]}>
      <B s={[0.8, 0.08, 2.6]} p={[0, 0.06, 0]} c="#5a3d28" />{[-1, 1].map((s) => <B key={s} s={[0.07, 0.34, 2.7]} p={[s * 0.44, 0.2, 0]} r={[0, 0, -s * 0.22]} c="#7d5535" o={0.015} />)}{[-1, 1].map((s) => <B key={s} s={[0.84, 0.36, 0.08]} p={[0, 0.22, s * 1.33]} r={[s * 0.3, 0, 0]} c="#6d4a2e" o={0.02} />)}<B s={[0.85, 0.05, 0.28]} p={[0, 0.34, 0.35]} c="#8d6340" o={0.02} />
      <B s={[0.12, 0.18, 0.12]} p={[-0.26, 0.45, 1.12]} c="#ffcf80" e="#ffb040" ei={0.9} o={0.06} />{children}
    </group>
  </group>
);
/** Rice field at dusk running away to -z. */
export const Field: React.FC<{ f?: number; dusk?: number }> = ({ f = 0, dusk = 1 }) => (
  <group><Bg c={dusk > 0.5 ? '#b8603e' : '#2a2238'} amb={0.6 + dusk * 0.4} ac="#e0b8a0" /><Lamp p={[-4, 3, -6]} c="#ff9a50" i={6 * dusk + 1} d={18} /><Lamp p={[2, 4, 5]} c="#ffd8b8" i={7} d={14} shadow />
    <Part shape={{ s: 'sphere', r: 1.6 }} p={[-6, 2.2, -28]} color="#ffb060" emissive="#ff8a40" ei={dusk} outline={0} /><B s={[60, 0.1, 50]} p={[0, -0.05, -18]} c="#8a7a34" /><B s={[1.4, 0.02, 14]} p={[0, 0.01, 0]} c="#8d6a48" />
    {Array.from({ length: 420 }, (_, i) => { const x = (rand(1, i) - 0.5) * 16, z = 2.5 - rand(2, i) * 15, sway = Math.sin(f * 0.05 + x + z) * 0.08; return Math.abs(x) < 0.8 ? null : <Limb key={i} a={[x, 0, z]} b={[x + sway + 0.05, 0.55 + rand(3, i) * 0.3, z]} r={0.016} color={['#c9a53c', '#b8922e', '#dbb94e'][i % 3]} outline={0} />; })}
    {Array.from({ length: 14 }, (_, i) => <Part key={i} shape={{ s: 'sphere', r: 1.6 }} p={[-15 + i * 2.4, 1, -22 - rand(6, i) * 3]} sc={[1.2, 1 + rand(5, i), 1]} color="#3a2a30" outline={0} />)}
  </group>
);
/** Straw man on a stick, 1.9 m, face at y 1.62. */
export const Scarecrow: React.FC<{ position?: V3; rotation?: V3; tilt?: number; face?: React.ReactNode }> = ({ position, rotation, tilt = 0.12, face }) => (
  <group position={position} rotation={rotation}><Limb a={[0, 0, -0.05]} b={[0, 1.5, -0.05]} r={0.035} color="#5a3d28" /><Limb a={[-0.72, 1.24, -0.03]} b={[0.72, 1.24, -0.03]} r={0.03} color="#5a3d28" />
    <Part shape={{ s: 'cyl', rt: 0.17, rb: 0.24, h: 0.72 }} p={[0, 1.02, 0]} color="#6a4038" />{[-1, 1].map((s) => <group key={s}><Limb a={[s * 0.16, 1.26, 0]} b={[s * 0.6, 1.2, 0]} r={0.07} color="#6a4038" />{[0, 1, 2, 3].map((k) => <Limb key={k} a={[s * 0.6, 1.2, 0]} b={[s * (0.76 + k * 0.02), 1.06 + k * 0.08, 0.03 * k]} r={0.009} color="#d8b04a" outline={0} />)}</group>)}{[0, 1, 2, 3, 4, 5, 6].map((k) => <Limb key={k} a={[-0.18 + k * 0.06, 0.68, 0]} b={[-0.22 + k * 0.075, 0.42, 0]} r={0.01} color="#d8b04a" outline={0} />)}
    <group position={[0, 1.62, 0]} rotation={[0.1, 0, tilt]}>{face ?? <><Part shape={{ s: 'sphere', r: 0.22 }} sc={[1, 1.12, 0.95]} color="#c9a878" />{[-1, 1].map((s) => <Part key={s} shape={{ s: 'sphere', r: 0.045 }} p={[s * 0.085, 0.03, 0.19]} sc={[1, 1.1, 0.4]} color="#0c080a" outline={0} />)}{[-3, -2, -1, 0, 1, 2, 3].map((k) => <B key={k} s={[0.008, 0.045, 0.01]} p={[k * 0.032, -0.09 + k * k * 0.005, 0.205 - Math.abs(k) * 0.008]} c="#2a1410" />)}</>}
      <Part shape={{ s: 'cyl', rt: 0.4, rb: 0.42, h: 0.03 }} p={[0, 0.17, 0]} color="#b8923e" /><Part shape={{ s: 'cone', r: 0.2, h: 0.24 }} p={[0, 0.3, 0]} color="#b8923e" /></group>
  </group>
);
/** Umbrella, handle grip at the origin. */
export const Brolly: React.FC<{ position?: V3; rotation?: V3; c?: string }> = ({ position, rotation, c = '#b8283a' }) => (
  <group position={position} rotation={rotation}><Limb a={[0, 0, 0]} b={[0, 0.95, 0]} r={0.012} color="#2a2a30" /><Part shape={{ s: 'cap', r: 0.8, theta: 0.95 }} p={[0, 0.28, 0]} color={c} outline={0.012} />{Array.from({ length: 8 }, (_, i) => <Limb key={i} a={[0, 0.94, 0]} b={[Math.cos(i * 0.785) * 0.62, 0.72, Math.sin(i * 0.785) * 0.62]} r={0.007} color="#d8d8de" outline={0} />)}</group>
);
/** Street in the rain along z. wet = extra puddle light. */
export const RainStreet: React.FC<{ f: number; ground?: boolean }> = ({ f, ground = true }) => (
  <group><Bg c="#121a2c" amb={0.4} ac="#7f94b8" /><Lamp p={[1.6, 3.2, 0.6]} c="#ffc080" i={4} d={7} shadow /><Lamp p={[-1.8, 2.2, 2.2]} c="#9fb8ff" i={2.4} d={6} />
    {ground && <B s={[8, 0.1, 24]} p={[0, -0.05, -6]} c="#2a303c" />}{Array.from({ length: ground ? 14 : 0 }, (_, i) => <B key={i} s={[0.7 + rand(1, i) * 1.4, 0.004, 0.3 + rand(2, i) * 0.6]} p={[(rand(3, i) - 0.5) * 5, 0.004, 3 - i * 1.0]} c="#4a5e7a" />)}
    {[-1, 1].map((s) => [2, -1.5, -5, -8.5, -12].map((z, i) => <group key={`${s}${z}`} position={[s * 4, 0, z]}><B s={[1, 4 + rand(i, s + 5), 3.4]} p={[0, 2, 0]} c={['#4a4458', '#3d4a58', '#584a44'][(i + (s > 0 ? 1 : 0)) % 3]} o={0.004} />{[0.9, -0.9].map((q) => <B key={q} s={[0.04, 0.8, 0.9]} p={[-s * 0.52, 2.5, q]} c={rand(i, q + s) > 0.5 ? '#ffd890' : '#1a2230'} e="#ffc060" ei={rand(i, q + s) > 0.5 ? 0.8 : 0} />)}</group>))}
    {[0.6, -5, -10.6].map((z) => <group key={z} position={[2.3, 0, z]}><Limb a={[0, 0, 0]} b={[0, 3.4, 0]} r={0.05} color="#1d2028" /><Part shape={{ s: 'sphere', r: 0.16 }} p={[-0.2, 3.4, 0]} color="#ffe0a8" emissive="#ffc060" ei={1} outline={0} /></group>)}
    {Array.from({ length: 200 }, (_, i) => <B key={i} s={[0.006, 0.26, 0.006]} p={[(rand(6, i) - 0.5) * 6, 4 - ((rand(7, i) * 4 + f * 0.28) % 4), 3 - rand(8, i) * 8]} c="#a8c0e8" e="#8fa8d8" ei={0.4} />)}
  </group>
);
/** Library table facing the camera side (+z), shelves behind it at z -2.2. */
export const Library: React.FC<{ light?: number }> = ({ light = 1 }) => (
  <group><Bg c="#08070a" amb={0.12 + 0.14 * light} ac="#a898b8" /><Lamp p={[0.55, 1.5, 0.1]} c="#ffc070" i={2.6 * light} d={4.5} shadow /><B s={[8, 0.1, 8]} p={[0, -0.05, 0]} c="#5a3d2c" /><B s={[8, 3.4, 0.1]} p={[0, 1.7, -2.7]} c="#3d3040" /><B s={[8, 3.4, 0.1]} p={[0, 1.7, 4]} c="#3d3040" />
    {[-2.9, -1.45, 0, 1.45, 2.9].map((x, a) => <group key={x} position={[x, 0, -2.35]}><B s={[1.42, 3, 0.06]} p={[0, 1.5, -0.2]} c="#2f1f18" />{[-0.7, 0.7].map((q) => <B key={q} s={[0.05, 3, 0.45]} p={[q, 1.5, 0]} c="#5a3a26" />)}{[0.1, 0.65, 1.2, 1.75, 2.3, 2.9].map((y, b) => <group key={y}><B s={[1.4, 0.04, 0.45]} p={[0, y, 0]} c="#5a3a26" />{b < 5 && Array.from({ length: 14 }, (_, i) => { const h = 0.3 + rand(a * 7 + b, i) * 0.14; return <B key={i} s={[0.075, h, 0.26]} p={[-0.6 + i * 0.092, y + 0.02 + h / 2, 0.05]} r={[0, 0, rand(b, i + a) > 0.9 ? 0.15 : 0]} c={['#8a3a34', '#3a5a6a', '#6a5a34', '#4a3a5a', '#3f5a40', '#9a7a4a'][Math.floor(rand(a + b * 3, i + 4) * 6)]} />; })}</group>)}</group>)}
    <B s={[1.9, 0.06, 0.9]} p={[0, 0.78, 0.15]} c="#7d5535" o={0.01} />{[-0.85, 0.85].map((x) => <B key={x} s={[0.08, 0.76, 0.8]} p={[x, 0.38, 0.15]} c="#5f3f28" />)}<Part shape={{ s: 'cyl', rt: 0.02, rb: 0.08, h: 0.36 }} p={[0.65, 0.98, -0.05]} color="#c9a04a" /><Part shape={{ s: 'cone', r: 0.17, h: 0.18 }} p={[0.65, 1.22, -0.05]} color="#3f8a5a" />
  </group>
);
/** Indoor pool: water y 0, bottom y -2.2, 8 m long on z. */
export const Pool: React.FC<{ f: number; light?: number }> = ({ f, light = 1 }) => (
  <group><Bg c="#04141c" amb={0.3 + 0.2 * light} ac="#7fd0e0" /><Lamp p={[0, 3, 2]} c="#c8f4ff" i={4 * light} d={9} shadow /><Lamp p={[0, -1.6, -2.5]} c="#4fe0f0" i={3 * light} d={7} />
    <B s={[5, 0.1, 10]} p={[0, -2.25, 0]} c="#2f9ab0" />{Array.from({ length: 9 }, (_, i) => <B key={i} s={[5, 0.01, 0.03]} p={[0, -2.19, -4.5 + i * 1.1]} c="#1f7a90" />)}{[-1.2, 1.2].map((x) => <B key={x} s={[0.2, 0.012, 9]} p={[x, -2.19, 0]} c="#174a60" />)}
    {[-1, 1].map((s) => <group key={s}><B s={[0.1, 2.3, 10]} p={[s * 2.5, -1.1, 0]} c="#3fb0c4" /><B s={[1.6, 0.14, 12]} p={[s * 3.3, 0.02, 0]} c="#c8d4d0" /><B s={[5, 2.3, 0.1]} p={[0, -1.1, s * 5]} c="#3fb0c4" /><B s={[8, 0.14, 1.6]} p={[0, 0.02, s * 5.8]} c="#c8d4d0" /></group>)}<B s={[9, 4, 0.1]} p={[0, 2, -6.6]} c="#24505c" />
    <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[5, 10]} /><meshBasicMaterial color="#58d0e4" transparent opacity={0.2} depthWrite={false} /></mesh>{Array.from({ length: 30 }, (_, i) => <B key={i} s={[0.3 + rand(1, i) * 0.7, 0.003, 0.02]} p={[(rand(2, i) - 0.5) * 4.2 + Math.sin(f * 0.05 + i) * 0.15, 0, (rand(3, i) - 0.5) * 9]} r={[0, rand(4, i) - 0.5, 0]} c="#d8fbff" />)}
  </group>
);
/** Moon surface. */
export const Moon: React.FC = () => (
  <group><Bg c="#020206" amb={0.12} ac="#8090b0" /><directionalLight position={[-6, 4, 3]} intensity={2.4} color="#f4f2ff" castShadow /><B s={[80, 0.1, 80]} p={[0, -0.05, -20]} c="#8d8f98" />
    {Array.from({ length: 22 }, (_, i) => { const x = (rand(1, i) - 0.5) * 26, z = 2 - rand(2, i) * 26, r = 0.4 + rand(3, i) * 1.4; return Math.abs(x) < 1.6 + r ? null : <group key={i} position={[x, 0, z]}><Part shape={{ s: 'torus', r, tube: 0.13 * r, arc: 6.3 }} r={[Math.PI / 2, 0, 0]} color="#9a9ca6" outline={0} /><Part shape={{ s: 'cyl', rt: r * 0.95, rb: r * 0.95, h: 0.02 }} color="#5a5c66" outline={0} /></group>; })}
    {Array.from({ length: 26 }, (_, i) => { const x = (rand(5, i) - 0.5) * 20; return Math.abs(x) < 1.3 ? null : <Part key={i} shape={{ s: 'sphere', r: 0.08 + rand(6, i) * 0.3 }} p={[x, 0.05, 2 - rand(7, i) * 16]} sc={[1.3, 0.8, 1]} color="#777984" outline={0.02} />; })}
    {Array.from({ length: 9 }, (_, i) => <Part key={i} shape={{ s: 'sphere', r: 5 }} p={[-28 + i * 7, -2.4, -38]} sc={[1.3, 0.8 + rand(8, i) * 0.6, 1]} color="#6a6c78" outline={0} />)}
  </group>
);
/** Short-haired brown dog, nose to +z, back at y 0.5. */
export const Dog: React.FC<{ f: number; bark?: number; wag?: number; up?: number; position?: V3; rotation?: V3 }> = ({ f, bark = 0, wag = 0, up = 0, position, rotation }) => (
  <group position={position} rotation={rotation}><Part shape={{ s: 'capsule', r: 0.14, len: 0.36 }} p={[0, 0.42, 0]} r={[Math.PI / 2, 0, 0]} color="#b8783e" />{[-1, 1].map((s) => [-0.2, 0.2].map((z) => <Limb key={`${s}${z}`} a={[s * 0.08, 0.4, z]} b={[s * 0.09, 0.03, z + 0.02]} r={0.042} color="#b8783e" />))}
    <Limb a={[0, 0.5, -0.3]} b={[Math.sin(f * 0.9) * 0.16 * wag, 0.72, -0.44]} r={0.032} color="#b8783e" /><Limb a={[0, 0.48, 0.24]} b={[0, 0.66, 0.36]} r={0.09} color="#b8783e" />
    <group position={[0, 0.74, 0.4]} rotation={[-0.15 - up * 0.35 - bark * 0.25, 0, 0]}><Part shape={{ s: 'sphere', r: 0.135 }} color="#b8783e" /><Part shape={{ s: 'capsule', r: 0.062, len: 0.09 }} p={[0, -0.02, 0.15]} r={[Math.PI / 2, 0, 0]} color="#e6c79a" /><Part shape={{ s: 'capsule', r: 0.045, len: 0.08 }} p={[0, -0.075 - bark * 0.05, 0.12]} r={[Math.PI / 2 + bark * 0.5, 0, 0]} color="#8a3038" /><Part shape={{ s: 'sphere', r: 0.03 }} p={[0, 0.02, 0.255]} color="#17131a" />{[-1, 1].map((s) => <group key={s}><Part shape={{ s: 'sphere', r: 0.024 }} p={[s * 0.06, 0.05, 0.115]} color="#120d10" outline={0} /><Part shape={{ s: 'sphere', r: 0.007 }} p={[s * 0.056, 0.06, 0.137]} color="#fff" outline={0} /><Part shape={{ s: 'capsule', r: 0.04, len: 0.1 }} p={[s * 0.125, 0.04 + bark * 0.03, -0.01]} r={[0, 0, s * 0.5]} color="#7a4a26" /></group>)}</group>
    <Part shape={{ s: 'torus', r: 0.095, tube: 0.018, arc: 6.3 }} p={[0, 0.6, 0.32]} r={[1.0, 0, 0]} color="#d8323c" />
  </group>
);
/** Sofa facing +z with its seat top at y 0.45. */
export const Sofa: React.FC<{ position?: V3; rotation?: V3; c?: string; w?: number }> = ({ position, rotation, c = '#4f7a6a', w = 1.9 }) => <group position={position} rotation={rotation}><B s={[w, 0.45, 0.75]} p={[0, 0.225, 0]} c={c} o={0.012} /><B s={[w, 0.6, 0.2]} p={[0, 0.7, -0.36]} c={c} o={0.012} />{[-1, 1].map((s) => <B key={s} s={[0.2, 0.62, 0.85]} p={[s * (w / 2 + 0.08), 0.31, 0]} c={c} o={0.02} />)}</group>;
/** Open book lying on a table; k picks the page text. */
export const Pages: React.FC<{ k: string; text: string[]; p?: V3; r?: V3; cover?: boolean }> = ({ k, text, p, r, cover }) => <group position={p} rotation={r}>{cover ? <><B s={[0.36, 0.05, 0.48]} c="#6a2028" o={0.02} /><Board k={`bk${k}`} w={0.32} h={0.44} p={[0, 0.027, 0]} r={[-Math.PI / 2, 0, 0]} draw={(c, W, H) => { c.strokeStyle = '#d8b04a'; c.lineWidth = 8; c.strokeRect(20, 20, W - 40, H - 40); c.fillStyle = '#e8c868'; c.font = 'bold 110px sans-serif'; text.forEach((t, i) => c.fillText(t, W / 2, H * 0.42 + i * 130)); }} /></>
  : <>{[-1, 1].map((s) => <B key={s} s={[0.34, 0.035, 0.46]} p={[s * 0.17, 0, 0]} r={[0, 0, s * 0.05]} c="#efe4c8" o={0.02} />)}<Board k={`bk${k}`} w={0.3} h={0.42} p={[0.17, 0.03, 0]} r={[-Math.PI / 2, 0.05, 0]} glow={false} draw={(c, W, H) => { c.fillStyle = '#2a1a14'; c.font = 'bold 72px sans-serif'; text.forEach((t, i) => c.fillText(t, W / 2, H * 0.4 + i * 100)); }} /><Board k="bkfill" w={0.3} h={0.42} p={[-0.17, 0.03, 0]} r={[-Math.PI / 2, -0.05, 0]} glow={false} draw={(c, W, H) => { c.fillStyle = 'rgba(60,40,30,.55)'; for (let i = 0; i < 13; i++) c.fillRect(50, 60 + i * 48, W - 100 - rand(3, i) * 120, 9); }} /></>}</group>;
