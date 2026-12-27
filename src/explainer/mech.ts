import * as THREE from 'three';

/** Closed outline of a spur gear in its own plane, a tooth centred on angle 0. Pitch radius = teeth·module/2. */
export function gearOutline(teeth: number, module: number): [number, number][] {
  const rp = (teeth * module) / 2, ro = rp + module * 0.9, ri = rp - module * 1.1, p = (Math.PI * 2) / teeth, out: [number, number][] = [];
  for (let i = 0; i < teeth; i++) for (const [r, k] of [[ri, -0.3], [ro, -0.13], [ro, 0.13], [ri, 0.3]]) out.push([Math.cos(i * p + k * p) * r, Math.sin(i * p + k * p) * r]);
  return out;
}
/** Angle of gear B (nb teeth) meshing with gear A at aAngle; `dir` = direction from A's centre to B's, in the gear plane. */
export const meshAngle = (aAngle: number, na: number, nb: number, dir: number): number => dir + Math.PI + Math.PI / nb - ((aAngle - dir) * na) / nb;
/** Angle turned after f frames at a speed (radians a frame) that changes over time. */
export function spin(speed: (f: number) => number, f: number): number {
  let a = 0;
  for (let i = 0; i < f; i++) a += speed(i);
  return a;
}
/** Plate stack along the clutch axis: n plates of thickness t from a0, `gap` opens between them as the lever is pulled. */
export const PACK = { n: 7, t: 0.07, gap: 0.05, a0: 0.1 };
export const plateA = (i: number, lever: number): number => PACK.a0 + i * (PACK.t + PACK.gap * lever);
export const pressureA = (lever: number): number => plateA(PACK.n, lever);
/** Share of engine power reaching the wheel, 0..1. */
export function power(lever: number): number {
  const t = Math.min(1, Math.max(0, (lever - 0.15) / 0.45));
  return 1 - t * t * (3 - 2 * t);
}
/** Clamped plates force the basket to the hub's speed; once they slip the engine is free to go its own. */
export const basketSpeed = (lever: number, hub: number, engine: number): number => { const p = power(lever); return hub * p + engine * (1 - p); };
/** World point → screen position 0..1 (x right, y down) for a camera [px,py,pz, tx,ty,tz]. */
export function project(cam: number[], fov: number, aspect: number, p: [number, number, number]): [number, number] {
  const c = new THREE.PerspectiveCamera(fov, aspect, 0.03, 40);
  c.position.set(cam[0], cam[1], cam[2]); c.lookAt(cam[3], cam[4], cam[5]); c.updateMatrixWorld();
  const v = new THREE.Vector3(...p).project(c);
  return [(v.x + 1) / 2, (1 - v.y) / 2];
}
