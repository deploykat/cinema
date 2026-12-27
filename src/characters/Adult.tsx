import React from 'react';
import * as THREE from 'three';
import { Part, Limb, Arm, V3 } from '../engine/toon';
import { Face, FaceState } from './Face';
import { NECK, Robe, STONE_HEAD, Shroud, StoneFace } from './StoneFace';
import { Claw, DEAD_SKIN, jawStretch, lerpColor } from './WrongFace';

export interface AdultPose extends FaceState {
  headYaw: number; headPitch: number; headRoll: number;
  walk?: number;                 // stride phase in radians
  lean?: number;                 // bend at the hips
  hands?: { l?: V3; r?: V3 };    // torso space; default hanging
}
export interface Look { shirt: string; pants: string; hair: string; skin: string; bob: boolean; stache?: boolean; hat?: string; suit?: boolean; helmet?: boolean; tail?: boolean; skirt?: string; stone?: boolean; curls?: boolean; straps?: boolean; hood?: string; beard?: boolean }
const MOM: Look = { shirt: '#f5c84a', pants: '#3b3f5c', hair: '#5a3524', skin: '#f3c29b', bob: true };
const DAD: Look = { shirt: '#5b84b8', pants: '#4a4652', hair: '#231a18', skin: '#e8b48a', bob: false, stache: true };
/** Nobody we know: the one outside the window. */
const STRANGER: Look = { shirt: '#17151d', pants: '#0f0e14', hair: '#08070a', skin: DEAD_SKIN, bob: true };
const R = 0.3;
const HELMET = new THREE.MeshToonMaterial({ color: '#dfe4ec', side: THREE.DoubleSide });
const dead = (l: Look, w: number): Look => ({ ...l, skin: lerpColor(l.skin, DEAD_SKIN, w), hair: lerpColor(l.hair, '#1a1112', w), shirt: lerpColor(l.shirt, '#2a2622', w * 0.4) });
/** Wet strands hanging over a dead face. [x, z, length, tilt] in head radii. */
const STRANDS = [[-0.78, 0.62, 1.9, 0.1], [-0.7, 0.74, 1.35, -0.03], [0.76, 0.68, 1.6, 0.05], [0.84, 0.52, 2.0, -0.1]];

/** Messy dark curls: [x, y, z, size] in head radii. */
const CURLS: [number, number, number, number][] = Array.from({ length: 40 }, (_, i) => { const a = i * 2.4, k = i / 40, y = 1.04 - k * 1.05, r = Math.sqrt(Math.max(0, 1.1 - y * y)), z = Math.sin(a) * r, front = z > 0.25; return [Math.cos(a) * r * (front ? 0.95 : 1), front ? Math.max(y, 0.68) : y, front ? z * 0.8 : z, (front ? 0.62 : 0.8) + ((i * 7) % 5) * 0.07]; });

type AdultProps = { pose: AdultPose; position?: V3; rotation?: V3; scale?: number };
/** Standing adult, origin at feet, facing +z. expr 'creepy' = the thing wearing them. */
export const Person: React.FC<AdultProps & { look: Look }> = ({ pose, position, rotation, scale = 1, look }) => {
  const thing = pose.expr === 'creepy', wrong = pose.wrong ?? 1, long = thing || !!look.stone, neck = thing ? pose.neck ?? 0.12 : look.stone ? NECK : 0;
  const { shirt: SHIRT, pants: PANTS, hair: HAIR, skin: SKIN, bob } = thing ? dead(look, wrong) : look;
  return (
  <group position={position} rotation={rotation} scale={scale}>
    {[-1, 1].map((s) => <Limb key={s} a={[s * 0.1, 0.05, pose.walk === undefined ? 0 : s * Math.sin(pose.walk) * 0.22]} b={[s * 0.1, 0.78, 0]} r={look.suit ? 0.11 : 0.08} color={PANTS} />)}
    {look.stone && look.bob && <Robe color={look.skirt!} />}
    {look.skirt && !look.stone && <Part shape={{ s: 'cyl', rt: 0.17, rb: 0.31, h: 0.72 }} p={[0, 0.52, 0]} color={look.skirt} />}
    <group position={[0, 0.8, 0]} rotation={[pose.lean ?? 0, 0, 0]}>
      <Part shape={{ s: 'capsule', r: 0.2, len: 0.4 }} p={[0, 0.3, 0]} sc={[1.05, 1, 0.75]} color={SHIRT} />
      {!long && ([[-1, pose.hands?.l], [1, pose.hands?.r]] as [number, V3 | undefined][]).map(([s, h]) => (
        <Arm key={s} from={[s * 0.23, 0.55, 0]} hand={h ?? [s * 0.26, -0.05, 0.06]} bend={[s * 0.04, h ? -0.08 : 0, -0.02]} r={look.suit ? 0.085 : 0.06} sleeve={SHIRT} fore={bob && !look.suit ? SKIN : SHIRT} skin={look.suit ? '#d8dce4' : SKIN} />
      ))}
      {look.straps && <>{[-1, 1].map((k) => <Limb key={k} a={[k * 0.15, 0.55, 0.1]} b={[k * -0.02, 0.24, 0.165]} r={0.018} color="#8a7a66" outline={0.2} />)}<Part shape={{ s: 'cyl', rt: 0.2, rb: 0.205, h: 0.05 }} p={[0, 0.13, 0]} sc={[1.05, 1, 0.78]} color="#8a7a66" /><Part shape={{ s: 'box', w: 0.09, h: 0.07, d: 0.03 }} p={[0, 0.13, 0.165]} color="#c9a45a" /></>}
      {look.suit && <><Part shape={{ s: 'box', w: 0.42, h: 0.5, d: 0.2 }} p={[0, 0.36, -0.24]} color="#c3c9d4" /><Part shape={{ s: 'box', w: 0.2, h: 0.13, d: 0.06 }} p={[0, 0.32, 0.17]} color="#8b94a6" /><Part shape={{ s: 'sphere', r: 0.018 }} p={[-0.05, 0.34, 0.205]} color="#ff5a4a" emissive="#ff5a4a" ei={1} outline={0} /></>}
      {/* the thing's and the statues' arms reach its knees */}
      {long && ([[-1, pose.hands?.l], [1, pose.hands?.r]] as [number, V3 | undefined][]).map(([s, h]) => {
        const to: V3 = h ?? [s * 0.27, -0.38, 0.05], el: V3 = [(s * 0.22 + to[0]) / 2 + s * 0.06, (0.55 + to[1]) / 2, to[2] / 2 - 0.03];
        return (
          <group key={s}>
            <Limb a={[s * 0.22, 0.55, 0]} b={el} r={0.05} color={SHIRT} />
            <Limb a={el} b={to} r={0.028} color={SKIN} outline={0.12} />
            <group position={to} rotation={h ? [0, 0, Math.PI] : [0.1, 0, s * 0.05]}><Claw skin={SKIN} s={1.15} curl={h ? 0.1 : 0.45} /></group>
          </group>
        );
      })}
      {neck > 0 && <Limb a={[0, 0.6, 0]} b={[0, 0.7 + neck, 0]} r={0.045} color={SKIN} outline={0.08} />}
      <group position={[0, 0.66 + neck, 0]} rotation={[pose.headPitch, pose.headYaw, pose.headRoll]}>
        <Part shape={{ s: 'cyl', rt: look.stone ? 0.085 : 0.06, rb: look.stone ? 0.12 : 0.07, h: look.stone ? 0.24 : 0.14 }} p={[0, 0.03, 0]} color={SKIN} />
        <group position={[0, R + 0.06, 0]}><group {...(thing ? jawStretch(R, pose.jaw) : look.stone ? STONE_HEAD : {})}>
          <Part shape={{ s: 'sphere', r: R }} sc={[0.98, 1.05, 1]} color={SKIN} outline={0.025} />
          {/* bob: cap over top/back + side curtains to shoulder line */}
          {look.stone && bob ? <Shroud R={R} color={HAIR} /> : <Part shape={{ s: 'cap', r: R * 1.12, theta: bob ? 1.45 : 1.3 }} p={[0, 0.0, -0.03]} r={[-0.6, 0, 0]} color={HAIR} outline={0.02} />}
          {bob && !look.stone && [-1, 1].map((s) => (
            <Part key={s} shape={{ s: 'capsule', r: R * 0.32, len: R * 0.9 }} p={[s * R * 0.82, -R * 0.35, -R * 0.15]} r={[0.1, 0, s * 0.12]} sc={[0.8, 1, 1.2]} color={HAIR} />
          ))}
          {bob && !look.stone && <Part shape={{ s: 'capsule', r: R * 0.5, len: R * 0.5 }} p={[0, -R * 0.4, -R * 0.55]} sc={[1.6, 1, 0.7]} color={HAIR} />}
          {!bob && [-1, 1].map((s) => <Part key={s} shape={{ s: 'sphere', r: 0.055 }} p={[s * R * 0.97, 0, 0]} sc={[0.5, 1, 0.8]} color={SKIN} outline={0} />)}
          {look.stache && <Part shape={{ s: 'capsule', r: 0.022, len: 0.12 }} p={[0, -R * 0.2, R * 0.95]} r={[0, 0, Math.PI / 2]} color={HAIR} outline={0} />}
          {thing && wrong > 0.3 && bob && STRANDS.map(([x, z, l, t], i) => (
            <Limb key={i} a={[x * R, R * 0.62, z * R * 0.8]} b={[x * R * 1.06 + t * 0.1, R * 0.62 - l * R, z * R * 1.12]} r={0.012 + (i % 3) * 0.004} color={HAIR} outline={0} />
          ))}
          {look.hat && <><Part shape={{ s: 'cyl', rt: R * 1.02, rb: R * 0.98, h: 0.15 }} p={[0, R * 0.86, -0.03]} r={[-0.12, 0, 0]} color={look.hat} outline={0.03} /><Part shape={{ s: 'cyl', rt: R * 0.8, rb: R * 0.8, h: 0.02 }} p={[0, R * 0.68, R * 0.62]} r={[0.2, 0, 0]} color="#17151d" outline={0} /></>}
          {look.helmet && <>
            <Part shape={{ s: 'cap', r: R * 1.5, theta: 1.5 }} r={[-1.9, 0, 0]} color="#e4e8ef" outline={0.015} mat={HELMET} />
            <Part shape={{ s: 'torus', r: R * 1.46, tube: 0.03, arc: Math.PI * 2 }} p={[0, 0, 0.02]} r={[-0.3, 0, 0]} color="#c3c9d4" outline={0} />
            <mesh renderOrder={5}><sphereGeometry args={[R * 1.47, 32, 24]} /><meshBasicMaterial color="#bfe0ff" transparent opacity={0.09} depthWrite={false} /></mesh>
          </>}
          {look.tail && <><Part shape={{ s: 'sphere', r: 0.085 }} p={[0, R * 0.75, -R * 1.02]} color="#e2604f" /><Part shape={{ s: 'capsule', r: 0.085, len: 0.26 }} p={[0, R * 0.05, -R * 1.3]} r={[0.25, 0, 0]} color={HAIR} /></>}
          {look.stone ? <StoneFace R={R} look={pose.look} mouth={pose.mouth} /> : <Face {...pose} R={R} lashes={bob || look.tail} skin={lerpColor(SKIN, '#8a4a3c', 0.35)} />}
          {look.curls && CURLS.map(([x, y, z, r], i) => <Part key={i} shape={{ s: 'sphere', r: 0.1 }} p={[x * R, y * R, z * R]} sc={r} color={HAIR} outline={0.05} />)}
          {look.beard && [-3, -2, -1, 0, 1, 2, 3].map((k) => <Part key={k} shape={{ s: 'sphere', r: 0.075 }} p={[k * R * 0.24, -R * (0.86 - k * k * 0.05), R * (0.72 - k * k * 0.05)]} sc={[1, 1.35, 0.8]} color={HAIR} outline={0.05} />)}
          {look.hood && <><Part shape={{ s: 'cap', r: R * 1.24, theta: 1.55 }} p={[0, 0.01, -0.05]} r={[-0.75, 0, 0]} color={look.hood} outline={0.02} /><Part shape={{ s: 'cyl', rt: R * 0.95, rb: R * 1.35, h: R * 1.1 }} p={[0, -R * 0.95, -R * 0.45]} color={look.hood} outline={0.02} /></>}
        </group></group>
      </group>
    </group>
  </group>
  );
};

export const Mom: React.FC<AdultProps> = (p) => <Person {...p} look={MOM} />;
export const Dad: React.FC<AdultProps> = (p) => <Person {...p} look={DAD} />;
export const Stranger: React.FC<AdultProps> = (p) => <Person {...p} look={STRANGER} />;
