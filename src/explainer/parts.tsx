import React, { useMemo } from 'react';
import * as THREE from 'three';
import { PACK, gearOutline, plateA, power, pressureA } from './mech';

/** Explainer mechanism parts. Everything is built around its own axis = local z; <Axis> lays that axis along world x. */
export const WARM = '#f08a24', COOL = '#18a999', STEEL = '#b4bcc8', DARK = '#2c333f';
type V3 = [number, number, number];
/** Wheel-side colour: full when engine power is passing through it, greyed when cut off. */
export const cool = (pw: number): string => '#' + new THREE.Color('#7d8a96').lerp(new THREE.Color(COOL), 0.25 + 0.75 * pw).getHexString();
export const Axis: React.FC<{ p?: V3; children: React.ReactNode }> = ({ p, children }) => <group position={p} rotation={[0, Math.PI / 2, 0]}>{children}</group>;
/** Metal. glow 0..1 = how strongly the part shows it is carrying power. */
export const M: React.FC<{ c: string; glow?: number; o?: number; rough?: number }> = ({ c, glow = 0, o = 1, rough = 0.38 }) => (
  <meshStandardMaterial color={c} metalness={0.8} roughness={rough} emissive={c} emissiveIntensity={glow * 0.16} transparent={o < 1} opacity={o} depthWrite={o >= 1} />
);
/** Cylinder along the axis from a0 to a1. */
export const Cyl: React.FC<{ r: number; a0: number; a1: number; c: string; glow?: number; p?: [number, number]; seg?: number }> = ({ r, a0, a1, c, glow, p = [0, 0], seg = 40 }) => (
  <mesh position={[p[0], p[1], (a0 + a1) / 2]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow><cylinderGeometry args={[r, r, Math.abs(a1 - a0), seg]} /><M c={c} glow={glow} /></mesh>
);
const extrude = (shape: THREE.Shape, w: number) => { const g = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false, curveSegments: 48 }); g.translate(0, 0, -w / 2); return g; };
const hole = (r: number) => { const h = new THREE.Path(); h.absarc(0, 0, r, 0, Math.PI * 2, true); return h; };
/** Spur gear at axial position a, a tooth centred on `angle`. */
export const Gear: React.FC<{ teeth: number; module: number; w: number; a?: number; angle: number; c: string; glow?: number; bore?: number; p?: [number, number] }> = ({ teeth, module, w, a = 0, angle, c, glow, bore = 0.13, p = [0, 0] }) => {
  const geo = useMemo(() => { const s = new THREE.Shape(gearOutline(teeth, module).map(([x, y]) => new THREE.Vector2(x, y))); s.holes.push(hole(bore)); return extrude(s, w); }, [teeth, module, w, bore]);
  return <mesh geometry={geo} position={[p[0], p[1], a]} rotation={[0, 0, angle]} castShadow receiveShadow><M c={c} glow={glow} /></mesh>;
};
/** Flat ring (a clutch plate) centred on a. */
export const Ring: React.FC<{ ri: number; ro: number; w: number; a: number; c: string; glow?: number; rough?: number }> = ({ ri, ro, w, a, c, glow, rough }) => {
  const geo = useMemo(() => { const s = new THREE.Shape(); s.absarc(0, 0, ro, 0, Math.PI * 2, false); s.holes.push(hole(ri)); return extrude(s, w); }, [ri, ro, w]);
  return <mesh geometry={geo} position={[0, 0, a]} castShadow receiveShadow><M c={c} glow={glow} rough={rough} /></mesh>;
};
const around = (n: number, r: number, off = 0) => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2 + off; return [Math.cos(t) * r, Math.sin(t) * r, t] as const; });
const POST = PACK.a0 + 1.12, DEPTH = 0.95;

/**
 * Wet multi-plate clutch. Basket (ring gear, fingers, friction plates) turns with the engine; hub (steel plates,
 * pressure plate, springs, shaft) turns with the gearbox. lever 0 = released (clamped), 1 = pulled (plates apart).
 * see 0..1 fades the basket fingers so the stack can be seen.
 */
export const ClutchPack: React.FC<{ basket: number; hub: number; lever: number; see: number }> = ({ basket, hub, lever, see }) => {
  const pw = power(lever), pa = pressureA(lever), { n, t } = PACK, COOL = cool(pw);
  return (
    <group>
      <group rotation={[0, 0, basket]}>
        <Gear teeth={60} module={0.037} w={0.14} a={0} angle={0} c={WARM} glow={1} bore={0.2} />
        {around(12, 1.04).map(([x, y, th], i) => (
          <mesh key={i} position={[x, y, PACK.a0 - 0.03 + DEPTH / 2]} rotation={[0, 0, th]} castShadow={see < 0.5}><boxGeometry args={[0.09, 0.2, DEPTH]} /><M c={WARM} glow={1} o={1 - see * 0.86} /></mesh>
        ))}
        {Array.from({ length: n }, (_, i) => i).filter((i) => i % 2 === 0).map((i) => (
          <group key={i} position={[0, 0, plateA(i, lever) + t / 2]}>
            <Ring ri={0.56} ro={0.93} w={t} a={0} c={WARM} glow={1} rough={0.7} />
            {around(12, 0.96, Math.PI / 12).map(([x, y, th], k) => <mesh key={k} position={[x, y, 0]} rotation={[0, 0, th]}><boxGeometry args={[0.1, 0.16, t]} /><M c={WARM} glow={1} rough={0.7} /></mesh>)}
          </group>
        ))}
      </group>
      <group rotation={[0, 0, hub]}>
        <Cyl r={0.14} a0={-2.5} a1={PACK.a0 + 0.9} c={COOL} glow={pw} />
        <Cyl r={0.44} a0={PACK.a0} a1={PACK.a0 + 0.9} c={COOL} glow={pw} />
        {around(16, 0.45).map(([x, y, th], i) => <mesh key={i} position={[x, y, PACK.a0 + 0.45]} rotation={[0, 0, th]}><boxGeometry args={[0.05, 0.07, 0.9]} /><M c={COOL} glow={pw} /></mesh>)}
        {Array.from({ length: n }, (_, i) => i).filter((i) => i % 2 === 1).map((i) => <Ring key={i} ri={0.47} ro={0.9} w={t} a={plateA(i, lever) + t / 2} c={COOL} glow={pw} />)}
        <Ring ri={0.2} ro={0.9} w={0.08} a={pa + 0.04} c={COOL} glow={pw} />
        {around(4, 0.66, Math.PI / 4).map(([x, y], i) => (
          <group key={i} position={[x, y, 0]}>
            <Cyl r={0.035} a0={PACK.a0 + 0.8} a1={POST} c={DARK} seg={12} />
            <Cyl r={0.085} a0={POST} a1={POST + 0.05} c={STEEL} seg={6} />
            {Array.from({ length: 6 }, (_, k) => <mesh key={k} position={[0, 0, pa + 0.1 + ((POST - pa - 0.12) * k) / 5]}><torusGeometry args={[0.075, 0.017, 8, 20]} /><M c={STEEL} /></mesh>)}
          </group>
        ))}
      </group>
      {/* release: a rod on the plate's centre, pulled outward by an arm on the cover side */}
      <Cyl r={0.05} a0={pa + 0.08} a1={pa + 0.95} c={STEEL} seg={12} />
      <Cyl r={0.12} a0={pa + 0.08} a1={pa + 0.16} c={STEEL} seg={20} />
      <group position={[0, -0.25, pa + 0.95]} rotation={[lever * 0.12, 0, 0]}>
        <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[0.12, 1.2, 0.07]} /><M c={DARK} /></mesh>
      </group>
    </group>
  );
};
/** Where the cable meets the release arm, in <Axis> coordinates. */
export const armTop = (lever: number): V3 => [0, 0.85, pressureA(lever) + 0.95];

/** Crank with one piston: turns `angle`; its gear drives the clutch basket. Built at its own centre. */
export const Crank: React.FC<{ angle: number; gearAngle: number }> = ({ angle, gearAngle }) => {
  const r = 0.3, L = 1.05, px = Math.cos(angle) * r, py = Math.sin(angle) * r, top = py + Math.sqrt(L * L - px * px), lean = Math.atan2(-px, top - py);
  return (
    <group>
      <Gear teeth={20} module={0.037} w={0.16} a={0} angle={gearAngle} c={WARM} glow={1} bore={0.1} />
      <group rotation={[0, 0, angle]}>
        <Cyl r={0.11} a0={-1.25} a1={0.2} c={WARM} glow={1} />
        {[-0.55, -0.95].map((a) => <Cyl key={a} r={0.46} a0={a - 0.05} a1={a + 0.05} c={WARM} glow={1} p={[-0.08, 0]} />)}
        <Cyl r={0.07} a0={-0.95} a1={-0.55} c={STEEL} p={[r, 0]} seg={16} />
      </group>
      <group position={[px, py, -0.75]} rotation={[0, 0, lean]}><mesh position={[0, L / 2, 0]} castShadow><boxGeometry args={[0.13, L, 0.12]} /><M c={STEEL} /></mesh></group>
      <mesh position={[0, top + 0.12, -0.75]} castShadow><cylinderGeometry args={[0.34, 0.34, 0.42, 36]} /><M c={WARM} glow={1} /></mesh>
    </group>
  );
};

/** Clutch lever on a piece of handlebar, in world axes (bar along x). lever 0..1 squeezes the blade to the grip. */
export const HandLever: React.FC<{ lever: number; p: V3; s?: number }> = ({ lever, p, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.07, 0.07, 1.5, 20]} /><M c={STEEL} /></mesh>
    <mesh position={[0.4, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.1, 0.1, 0.75, 20]} /><M c={DARK} rough={0.9} /></mesh>
    <mesh position={[-0.35, 0, 0.12]} castShadow><boxGeometry args={[0.2, 0.18, 0.3]} /><M c={DARK} /></mesh>
    <group position={[-0.35, 0, 0.3]} rotation={[0, -0.34 + lever * 0.3, 0]}>
      <mesh position={[0.55, 0, 0]} castShadow><boxGeometry args={[1.1, 0.09, 0.06]} /><M c={STEEL} /></mesh>
      <mesh position={[1.1, 0, 0]}><sphereGeometry args={[0.07, 16, 12]} /><M c={STEEL} /></mesh>
    </group>
  </group>
);
/** Bowden cable between two world points, sagging toward `via`. */
export const Cable: React.FC<{ from: V3; via: V3; to: V3 }> = ({ from, via, to }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(...from), new THREE.Vector3(...via), new THREE.Vector3(...to)), 32, 0.025, 8), [from.join(), via.join(), to.join()]);
  return <mesh geometry={geo} castShadow><meshStandardMaterial color="#1b2028" roughness={0.6} /></mesh>;
};
