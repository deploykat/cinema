import * as THREE from 'three';
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { Part } from '../engine/toon';
import { rand } from '../engine/noise';

export interface RoomState {
  t: number;        // seconds (rain animation)
  lamp: number;     // 0..1 warm lamp + ceiling fill
  flash: number;    // 0..1 lightning
  porch: number;    // 0..1 light leaking under the front door
  feet: number;     // -1 none, else 0..1 shuffle phase of the shadow under the door
}
/*
 Layout (metres): floor y=0, back wall z=-4 (window), right wall x=3.5 (front door at z=-0.8),
 left wall x=-3.5. Sofa faces +z centred x=0, z=-1.6 (seat top y=0.45).
*/
export const SEAT: [number, number, number] = [0, 0.45, -1.55];
export const DOOR: [number, number, number] = [3.5, 0, -0.6];

const WALL = '#6d6a8f', FLOOR = '#8a5a3c', SOFA = '#b9524f', SOFA_DARK = '#8e3b3c', RUG = '#d8c39a';

const Rain: React.FC<{ t: number }> = ({ t }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const N = 260;
  const m = useMemo(() => new THREE.Matrix4(), []);
  useLayoutEffect(() => {
    const im = ref.current!;
    for (let i = 0; i < N; i++) {
      const x = -2.8 + rand(1, i) * 2.4, z = -4.6 - rand(2, i) * 1.2, speed = 7 + rand(3, i) * 3;
      const y = 3.2 - (((rand(4, i) * 4 + t * speed) % 4) + 4) % 4;
      m.makeTranslation(x, y, z);
      im.setMatrixAt(i, m);
    }
    im.instanceMatrix.needsUpdate = true;
  }, [t]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N]} frustumCulled={false}>
      <boxGeometry args={[0.008, 0.28, 0.008]} />
      <meshBasicMaterial color="#9fb8e0" transparent opacity={0.55} />
    </instancedMesh>
  );
};

export const LivingRoom: React.FC<{ s: RoomState }> = ({ s }) => {
  const nightBlue = 0.06 + s.lamp * 0.2 + s.flash * 4;
  return (
    <group>
      {/* lights */}
      <ambientLight color="#5a5f9a" intensity={0.05 + s.lamp * 0.5 + s.flash * 1.2} />
      <hemisphereLight args={['#8a8fd0', '#2a1a14', 0.03 + s.lamp * 0.3]} />
      <pointLight position={[-1.9, 1.6, -2.4]} color="#ffb067" intensity={s.lamp * 9} distance={9} decay={1.6} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
      <pointLight position={[0.5, 2.6, 0.8]} color="#ffd2a1" intensity={s.lamp * 2.5} distance={8} decay={1.5} />
      <directionalLight position={[-1, 3, -7]} color="#8fb0ff" intensity={nightBlue} />
      <pointLight position={[DOOR[0] + 0.05, 0.05, DOOR[2]]} color="#ffcf7a" intensity={s.porch * 2} distance={2.2} decay={1.6} />

      {/* shell */}
      <Part shape={{ s: 'box', w: 7, h: 0.1, d: 8 }} p={[0, -0.05, 0]} color={FLOOR} outline={0} />
      {/* floor planks */}
      {Array.from({ length: 12 }, (_, i) => (
        <Part key={i} shape={{ s: 'box', w: 0.015, h: 0.002, d: 8 }} p={[-3.5 + i * 0.6, 0.001, 0]} color="#6e452d" outline={0} shadow={false} />
      ))}
      <group>
        {/* back wall with window hole: 4 slabs around opening x[-2.6,-0.6] y[1,2.3] */}
        <Part shape={{ s: 'box', w: 4.1, h: 3, d: 0.1 }} p={[1.45, 1.5, -4]} color={WALL} outline={0} />
        <Part shape={{ s: 'box', w: 0.9, h: 3, d: 0.1 }} p={[-3.05, 1.5, -4]} color={WALL} outline={0} />
        <Part shape={{ s: 'box', w: 2.0, h: 1.0, d: 0.1 }} p={[-1.6, 0.5, -4]} color={WALL} outline={0} />
        <Part shape={{ s: 'box', w: 2.0, h: 0.7, d: 0.1 }} p={[-1.6, 2.65, -4]} color={WALL} outline={0} />
        <Part shape={{ s: 'box', w: 0.1, h: 3, d: 8 }} p={[-3.5, 1.5, 0]} color={WALL} outline={0} />
        <Part shape={{ s: 'box', w: 0.1, h: 3, d: 8 }} p={[3.5, 1.5, 0]} color={WALL} outline={0} />
        {/* skirting */}
        <Part shape={{ s: 'box', w: 7, h: 0.12, d: 0.04 }} p={[0, 0.06, -3.93]} color="#e8e2d0" outline={0} />
        <Part shape={{ s: 'box', w: 0.04, h: 0.12, d: 8 }} p={[3.43, 0.06, 0]} color="#e8e2d0" outline={0} />
      </group>
      {/* window frame + mullions + night outside */}
      <group position={[-1.6, 1.65, -4]}>
        {[[0, 0.68, 2.1, 0.08], [0, -0.68, 2.1, 0.08], [-1.02, 0, 0.08, 1.44], [1.02, 0, 0.08, 1.44], [0, 0, 0.05, 1.3], [0, 0, 2.0, 0.05]].map(([x, y, w, h], i) => (
          <Part key={i} shape={{ s: 'box', w, h, d: 0.14 }} p={[x, y, 0.02]} color="#efe9da" outline={0.03} />
        ))}
        <mesh position={[0, 0, -0.01]}>
          <planeGeometry args={[2, 1.3]} />
          <meshBasicMaterial color="#9bb7ff" transparent opacity={0.08 + s.flash * 0.3} />
        </mesh>
        {/* curtains */}
        {[-1, 1].map((sd) => (
          <Part key={sd} shape={{ s: 'box', w: 0.45, h: 1.9, d: 0.06 }} p={[sd * 1.25, -0.15, 0.12]} color="#3f5f74" outline={0.02} />
        ))}
      </group>
      <mesh position={[-1.6, 1.6, -6]}>
        <planeGeometry args={[8, 6]} />
        <meshBasicMaterial color={new THREE.Color('#0c1230').lerp(new THREE.Color('#c9d6ff'), s.flash)} />
      </mesh>
      {/* silhouetted tree outside */}
      <Part shape={{ s: 'cyl', rt: 0.06, rb: 0.1, h: 3, seg: 8 }} p={[-0.9, 1, -5.6]} color="#05060c" outline={0} mat={new THREE.MeshBasicMaterial({ color: '#04050b' })} />
      <Part shape={{ s: 'sphere', r: 0.9, seg: 10 }} p={[-0.8, 2.6, -5.6]} color="#05060c" outline={0} mat={new THREE.MeshBasicMaterial({ color: '#04050b' })} />
      <Rain t={s.t} />

      {/* rug + sofa */}
      <Part shape={{ s: 'cyl', rt: 1.6, rb: 1.6, h: 0.02, seg: 48 }} p={[0, 0.01, -0.5]} sc={[1, 1, 0.65]} color={RUG} outline={0} />
      <group position={[0, 0, -1.6]}>
        <Part shape={{ s: 'box', w: 2.2, h: 0.3, d: 0.9 }} p={[0, 0.2, 0]} color={SOFA_DARK} outline={0.015} />
        {[-0.53, 0.53].map((x) => <Part key={x} shape={{ s: 'box', w: 1.02, h: 0.14, d: 0.8 }} p={[x, 0.4, 0.04]} color={SOFA} outline={0.02} />)}
        <Part shape={{ s: 'box', w: 2.2, h: 0.75, d: 0.25 }} p={[0, 0.6, -0.36]} color={SOFA} outline={0.015} />
        {[-1, 1].map((sd) => <Part key={sd} shape={{ s: 'box', w: 0.22, h: 0.55, d: 0.9 }} p={[sd * 1.1, 0.42, 0]} color={SOFA} outline={0.02} />)}
        <Part shape={{ s: 'box', w: 0.42, h: 0.38, d: 0.14 }} p={[0.75, 0.62, -0.18]} r={[-0.2, -0.2, 0.08]} color="#f2d16b" outline={0.03} />
      </group>
      {/* floor lamp */}
      <group position={[-1.9, 0, -2.4]}>
        <Part shape={{ s: 'cyl', rt: 0.18, rb: 0.2, h: 0.04 }} p={[0, 0.02, 0]} color="#2e2a33" />
        <Part shape={{ s: 'cyl', rt: 0.02, rb: 0.02, h: 1.5 }} p={[0, 0.77, 0]} color="#2e2a33" />
        <Part shape={{ s: 'cyl', rt: 0.17, rb: 0.3, h: 0.32 }} p={[0, 1.62, 0]} color="#f7e2b5" emissive="#ffb36b" ei={s.lamp * 0.9} />
      </group>
      {/* side table + photo frame */}
      <group position={[1.6, 0, -2.1]}>
        <Part shape={{ s: 'box', w: 0.5, h: 0.5, d: 0.5 }} p={[0, 0.25, 0]} color="#7a4b32" />
        <Part shape={{ s: 'box', w: 0.22, h: 0.28, d: 0.03 }} p={[0, 0.64, 0]} r={[-0.15, -0.4, 0]} color="#e9e0c8" />
      </group>
      {/* wall frames */}
      <Part shape={{ s: 'box', w: 0.7, h: 0.5, d: 0.04 }} p={[1.4, 1.8, -3.93]} color="#d8b56a" />
      <Part shape={{ s: 'box', w: 0.58, h: 0.38, d: 0.02 }} p={[1.4, 1.8, -3.9]} color="#7da38c" outline={0} />

      {/* front door in right wall */}
      <group position={DOOR}>
        <Part shape={{ s: 'box', w: 0.08, h: 2.2, d: 1.15 }} p={[-0.06, 1.11, 0]} color="#efe9da" outline={0.02} />
        <Part shape={{ s: 'box', w: 0.06, h: 2.08, d: 0.98 }} p={[-0.1, 1.06, 0]} color="#7d4a2c" outline={0.02} />
        {[[0.55, 0.62], [1.5, 0.62]].map(([y, h], i) => (
          <Part key={i} shape={{ s: 'box', w: 0.02, h, d: 0.7 }} p={[-0.14, y + (i ? 0.08 : 0), 0]} color="#6a3d24" outline={0.05} />
        ))}
        <Part shape={{ s: 'sphere', r: 0.04 }} p={[-0.16, 1.0, 0.36]} color="#e6c15a" emissive="#ffd27a" ei={0.2} />
        {/* light leak under the door */}
        <mesh position={[-0.18, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.35, 0.98]} />
          <meshBasicMaterial color="#ffcf7a" transparent opacity={s.porch * 0.7} />
        </mesh>
        <mesh position={[-0.135, 0.012, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.98, 0.02]} />
          <meshBasicMaterial color="#ffe2a8" transparent opacity={s.porch} />
        </mesh>
        {/* two feet blocking the light */}
        {s.feet >= 0 && [-0.14, 0.14].map((dz, i) => (
          <mesh key={i} position={[-0.17, 0.008, dz + Math.sin(s.feet * Math.PI * 2 + i * 2) * 0.03]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.3, 0.13]} />
            <meshBasicMaterial color="#000000" transparent opacity={0.85 * s.porch} />
          </mesh>
        ))}
      </group>
      {/* coat hooks by door */}
      <Part shape={{ s: 'box', w: 0.05, h: 0.08, d: 0.5 }} p={[3.43, 1.7, 0.4]} color="#5a3a26" />
      <Part shape={{ s: 'capsule', r: 0.12, len: 0.45 }} p={[3.34, 1.42, 0.35]} color="#c4a35a" />
    </group>
  );
};
