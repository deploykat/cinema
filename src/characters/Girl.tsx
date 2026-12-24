import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Arm, Limb, Part, V3, toonMat } from '../engine/toon';
import { Face, FaceState } from './Face';
import { InsideFace } from './InsideFace';
import { Claw, WrongFace } from './WrongFace';

const R = 0.27, SKIN = '#f4d3bd', GOWN = '#e9e6f2', HAIR = '#2a2338', PALE = '#c9c2cc', WET = '#9c8784';
const FLESH = new THREE.MeshToonMaterial({ color: '#7d1a24', side: THREE.BackSide });
export interface GirlPose extends FaceState { headYaw?: number; headPitch?: number; headRoll?: number; hands?: { l?: V3; r?: V3 }; sit?: boolean; seam?: number; open?: number; claws?: boolean; t?: number;
  copy?: boolean;   // the smile stops moving: lidless, too many teeth
  out?: number;     // 0..1 how far the thing inside has come out; more = its neck keeps stretching
  jaw?: number }

/** Half of the head: x < 0 for s = -1. Hinged at the back, swings out like a door. */
const Half: React.FC<{ s: number; a: number }> = ({ s, a }) => {
  const g = useMemo(() => new THREE.SphereGeometry(R, 24, 28, s < 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI), [s]);
  return (
    <group position={[0, 0, -R * 0.75]} rotation={[0, s * a, 0]}><group position={[0, 0, R * 0.75]}>
      <mesh geometry={g} material={toonMat(PALE)} />
      <mesh geometry={g} material={FLESH} scale={0.995} />
      <group position={[s * R * 0.36, R * 0.08, R * 0.8]} rotation={[0, s * 0.32, 0]}>
        <Part shape={{ s: 'sphere', r: R * 0.22 }} sc={[1, 1.12, 0.55]} color="#ffffff" outline={0.12} />
        <Part shape={{ s: 'sphere', r: R * 0.13 }} p={[0, 0, R * 0.1]} sc={[1, 1, 0.5]} color="#1a1420" outline={0} />
      </group>
      <Part shape={{ s: 'sphere', r: R * 0.12 }} p={[s * R * 0.55, -R * 0.2, R * 0.79]} sc={[1, 0.6, 0.3]} color="#e07f8a" outline={0} />
      {/* teeth down the split edge, pointing across the gap */}
      {Array.from({ length: 11 }, (_, i) => { const th = -1.15 + i * 0.23; return <Part key={i} shape={{ s: 'cone', r: 0.017, h: 0.075 + (i % 3) * 0.018 }} p={[-s * 0.028, Math.sin(th) * R * 0.97, Math.cos(th) * R * 0.95]} r={[0, 0, s * Math.PI / 2]} color="#efe6cf" outline={0.08} />; })}
      {/* fingers from inside, holding the edge */}
      {[0.62, 0.3, -0.02, -0.34].map((th, i) => { const g = Math.min(1, a * 6), y = Math.sin(th) * R, z = Math.cos(th) * R, l = (0.1 + (i % 2) * 0.02) * g, k: V3 = [s * l * 0.45, y + 0.012, z * 1.09], e: V3 = [s * l, y - 0.012, z * 1.0]; return g > 0.05 && <group key={i}>
        <Limb a={[-s * 0.05, y * 0.9, z * 0.8]} b={k} r={0.0125} color={WET} outline={0.3} /><Limb a={k} b={e} r={0.0105} color={WET} outline={0.3} /><Part shape={{ s: 'sphere', r: 0.0135 }} p={e} color="#0c070d" outline={0} /></group>; })}
    </group></group>
  );
};
/** Little girl in a nightgown, origin at the floor, facing +z. open 0..1 = her face is a pair of doors. */
export const Girl: React.FC<{ pose: GirlPose; position?: V3; rotation?: V3; scale?: number }> = ({ pose, position, rotation, scale = 1 }) => {
  const open = pose.open ?? 0, seam = pose.seam ?? 0, t = pose.t ?? 0;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {!pose.sit && [-1, 1].map((s) => <Limb key={s} a={[s * 0.07, 0.04, 0.02]} b={[s * 0.07, 0.3, 0]} r={0.045} color={SKIN} />)}
      {pose.sit && [-1, 1].map((s) => <Limb key={s} a={[s * 0.08, 0.24, 0.3]} b={[s * 0.08, 0.02, 0.33]} r={0.045} color={SKIN} />)}
      <Part shape={{ s: 'cyl', rt: 0.1, rb: pose.sit ? 0.24 : 0.2, h: 0.44 }} p={[0, 0.42, pose.sit ? 0.05 : 0]} color={GOWN} />
      {pose.sit && <Part shape={{ s: 'capsule', r: 0.15, len: 0.12 }} p={[0, 0.26, 0.2]} r={[1.57, 0, 0]} sc={[1.3, 1, 0.8]} color={GOWN} />}
      {([[-1, pose.hands?.l], [1, pose.hands?.r]] as [number, V3 | undefined][]).map(([s, h]) => {
        const to: V3 = h ?? [s * 0.2, 0.36, 0.06];
        return pose.claws
          ? <group key={s}><Limb a={[s * 0.12, 0.58, 0]} b={to} r={0.026} color={PALE} /><group position={to} rotation={[0, 0, Math.PI + s * 0.2]}><Claw s={1.3} curl={0.15} skin={PALE} /></group></group>
          : <Arm key={s} from={[s * 0.12, 0.58, 0]} hand={to} bend={[s * 0.03, -0.02, -0.02]} r={0.042} sleeve={GOWN} skin={SKIN} />;
      })}
      <group position={[0, 0.66, 0]} rotation={[pose.headPitch ?? 0, pose.headYaw ?? 0, pose.headRoll ?? 0]}>
        <Part shape={{ s: 'cyl', rt: 0.045, rb: 0.05, h: 0.1 }} color={SKIN} />
        <group position={[0, R + 0.02, 0]}>
          {/* long hair: cap, back, side curtains */}
          <Part shape={{ s: 'cap', r: R * 1.1, theta: 1.4 }} p={[0, 0.01, -0.03]} r={[-0.55, 0, 0]} color={HAIR} outline={0.02} />
          <Part shape={{ s: 'capsule', r: R * 0.62, len: R * 1.5 }} p={[0, -R * 0.75, -R * 0.55]} sc={[1.5, 1, 0.6]} color={HAIR} />
          {[-1, 1].map((s) => <Part key={s} shape={{ s: 'capsule', r: R * 0.27, len: R * 1.9 }} p={[s * R * (1.0 + open * 0.55), -R * 0.75, R * 0.02]} r={[0, 0, s * 0.04]} color={HAIR} />)}
          {open <= 0 ? <>
            <Part shape={{ s: 'sphere', r: R }} color={pose.copy ? PALE : SKIN} outline={0.025} />
            {pose.copy ? <WrongFace R={R} wrong={0} glow={0.7} /> : <Face {...pose} R={R} lashes />}
            {seam > 0 && Array.from({ length: 14 }, (_, i) => i / 13 <= seam && <Part key={i} shape={{ s: 'sphere', r: 0.008 }} p={[0, Math.sin(1.2 - i * 0.185) * R * 1.005, Math.cos(1.2 - i * 0.185) * R * 1.05]} sc={[0.55, 3.4, 0.5]} color="#2a0a10" outline={0} />)}
          </> : <>
            <Part shape={{ s: 'sphere', r: R * 0.86 }} p={[0, 0, -R * 0.12]} color="#12060a" outline={0} />
            {/* what was wearing her */}
            {(() => {
              const o = pose.out ?? 0, z = R * 0.15 + o * 0.34, y = o * 0.2, sway = Math.sin(t * 0.35) * 0.02 * o, k = 0.5 + 0.5 * Math.min(1, o);
              return o > 0 && <>
                {[-0.05, -0.02, 0.012, 0.045].map((x, i) => <Limb key={i} a={[x * 1.5, -R * 0.45, -R * 0.2]} b={[x + sway, y - R * 0.75 * k, z - R * 0.3]} r={0.026 - (i % 2) * 0.006} color={i % 2 ? '#6d1720' : WET} outline={0.12} />)}
                <group position={[sway, y, z]} rotation={[-0.08, Math.round(Math.sin(t * 1.9)) * 0.05, Math.sin(t * 0.7) * 0.06]} scale={k}><InsideFace R={R * 0.86} jaw={pose.jaw} skin={WET} /></group>
              </>;
            })()}
            {[-1, 1].map((s) => <Half key={s} s={s} a={open * 1.05} />)}
          </>}
        </group>
      </group>
    </group>
  );
};
