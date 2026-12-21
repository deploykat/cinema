import React from 'react';
import { Part, Limb, Arm, V3 } from '../engine/toon';
import { Face, FaceState } from './Face';

export interface AdultPose extends FaceState {
  headYaw: number; headPitch: number; headRoll: number;
  lean?: number;                 // bend at the hips
  hands?: { l?: V3; r?: V3 };    // torso space; default hanging
}
interface Look { shirt: string; pants: string; hair: string; skin: string; bob: boolean }
const MOM: Look = { shirt: '#f5c84a', pants: '#3b3f5c', hair: '#5a3524', skin: '#f3c29b', bob: true };
const DAD: Look = { shirt: '#5b84b8', pants: '#4a4652', hair: '#231a18', skin: '#e8b48a', bob: false };
const R = 0.3;

type AdultProps = { pose: AdultPose; position?: V3; rotation?: V3; scale?: number };
/** Standing adult, origin at feet, facing +z. expr 'creepy' = the thing wearing them. */
const Adult: React.FC<AdultProps & { look: Look }> = ({ pose, position, rotation, scale = 1, look: { shirt: SHIRT, pants: PANTS, hair: HAIR, skin: SKIN, bob } }) => (
  <group position={position} rotation={rotation} scale={scale}>
    {[-1, 1].map((s) => <Limb key={s} a={[s * 0.1, 0.05, 0]} b={[s * 0.1, 0.78, 0]} r={0.08} color={PANTS} />)}
    <group position={[0, 0.8, 0]} rotation={[pose.lean ?? 0, 0, 0]}>
      <Part shape={{ s: 'capsule', r: 0.2, len: 0.4 }} p={[0, 0.3, 0]} sc={[1.05, 1, 0.75]} color={SHIRT} />
      {([[-1, pose.hands?.l], [1, pose.hands?.r]] as [number, V3 | undefined][]).map(([s, h]) => (
        <Arm key={s} from={[s * 0.23, 0.55, 0]} hand={h ?? [s * 0.26, -0.05, 0.06]} bend={[s * 0.04, h ? -0.08 : 0, -0.02]} r={0.06} sleeve={SHIRT} fore={bob ? SKIN : SHIRT} skin={SKIN} />
      ))}
      <group position={[0, 0.66, 0]} rotation={[pose.headPitch, pose.headYaw, pose.headRoll]}>
        <Part shape={{ s: 'cyl', rt: 0.06, rb: 0.07, h: 0.14 }} p={[0, 0.03, 0]} color={SKIN} />
        <group position={[0, R + 0.06, 0]}>
          <Part shape={{ s: 'sphere', r: R }} sc={[0.98, 1.05, 1]} color={SKIN} outline={0.025} />
          {/* bob: cap over top/back + side curtains to shoulder line */}
          <Part shape={{ s: 'cap', r: R * 1.12, theta: bob ? 1.45 : 1.3 }} p={[0, 0.0, -0.03]} r={[-0.6, 0, 0]} color={HAIR} outline={0.02} />
          {bob && [-1, 1].map((s) => (
            <Part key={s} shape={{ s: 'capsule', r: R * 0.32, len: R * 0.9 }} p={[s * R * 0.82, -R * 0.35, -R * 0.15]} r={[0.1, 0, s * 0.12]} sc={[0.8, 1, 1.2]} color={HAIR} />
          ))}
          {bob && <Part shape={{ s: 'capsule', r: R * 0.5, len: R * 0.5 }} p={[0, -R * 0.4, -R * 0.55]} sc={[1.6, 1, 0.7]} color={HAIR} />}
          {!bob && [-1, 1].map((s) => <Part key={s} shape={{ s: 'sphere', r: 0.055 }} p={[s * R * 0.97, 0, 0]} sc={[0.5, 1, 0.8]} color={SKIN} outline={0} />)}
          {!bob && <Part shape={{ s: 'capsule', r: 0.022, len: 0.12 }} p={[0, -R * 0.2, R * 0.95]} r={[0, 0, Math.PI / 2]} color={HAIR} outline={0} />}
          <Face {...pose} R={R} skin={SKIN} lashes={bob} />
        </group>
      </group>
    </group>
  </group>
);

export const Mom: React.FC<AdultProps> = (p) => <Adult {...p} look={MOM} />;
export const Dad: React.FC<AdultProps> = (p) => <Adult {...p} look={DAD} />;
