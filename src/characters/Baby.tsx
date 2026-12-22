import React from 'react';
import { Part, V3 } from '../engine/toon';
import { Face, FaceState } from './Face';
import { DEAD_SKIN, lerpColor } from './WrongFace';

const R = 0.15;
/** Swaddled baby lying along -y from the head, face to +z. Origin = head centre. pale 0..1 drains the skin. */
export const Baby: React.FC<{ pose: FaceState; pale?: number; wrap?: string; position?: V3; rotation?: V3; scale?: number }> = ({ pose, pale = 0, wrap = '#f3b6c4', position, rotation, scale = 1 }) => {
  const skin = lerpColor('#f9d3b4', DEAD_SKIN, pose.expr === 'creepy' ? pose.wrong ?? 1 : pale);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <Part shape={{ s: 'capsule', r: 0.13, len: 0.24 }} p={[0, -0.27, -0.01]} sc={[1.05, 1, 0.85]} color={wrap} />
      <Part shape={{ s: 'sphere', r: R }} sc={[1.06, 0.96, 1]} color={skin} outline={0.03} />
      <Part shape={{ s: 'cap', r: R * 1.1, theta: 1.35 }} p={[0, 0, -0.012]} r={[-0.7, 0, 0]} color={wrap} outline={0.02} />
      <Face {...pose} R={R} />
      {pale > 0.3 && pose.expr !== 'creepy' && [-1, 1].map((s) => <Part key={s} shape={{ s: 'sphere', r: R * 0.13 }} p={[s * R * 0.55, -R * 0.2, R * 0.8]} sc={[1.1, 0.7, 0.35]} color={skin} outline={0} />)}
    </group>
  );
};
