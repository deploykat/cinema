import React from 'react';
import { Part, Limb, Arm, V3 } from '../engine/toon';
import { Face, FaceState } from './Face';
import { Claw, DEAD_SKIN, jawStretch, lerpColor } from './WrongFace';

export interface KidPose extends FaceState {
  headYaw: number; headPitch: number; headRoll?: number;
  shiver?: number;    // small x offset in metres
  consoleGlow?: number; // 0..1 handheld/phone screen light
  phone?: boolean;    // holding phone instead of console
  body?: 'sit' | 'stand'; // default sit. Lying = 'stand' rotated by the caller
  walk?: number;      // stand: stride phase in radians
  hands?: { l: V3; r: V3 }; // free hands (torso space); omit when sitting to hold the console/phone
}
const LIVE_SKIN = '#f6cba4', PJ = '#6cc26b', PJ_DARK = '#3f8f47', SPIKE = '#f29a3a', HAIR = '#2a1c18';
const R = 0.36;

/** ต้น — 10 y/o in dinosaur pyjamas, facing +z. Origin: sit = seat contact under hips, stand = floor. */
export const Kid: React.FC<{ pose: KidPose; position?: V3; rotation?: V3; scale?: number }> = ({ pose, position, rotation, scale = 1 }) => {
  const sh = pose.shiver ?? 0, glow = pose.consoleGlow ?? 0;
  const thing = pose.expr === 'creepy', neck = thing ? pose.neck ?? 0.08 : 0, SKIN = thing ? lerpColor(LIVE_SKIN, DEAD_SKIN, pose.wrong ?? 1) : LIVE_SKIN;
  const stand = pose.body === 'stand';
  const st = Math.sin(pose.walk ?? 0) * (pose.walk === undefined ? 0 : 1);
  const hands = pose.hands ?? (stand ? { l: [-0.29, 0.1, 0.05 - st * 0.12] as V3, r: [0.29, 0.1, 0.05 + st * 0.12] as V3 } : undefined);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group position={[sh, stand ? 0.44 + Math.abs(st) * 0.02 : 0, 0]}>
        {/* torso */}
        <Part shape={{ s: 'capsule', r: 0.2, len: 0.22 }} p={[0, 0.3, 0]} sc={[1.05, 1, 0.9]} color={PJ} />
        {[[0.07, 0.35, 0.17], [-0.09, 0.22, 0.17], [0.1, 0.16, 0.15]].map((q, i) => (
          <Part key={i} shape={{ s: 'sphere', r: 0.04 }} p={q as [number, number, number]} sc={[1, 1, 0.4]} color={PJ_DARK} outline={0} />
        ))}
        {/* dino spikes down the back */}
        {[0.5, 0.38, 0.26, 0.14].map((y, i) => (
          <Part key={i} shape={{ s: 'cone', r: 0.05, h: 0.1 }} p={[0, y, -0.19]} r={[-1.3, 0, 0]} color={SPIKE} />
        ))}
        {stand && [-1, 1].map((s) => (
          <group key={s}>
            <Limb a={[s * 0.1, 0.1, 0]} b={[s * 0.11, -0.34, s * st * 0.2]} r={0.085} color={PJ} />
            <Part shape={{ s: 'sphere', r: 0.08 }} p={[s * 0.11, -0.39, s * st * 0.2 + 0.05]} sc={[1, 0.65, 1.4]} color={PJ_DARK} />
          </group>
        ))}
        {!stand && [-1, 1].map((s) => (
          <group key={s}>
            <Limb a={[s * 0.1, 0.08, 0.02]} b={[s * 0.11, 0.08, 0.34]} r={0.085} color={PJ} />
            <Limb a={[s * 0.11, 0.08, 0.36]} b={[s * 0.12, -0.26, 0.4]} r={0.075} color={PJ} />
            <Part shape={{ s: 'sphere', r: 0.08 }} p={[s * 0.12, -0.33, 0.45]} sc={[1, 0.7, 1.4]} color={PJ_DARK} />
          </group>
        ))}
        {hands && ([[-1, hands.l], [1, hands.r]] as [number, V3][]).map(([s, h]) => (
          <Arm key={s} from={[s * 0.22, 0.44, 0]} hand={h} bend={[s * 0.05, -0.03, -0.02]} r={0.065} sleeve={PJ} skin={SKIN} />
        ))}
        {/* arms to the handheld */}
        {!hands && [-1, 1].map((s) => (
          <group key={s}>
            <Limb a={[s * 0.22, 0.44, 0]} b={[s * 0.24, 0.26, 0.14]} r={0.065} color={PJ} />
            <Limb a={[s * 0.24, 0.26, 0.14]} b={[s * 0.12, 0.3, 0.33]} r={0.06} color={PJ} />
            <Part shape={{ s: 'sphere', r: 0.06 }} p={[s * 0.11, 0.31, 0.36]} color={SKIN} />
          </group>
        ))}
        {hands ? null : pose.phone ? (
          <group position={[0, 0.36, 0.37]} rotation={[-0.9, 0, 0]}>
            <Part shape={{ s: 'box', w: 0.1, h: 0.19, d: 0.015 }} color="#1d1d24" outline={0.08} />
            <Part shape={{ s: 'box', w: 0.088, h: 0.17, d: 0.002 }} p={[0, 0, 0.009]} color="#9fd3ff" emissive="#bfe4ff" ei={glow * 2.2} outline={0} />
            <pointLight color="#a8d8ff" intensity={glow * 1.6} distance={1.6} decay={1.4} position={[0, 0.05, 0.12]} />
          </group>
        ) : (
          <group position={[0, 0.31, 0.38]} rotation={[-0.75, 0, 0]}>
            <Part shape={{ s: 'box', w: 0.3, h: 0.13, d: 0.035 }} color="#e8453c" outline={0.06} />
            <Part shape={{ s: 'box', w: 0.13, h: 0.09, d: 0.004 }} p={[0, 0, 0.019]} color="#7fe0b0" emissive="#9effc8" ei={glow * 1.8} outline={0} />
            <pointLight color="#8affc0" intensity={glow * 0.8} distance={1.2} decay={1.6} position={[0, 0.05, 0.1]} />
          </group>
        )}
        {neck > 0 && <Limb a={[0, 0.55, 0.02]} b={[0, 0.64 + neck, 0.02]} r={0.05} color={SKIN} outline={0.08} />}
        {/* head */}
        <group position={[0, 0.6 + neck, 0.02]} rotation={[pose.headPitch, pose.headYaw, pose.headRoll ?? 0]}>
          <Part shape={{ s: 'cyl', rt: 0.07, rb: 0.08, h: 0.12 }} p={[0, 0.02, 0]} color={SKIN} outline={0.04} />
          <group position={[0, R + 0.02, 0]}><group {...(thing ? jawStretch(R, pose.jaw) : {})}>
            <Part shape={{ s: 'sphere', r: R }} sc={[1.04, 0.96, 1]} color={SKIN} outline={0.025} />
            {[-1, 1].map((s) => <Part key={s} shape={{ s: 'sphere', r: 0.06 }} p={[s * R * 0.97, -0.02, 0]} sc={[0.5, 1, 0.8]} color={SKIN} outline={0} />)}
            {/* hair: cap + spikes */}
            <Part shape={{ s: 'cap', r: R * 1.1, theta: 1.25 }} p={[0, 0.0, -0.02]} r={[-0.55, 0, 0]} color={HAIR} outline={0.02} />
            {[[-0.16, 0.3, 0.22, 0.5], [0.02, 0.36, 0.24, 0.2], [0.18, 0.3, 0.2, -0.4], [0.1, 0.38, 0.0, -0.2], [-0.12, 0.37, 0.02, 0.3]].map(([x, y, z, rz], i) => (
              <Part key={i} shape={{ s: 'cone', r: 0.07, h: 0.16 }} p={[x, y, z]} r={[0.5, 0, rz]} color={HAIR} />
            ))}
            <group position={[0, -0.02, 0.02]}>
              <Face {...pose} R={R} />
            </group>
          </group></group>
        </group>
      </group>
    </group>
  );
};
