import React, { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Cue, EpisodeDef, Shot } from './Episode';
import { AudioMeta, Line, LineTime, lineTimes, scare, subsFrom, voiceCues } from './cues';
import { mouthOpen } from './lipsync';
import { Part, V3 } from './toon';
import type { AdultPose } from '../characters/Adult';
import type { KidPose } from '../characters/Kid';

/** Short-episode kit: a story is its lines, the pauses between them, a list of shots and a Scene. */
export const P = (o: Partial<AdultPose> = {}): AdultPose => ({ headYaw: 0, headPitch: 0, headRoll: 0, blink: 0, mouth: 0, expr: 'neutral', ...o });
export const KP = (o: Partial<KidPose> = {}): KidPose => ({ headYaw: 0, headPitch: 0, blink: 0, mouth: 0, expr: 'neutral', body: 'stand', ...o });
/** Box: size, position, colour. o = outline, e = glow colour, ei = glow strength. */
export const B: React.FC<{ s: V3; p?: V3; c: string; r?: V3; o?: number; e?: string; ei?: number }> = ({ s, p, c, r, o = 0, e, ei }) => <Part shape={{ s: 'box', w: s[0], h: s[1], d: s[2] }} p={p} r={r} color={c} outline={o} emissive={e} ei={ei} />;
export const Lamp: React.FC<{ p: V3; c?: string; i: number; d?: number; shadow?: boolean }> = ({ p, c = '#ffb067', i, d = 5, shadow }) => <pointLight position={p} color={c} intensity={i} distance={d} decay={1.4} castShadow={shadow} shadow-mapSize={[1024, 1024]} shadow-bias={-0.003} />;
export const Bg: React.FC<{ c?: string; amb?: number; ac?: string }> = ({ c = '#07080c', amb = 0.25, ac = '#6f86a8' }) => {
  const scene = useThree((s) => s.scene);
  // attach="background" would only reach the enclosing <group>, so set it on the scene itself
  useLayoutEffect(() => { scene.background = new THREE.Color(c); }, [scene, c]);
  return <ambientLight color={ac} intensity={amb} />;
};

type Cam = [number, number, number, number, number, number];
/** [from, id, fov, shake, camera at the start, camera at the end of the shot] or [from, 'black'] */
export type S = [number, string, number, number, Cam, Cam?] | [number, 'black'];
export type C = [src: string, at: number, vol: Cue['vol'], to?: number];
/** Hit the lens: scream + boom. */
export const HIT = (at: number, len = 16): C[] => scare(at, at + len, 0.5).map((c) => [c.src.slice(4, -4), at, 0.5, at + len + 4] as C).concat([['f_scream', at, 0.55, at + len + 4]]);
type Times = Record<string, LineTime>;
interface Plan { end: number; shots: S[]; Scene: EpisodeDef['Scene']; cues?: C[]; overlay?: EpisodeDef['overlay']; vignette?: number; drone?: number }
export function episode(o: { id: string; name: string; audio: AudioMeta; lines: Line[]; gaps?: number[]; plan: (T: Times, say: (line: string, f: number) => number) => Plan }): EpisodeDef {
  const T = lineTimes(o.audio, o.lines.map((l, i) => [l.id, o.gaps?.[i] ?? 14] as [string, number]));
  const p = o.plan(T, (l, f) => mouthOpen(o.audio[l].env, f - T[l].at));
  const cues: C[] = [...(p.drone === 0 ? [] : [['drone', 0, p.drone ?? 0.4, p.end] as C]), ...(p.cues ?? [])];
  return {
    id: o.id, duration: p.end, Scene: p.Scene, overlay: p.overlay, vignette: () => p.vignette ?? 0.75,
    shots: p.shots.map((s, i): Shot => s.length === 2
      ? { from: s[0], id: 'black', insert: 'black', fov: 40, shake: 0, cam: [{ f: 0, v: [0, 1, 0, 0, 1, -1] }] }
      : { from: s[0], id: s[1], fov: s[2], shake: s[3], cam: [{ f: s[0], v: s[4] }, ...(s[5] ? [{ f: p.shots[i + 1]?.[0] ?? p.end, v: s[5] }] : [])] }),
    cues: [...cues.map(([src, at, vol, to], i) => ({ id: `${src}${i}`, at: Math.round(at), src: `sfx/${src}.wav`, vol, to: to === undefined ? undefined : Math.round(to) })), ...voiceCues(o.name, o.lines, T)],
    subs: subsFrom(o.lines, T),
  };
}
/** Puts `children` (built around its own face at the origin, facing +z) in front of the lens. t 0..1 = from far to near. */
export const Boo: React.FC<{ cam: number[]; t: number; f: number; near?: number; far?: number; roll?: number; light?: string; children: React.ReactNode }> = ({ cam, t, f, near = 0.75, far = 2, roll = 0.12, light = '#b8c4ff', children }) => {
  const p = new THREE.Vector3(cam[0], cam[1], cam[2]), dir = new THREE.Vector3(cam[3], cam[4], cam[5]).sub(p).normalize(), at = p.clone().addScaledVector(dir, far + (near - far) * t);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(p, at, new THREE.Vector3(0, 1, 0)));
  return <group position={at.toArray()} quaternion={q}><group rotation={[0, 0, roll * (1 - 2 * t) + Math.sin(f * 2.7) * 0.03]}>{children}</group><pointLight position={[0.15, 0.25, 0.6]} color={light} intensity={0.9} distance={2} decay={1.3} /></group>;
};
/** Text or drawing on a flat panel (screens, signs, plates). Drawn once per key. */
const boards = new Map<string, THREE.CanvasTexture>();
export const Board: React.FC<{ k: string; w: number; h: number; p?: V3; r?: V3; glow?: boolean; draw: (c: CanvasRenderingContext2D, W: number, H: number) => void }> = ({ k, w, h, p, r, glow = true, draw }) => {
  let t = boards.get(k);
  if (!t) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round((512 * h) / w);
    const c = cv.getContext('2d')!; c.textAlign = 'center'; c.textBaseline = 'middle'; draw(c, cv.width, cv.height);
    t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; boards.set(k, t);
  }
  return <mesh position={p} rotation={r}><planeGeometry args={[w, h]} />{glow ? <meshBasicMaterial map={t} transparent toneMapped={false} /> : <meshToonMaterial map={t} transparent />}</mesh>;
};
