import * as THREE from 'three';
import React, { useMemo } from 'react';

let ramp: THREE.DataTexture | undefined;
/** Light ramp for MeshToonMaterial: three flat bands with short soft edges, so close lights don't cut hard rings into faces. */
function gradient(): THREE.DataTexture {
  if (!ramp) {
    const n = 128, data = new Uint8Array(n * 4);
    const ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let i = 0; i < n; i++) { const x = i / (n - 1), v = Math.round(255 * (0.3 + 0.35 * ss(0.44, 0.54, x) + 0.35 * ss(0.68, 0.84, x))); data.set([v, v, v, 255], i * 4); }
    ramp = new THREE.DataTexture(data, n, 1, THREE.RGBAFormat);
    ramp.minFilter = ramp.magFilter = THREE.LinearFilter;
    ramp.needsUpdate = true;
  }
  return ramp;
}
const mats = new Map<string, THREE.Material>();
export function toonMat(color: string, emissive = '#000000', ei = 0): THREE.MeshToonMaterial {
  const k = `${color}|${emissive}|${ei}`;
  let m = mats.get(k) as THREE.MeshToonMaterial | undefined;
  if (!m) { m = new THREE.MeshToonMaterial({ color, gradientMap: gradient(), emissive, emissiveIntensity: ei }); mats.set(k, m); }
  return m;
}
export const INK = new THREE.MeshBasicMaterial({ color: '#141018', side: THREE.BackSide });
export const INK_DS = new THREE.MeshBasicMaterial({ color: '#141018', side: THREE.DoubleSide });

type Shape =
  | { s: 'sphere'; r: number; seg?: number }
  | { s: 'box'; w: number; h: number; d: number }
  | { s: 'capsule'; r: number; len: number }
  | { s: 'cyl'; rt: number; rb: number; h: number; seg?: number }
  | { s: 'cone'; r: number; h: number }
  | { s: 'torus'; r: number; tube: number; arc: number }
  | { s: 'cap'; r: number; theta: number };

const geos = new Map<string, THREE.BufferGeometry>();
function geo(sh: Shape): THREE.BufferGeometry {
  const k = JSON.stringify(sh);
  let g = geos.get(k);
  if (!g) {
    switch (sh.s) {
      case 'sphere': g = new THREE.SphereGeometry(sh.r, sh.seg ?? 32, Math.round((sh.seg ?? 32) * 0.75)); break;
      case 'box': g = new THREE.BoxGeometry(sh.w, sh.h, sh.d); break;
      case 'capsule': g = new THREE.CapsuleGeometry(sh.r, sh.len, 8, 20); break;
      case 'cyl': g = new THREE.CylinderGeometry(sh.rt, sh.rb, sh.h, sh.seg ?? 24); break;
      case 'cone': g = new THREE.ConeGeometry(sh.r, sh.h, 16); break;
      case 'cap': g = new THREE.SphereGeometry(sh.r, 32, 24, 0, Math.PI * 2, 0, sh.theta); break;
      case 'torus': g = new THREE.TorusGeometry(sh.r, sh.tube, 12, 32, sh.arc); break;
    }
    geos.set(k, g!);
  }
  return g!;
}

export type V3 = [number, number, number];
export interface PartProps {
  shape: Shape; color: string; p?: V3; r?: V3; sc?: V3 | number;
  outline?: number; emissive?: string; ei?: number; mat?: THREE.Material; shadow?: boolean;
}
/** Outlined parts (characters, props) cast but don't receive shadows: self-shadow blotches ruin cel faces.
    Mesh with cel material and an inverted-hull ink outline (outline = world thickness factor, 0 = none). */
export const Part: React.FC<PartProps> = ({ shape, color, p, r, sc = 1, outline = 0.04, emissive, ei, mat, shadow = true }) => {
  const g = geo(shape);
  const m = mat ?? toonMat(color, emissive, ei);
  const s: V3 = typeof sc === 'number' ? [sc, sc, sc] : sc;
  const o = 1 + outline;
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh geometry={g} material={m} castShadow={shadow} receiveShadow={shadow && outline === 0} />
      {outline > 0 && <mesh geometry={g} material={INK} scale={[o, o, o]} />}
    </group>
  );
};

/** Capsule limb from a to b. */
export const Limb: React.FC<{ a: V3; b: V3; r: number; color: string; outline?: number }> = ({ a, b, r, color, outline = 0.06 }) => {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const d = vb.clone().sub(va);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    return { pos: va.add(vb).multiplyScalar(0.5).toArray() as V3, quat: q, len: d.length() };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]);
  return (
    <group position={pos} quaternion={quat}>
      <Part shape={{ s: 'capsule', r, len: Math.max(0.001, len) }} color={color} outline={outline} />
    </group>
  );
};

/** Shoulder → elbow → hand. The elbow sits at the midpoint pushed out by `bend`. */
export const Arm: React.FC<{ from: V3; hand: V3; bend: V3; r: number; sleeve: string; fore?: string; skin: string }> = ({ from, hand, bend, r, sleeve, fore, skin }) => {
  const el: V3 = [0, 1, 2].map((i) => (from[i] + hand[i]) / 2 + bend[i]) as V3;
  return (
    <>
      <Limb a={from} b={el} r={r} color={sleeve} />
      <Limb a={el} b={hand} r={r * 0.9} color={fore ?? sleeve} />
      <Part shape={{ s: 'sphere', r: r * 1.15 }} p={hand} color={skin} />
    </>
  );
};
