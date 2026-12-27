import React from 'react';
import { Part } from '../engine/toon';
import { WrongFace } from './WrongFace';

export type Expr = 'neutral' | 'happy' | 'scared' | 'shock' | 'creepy';
export interface FaceState {
  blink: number;   // 0 open .. 1 closed
  mouth: number;   // 0..1 talking openness
  expr: Expr;
  look?: [number, number]; // pupil offset -1..1
  // expr 'creepy' only: the thing wearing this person
  wrong?: number;  // 0 almost right .. 1 (default) not human
  jaw?: number;    // 0 clenched grin .. 1 gaping, head stretches
  neck?: number;   // extra neck length in metres
  iris?: string; white?: string; // eye colours
  lid?: number;    // heavy eyelids 0..1
  glow?: number;   // how much eyes and teeth show in the dark, 0..1
}
const BROW: Record<Expr, [number, number]> = { // [inner y offset, tilt rad] for the left brow (mirrored)
  neutral: [0, -0.05], happy: [0.02, -0.15], scared: [0.04, 0.4], shock: [0.07, 0.15], creepy: [0, 0],
};
/** Face on the +z side of a head of radius R centred at origin. */
export const Face: React.FC<FaceState & { R: number; lashes?: boolean; skin?: string }> = ({ blink, mouth, expr, look = [0, 0], R, lashes, wrong, jaw, glow, iris, white = '#ffffff', lid = 0, skin = '#eab88e' }) => {
  if (expr === 'creepy') return <WrongFace R={R} wrong={wrong} jaw={jaw} glow={glow} />;
  const z = R * 0.88;
  const ex = R * 0.36, ey = R * 0.08;
  const pupil = expr === 'scared' || expr === 'shock' ? 0.55 : 1;
  const open = Math.max(0.06, 1 - blink) * (expr === 'shock' ? 1.15 : 1);
  const [bi, bt] = BROW[expr];
  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * ex, ey, z - R * 0.08]} rotation={[0, side * 0.32, 0]}>
          <Part shape={{ s: 'sphere', r: R * 0.22 }} sc={[1, 1.12 * open, 0.55]} color={white} outline={0.12} />
          {iris && <Part shape={{ s: 'sphere', r: R * 0.165 }} p={[look[0] * R * 0.08, look[1] * R * 0.06, R * 0.075]} sc={[1, open, 0.5]} color={iris} emissive={iris} ei={0.35} outline={0} />}
          {lid > 0 && <Part shape={{ s: 'cap', r: R * 0.25, theta: Math.round(lid * 40) / 40 * 2.6 }} sc={[1, 1.1, 0.86]} color={skin} outline={0.03} />}
          <Part
            shape={{ s: 'sphere', r: R * (iris ? 0.09 : 0.13) * pupil }}
            p={[look[0] * R * 0.08, look[1] * R * 0.06, R * (iris ? 0.125 : 0.1)]} sc={[1, open, 0.5]}
            color="#1a1420" outline={0}
          />
          <Part shape={{ s: 'sphere', r: R * 0.04 }} p={[look[0] * R * 0.08 + R * 0.05, R * 0.07 * open, R * (iris ? 0.18 : 0.17)]} sc={[1, open, 0.4]} color="#ffffff" emissive="#ffffff" ei={1} outline={0} />
          {/* brow */}
          <Part shape={{ s: 'box', w: R * 0.3, h: R * 0.06, d: R * 0.05 }} p={[0, R * 0.34 + bi * R, R * 0.06]} r={[0, 0, -side * bt]} color="#2a1d1a" outline={0} />
          {lashes && <Part shape={{ s: 'box', w: R * 0.08, h: R * 0.03, d: R * 0.03 }} p={[side * R * 0.2, R * 0.2 * open, R * 0.05]} r={[0, 0, side * 0.6]} color="#1a1420" outline={0} />}
        </group>
      ))}
      {/* cheeks */}
      {[-1, 1].map((s) => (
        <Part key={s} shape={{ s: 'sphere', r: R * 0.12 }} p={[s * R * 0.55, -R * 0.2, R * 0.79]} sc={[1, 0.6, 0.3]} color="#f49b9b" outline={0} />
      ))}
        <Part
          shape={{ s: 'sphere', r: R * 0.12 }}
          p={[0, -R * 0.36, R * 0.92]}
          sc={expr === 'shock' ? [0.9 + mouth * 0.3, 1.0 + mouth * 0.5, 0.4] : expr === 'happy' ? [1.6, 0.35 + mouth * 1.2, 0.4] : [1.1 + mouth * 0.3, 0.18 + mouth * 1.3, 0.4]}
          color="#4a1820" outline={0.1}
        />
    </group>
  );
};
