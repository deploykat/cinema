import React from 'react';
import * as THREE from 'three';
import { noise1 } from '../engine/noise';
import { Look, Person } from './Adult';

/** The thing's face straight into the lens. cam = the shot's camera value; t 0..1 = lunge from dist[0] to dist[1] metres. */
export const Jump: React.FC<{ cam: number[]; t: number; f: number; look: Look; wrong?: number; dist?: [number, number]; roll?: number; hands?: boolean }> = ({ cam, t, f, look, wrong = 1, dist = [1.6, 0.95], roll = 0.2, hands }) => {
  const p = new THREE.Vector3(cam[0], cam[1], cam[2]), dir = new THREE.Vector3(cam[3], cam[4], cam[5]).sub(p).normalize();
  const at = p.clone().addScaledVector(dir, dist[0] + (dist[1] - dist[0]) * t);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(p, at, new THREE.Vector3(0, 1, 0)));
  const j = t > 0 ? 0.018 : 0;
  return (
    <group position={[at.x + noise1(21, f * 3) * j, at.y + noise1(22, f * 3) * j, at.z]} quaternion={q}>
      <group rotation={[0, 0, roll - t * roll * 1.6]}>
        <Person look={look} position={[0, -2.02, 0]} pose={{ expr: 'creepy', wrong, jaw: t, blink: 0, mouth: 0, headYaw: 0, headPitch: 0, headRoll: 0, neck: 0.3, hands: hands ? { l: [-0.4, 1.05, 0.25], r: [0.4, 1.0, 0.25] } : undefined }} />
      </group>
      <pointLight position={[0, -0.45, 0.6]} color="#aab6ff" intensity={1.2} distance={2} decay={1.3} />
    </group>
  );
};
