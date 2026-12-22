import * as THREE from 'three';
import React, { useMemo } from 'react';
import { Part, V3 } from '../engine/toon';
import { rand } from '../engine/noise';

export const Stars: React.FC = () => {
  const g = useMemo(() => {
    const a = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i++) { const u = rand(1, i) * 2 - 1, t = rand(2, i) * 6.283, r = Math.sqrt(1 - u * u); a.set([r * Math.cos(t) * 36, u * 36, r * Math.sin(t) * 36], i * 3); }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(a, 3));
  }, []);
  return <points geometry={g} frustumCulled={false}><pointsMaterial color="#dfe8ff" size={4.5} sizeAttenuation={false} fog={false} /></points>;
};
/** Big blue planet; r = radius. */
export const Earth: React.FC<{ position: V3; r?: number; f: number }> = ({ position, r = 14, f }) => (
  <group position={position}>
    <mesh scale={1.025}><sphereGeometry args={[r, 64, 48]} /><meshBasicMaterial color="#5fb4ff" transparent opacity={0.35} side={THREE.BackSide} fog={false} /></mesh>
    <group rotation={[0.3, f * 0.0008, 0.2]}>
      <mesh><sphereGeometry args={[r, 64, 48]} /><meshBasicMaterial color="#1f5fae" fog={false} /></mesh>
      {Array.from({ length: 110 }, (_, i) => {
        const land = i < 70, u = rand(5, i) * 2 - 1, t = rand(6, i) * 6.283, q = Math.sqrt(1 - u * u), n = new THREE.Vector3(q * Math.cos(t), u, q * Math.sin(t));
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n), s = r * (0.05 + rand(7, i) * 0.11);
        return <mesh key={i} position={n.multiplyScalar(r * (land ? 0.985 : 1.0)).toArray()} quaternion={quat} scale={[s * (land ? 1 : 1.6), s * (land ? 0.8 : 0.28), s * 0.12]}><sphereGeometry args={[1, 20, 14]} /><meshBasicMaterial color={land ? '#3f8f5a' : '#eaf4ff'} fog={false} /></mesh>;
      })}
    </group>
  </group>
);
/*
 One-seat capsule, inside: tube along z, radius 1.25, hatch wall at z = -1.5 with a round porthole (r 0.36) at y = HATCH_Y. Outside is z < -1.6.
*/
export const HATCH_Y = 0.25, PORT_R = 0.36;
const INNER = new THREE.MeshToonMaterial({ color: '#8d96a8', side: THREE.BackSide });
const WALL = new THREE.MeshToonMaterial({ color: '#a3acbd', side: THREE.DoubleSide });
export const CapsuleInside: React.FC<{ light: number; alarm?: number; shake?: number }> = ({ light, alarm = 0, shake = 0 }) => {
  const plate = useMemo(() => { const s = new THREE.Shape(); s.absarc(0, 0, 1.3, 0, Math.PI * 2, false); const h = new THREE.Path(); h.absarc(0, HATCH_Y, PORT_R, 0, Math.PI * 2, true); s.holes.push(h); return new THREE.ShapeGeometry(s, 48); }, []);
  return (
    <group>
      <ambientLight color="#6f7fae" intensity={0.2 + light * 0.35} />
      <pointLight position={[0, 0.95, 0.4]} color="#ffe2b8" intensity={light * 2.4} distance={4} decay={1.4} />
      <pointLight position={[0.9, 0, 0]} color="#ff3b30" intensity={alarm * 2} distance={3} decay={1.4} />
      <mesh rotation={[Math.PI / 2, 0, 0]} material={INNER}><cylinderGeometry args={[1.25, 1.25, 4, 40, 1, true]} /></mesh>
      <mesh position={[0, 0, 2]} material={WALL}><circleGeometry args={[1.3, 40]} /></mesh>
      <mesh position={[shake, 0, -1.5]} geometry={plate} material={WALL} />
      {/* hatch rim, porthole ring, bolts, wheel */}
      <group position={[shake, HATCH_Y, -1.47]}>
        <Part shape={{ s: 'torus', r: 0.72, tube: 0.035, arc: Math.PI * 2 }} color="#5f6880" outline={0.1} />
        <Part shape={{ s: 'torus', r: PORT_R, tube: 0.045, arc: Math.PI * 2 }} color="#d8b56a" outline={0.1} />
        {Array.from({ length: 12 }, (_, i) => <Part key={i} shape={{ s: 'sphere', r: 0.025 }} p={[Math.cos(i * 0.5236) * 0.6, Math.sin(i * 0.5236) * 0.6, 0]} color="#5f6880" outline={0.1} />)}
        <Part shape={{ s: 'box', w: 0.34, h: 0.06, d: 0.06 }} p={[0, -0.52, 0.04]} color="#e8453c" outline={0.05} />
      </group>
      {/* side panels */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 1.08, 0, -0.5]} rotation={[0, -s * Math.PI / 2, 0]}>
          <Part shape={{ s: 'box', w: 1.3, h: 0.8, d: 0.1 }} color="#4b5468" outline={0.02} />
          {Array.from({ length: 15 }, (_, i) => { const c = ['#7dff9a', '#ffcf5a', '#ff5a4a', '#6fc8ff'][Math.floor(rand(9 + s, i) * 4)]; return <Part key={i} shape={{ s: 'box', w: 0.1, h: 0.07, d: 0.03 }} p={[-0.5 + (i % 5) * 0.25, 0.24 - Math.floor(i / 5) * 0.24, 0.06]} color={c} emissive={c} ei={0.5} outline={0.06} />; })}
        </group>
      ))}
    </group>
  );
};
/** Same capsule from outside: hatch end faces +z at the origin, body runs to -z. */
export const CapsuleOutside: React.FC<{ glow?: number }> = ({ glow = 1 }) => (
  <group>
    <Part shape={{ s: 'cyl', rt: 1.0, rb: 1.45, h: 1.9 }} p={[0, 0, -0.95]} r={[Math.PI / 2, 0, 0]} color="#d3d8e2" outline={0.012} />
    <Part shape={{ s: 'cyl', rt: 1.45, rb: 1.3, h: 0.3 }} p={[0, 0, -2.05]} r={[Math.PI / 2, 0, 0]} color="#3d3f4a" outline={0.012} />
    <Part shape={{ s: 'torus', r: 0.66, tube: 0.05, arc: Math.PI * 2 }} p={[0, 0, 0.01]} color="#8b94a6" />
    <Part shape={{ s: 'torus', r: 0.34, tube: 0.05, arc: Math.PI * 2 }} p={[0, 0.05, 0.02]} color="#d8b56a" />
    <mesh position={[0, 0.05, 0.015]}><circleGeometry args={[0.34, 32]} /><meshBasicMaterial color={new THREE.Color('#ffd79a').multiplyScalar(glow)} /></mesh>
    {[-1, 1].map((s) => <group key={s} position={[s * 2.7, 0, -1.9]}><Part shape={{ s: 'box', w: 2.4, h: 0.9, d: 0.05 }} color="#2f4fa0" outline={0.02} />{[-0.8, 0, 0.8].map((x) => <Part key={x} shape={{ s: 'box', w: 0.03, h: 0.9, d: 0.07 }} p={[x, 0, 0]} color="#c3c9d4" outline={0} />)}</group>)}
  </group>
);
