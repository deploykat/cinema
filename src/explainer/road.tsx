import React, { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

/** Street scene for a cold open: daylight road, a rider on a big bike (heading +z), a truck (heading −x). */
type V3 = [number, number, number];
const P: React.FC<{ c: string; rough?: number; glow?: number }> = ({ c, rough = 0.6, glow = 0 }) => <meshStandardMaterial color={c} roughness={rough} metalness={0.1} emissive={c} emissiveIntensity={glow} />;
const Box: React.FC<{ s: V3; p: V3; c: string; r?: V3; glow?: number; rough?: number }> = ({ s, p, c, r, glow, rough }) => <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s} /><P c={c} glow={glow} rough={rough} /></mesh>;
/** Bar between two points. */
const Limb: React.FC<{ a: V3; b: V3; t: number; c: string }> = ({ a, b, t, c }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return <mesh position={va.clone().add(vb).multiplyScalar(0.5).toArray()} quaternion={q} castShadow><capsuleGeometry args={[t, va.distanceTo(vb), 6, 12]} /><P c={c} /></mesh>;
};
const Wheel: React.FC<{ p: V3; r: number; w: number; spin: number }> = ({ p, r, w, spin }) => (
  <group position={p} rotation={[spin, 0, 0]}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[r, r, w, 28]} /><P c="#15171b" rough={0.9} /></mesh>
    <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[r * 0.62, r * 0.62, w + 0.02, 24]} /><P c="#aeb4bd" rough={0.3} /></mesh>
  </group>
);

export const Street: React.FC<{ scroll: number }> = ({ scroll }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => { scene.environment = null; scene.background = new THREE.Color('#a9cdee'); scene.fog = new THREE.Fog('#a9cdee', 30, 85); }, [scene]);
  return (
    <>
      <hemisphereLight args={['#dbeaff', '#6d665c', 1.1]} />
      <directionalLight position={[-6, 12, 8]} intensity={2.4} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-camera-far={50} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /><P c="#43474e" rough={0.95} /></mesh>
      {Array.from({ length: 14 }, (_, k) => <Box key={k} s={[0.16, 0.02, 1.6]} p={[2.2, 0.01, ((((k * 4 - scroll) % 56) + 56) % 56) - 28]} c="#e9e9e2" />)}
      {/* the side street the truck comes down */}
      {Array.from({ length: 10 }, (_, k) => [-1, 1].map((s) => { const h = 7 + ((k * 7 + (s > 0 ? 3 : 0)) % 5) * 2.2; return <Box key={`${k}${s}`} s={[5.4, h, 6]} p={[9 + k * 6, h / 2, s * 7.5 + 0.3]} c={['#c9b9a6', '#b7c2cc', '#d6cfc2', '#aab4a8'][(k + (s > 0 ? 1 : 0)) % 4]} rough={0.9} />; }))}
    </>
  );
};
/** Rider on a naked big bike. roll = wheel angle, look −1..1 turns the helmet toward +x, dive tips the bike on its front wheel (braking). */
export const Bike: React.FC<{ roll: number; look: number; dive: number; paint?: string }> = ({ roll, look, dive, paint = '#d8262c' }) => (
  <group position={[0, 0, 0.74]} rotation={[dive * 0.09, 0, 0]}><group position={[0, 0, -0.74]}>
    <Wheel p={[0, 0.34, 0.74]} r={0.34} w={0.13} spin={roll} /><Wheel p={[0, 0.34, -0.74]} r={0.34} w={0.2} spin={roll} />
    <Box s={[0.34, 0.42, 0.6]} p={[0, 0.58, 0.02]} c="#2a2d33" rough={0.4} />
    <Limb a={[0.18, 0.42, -0.1]} b={[0.2, 0.52, -0.95]} t={0.06} c="#b9bec6" />
    <mesh position={[0, 0.98, 0.16]} scale={[0.2, 0.17, 0.34]} castShadow><sphereGeometry args={[1, 20, 14]} /><P c={paint} rough={0.25} /></mesh>
    <Box s={[0.28, 0.09, 0.5]} p={[0, 0.94, -0.36]} c="#17181c" />
    <Box s={[0.22, 0.12, 0.34]} p={[0, 1.02, -0.74]} r={[0.3, 0, 0]} c={paint} rough={0.25} />
    <Limb a={[0.09, 0.36, 0.74]} b={[0.09, 1.08, 0.5]} t={0.03} c="#c9ced6" /><Limb a={[-0.09, 0.36, 0.74]} b={[-0.09, 1.08, 0.5]} t={0.03} c="#c9ced6" />
    <Limb a={[-0.33, 1.14, 0.46]} b={[0.33, 1.14, 0.46]} t={0.022} c="#17181c" />
    <mesh position={[0, 1.02, 0.6]} castShadow><sphereGeometry args={[0.12, 16, 12]} /><P c="#fff6d6" glow={0.9} /></mesh>
    {/* rider */}
    <Limb a={[0, 1.08, -0.34]} b={[0, 1.58, 0.0]} t={0.17} c="#1d1f24" />
    {[-1, 1].map((s) => (
      <group key={s}>
        <Limb a={[s * 0.2, 1.52, 0.02]} b={[s * 0.3, 1.3, 0.28]} t={0.06} c="#1d1f24" /><Limb a={[s * 0.3, 1.3, 0.28]} b={[s * 0.3, 1.16, 0.46]} t={0.055} c="#1d1f24" />
        <Limb a={[s * 0.15, 1.05, -0.32]} b={[s * 0.24, 0.92, 0.12]} t={0.085} c="#23324a" /><Limb a={[s * 0.24, 0.92, 0.12]} b={[s * 0.22, 0.46, -0.12]} t={0.07} c="#23324a" />
        <Box s={[0.1, 0.09, 0.26]} p={[s * 0.22, 0.42, -0.06]} c="#111" />
      </group>
    ))}
    <group position={[0, 1.8, 0.1]} rotation={[0.15, look * 1.2, 0]}>
      <mesh castShadow><sphereGeometry args={[0.19, 24, 18]} /><P c="#f4f4f1" rough={0.2} /></mesh>
      <mesh position={[0, 0.01, 0.07]} scale={[0.9, 0.42, 0.75]}><sphereGeometry args={[0.19, 20, 12]} /><P c="#14161a" rough={0.1} /></mesh>
    </group>
  </group></group>
);
/** Box truck, front face at x = 0 looking toward −x. */
export const Truck: React.FC<{ x: number; z?: number; roll: number; lights?: number }> = ({ x, z = 0, roll, lights = 1 }) => (
  <group position={[x, 0, z]}>
    <Box s={[2.1, 2.5, 2.5]} p={[1.05, 1.85, 0]} c="#e8e9ec" rough={0.35} />
    <Box s={[0.06, 0.95, 2.2]} p={[-0.02, 2.4, 0]} c="#10141a" rough={0.1} />
    <Box s={[0.08, 0.75, 1.5]} p={[-0.03, 1.35, 0]} c="#22252b" />
    <Box s={[0.3, 0.3, 2.6]} p={[0.05, 0.72, 0]} c="#30343b" />
    {[-0.95, 0.95].map((s) => <mesh key={s} position={[-0.06, 1.15, s]}><sphereGeometry args={[0.16, 16, 12]} /><P c="#fff3c4" glow={2.2 * lights} /></mesh>)}
    <Box s={[6.4, 3.4, 2.6]} p={[5.5, 2.5, 0]} c="#2f6fb3" rough={0.5} />
    {[0.9, 5.2, 7.4].map((wx) => [-1.05, 1.05].map((s) => (
      <group key={`${wx}${s}`} position={[wx, 0.5, s]} rotation={[0, 0, roll]}><mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.5, 0.5, 0.36, 24]} /><P c="#15171b" rough={0.9} /></mesh></group>
    )))}
  </group>
);
