import React from 'react';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Key, interp, shotAt } from './timeline';
import { noise1 } from './noise';
import type { Sub } from './cues';
import { Subtitle } from '../ui/Subtitle';
import { Film } from '../ui/Film';

/** cam key v = [px,py,pz, tx,ty,tz]. `insert` names a 2D overlay from EpisodeDef.inserts, or 'black'. */
export interface Shot { from: number; id: string; cam: Key[]; fov: number; shake: number; insert?: string }
/** vol: constant, or a function of the episode frame. */
export interface Cue { id: string; at: number; src: string; vol: number | ((f: number) => number); to?: number }
export interface EpisodeDef {
  id: string; duration: number; shots: Shot[]; cues: Cue[]; subs: Sub[];
  Scene: React.FC<{ f: number; shot: string }>;
  inserts?: Record<string, React.ReactNode>;
  vignette?: (f: number) => number;
  overlay?: React.FC<{ f: number }>; // 2D layer over the picture, under the captions
  Shell?: React.FC<{ def: EpisodeDef }>; // another frame around the def than <Episode> (explainers)
}
export const BLACK = (from: number): Shot => ({ from, id: 'black', insert: 'black', fov: 40, shake: 0, cam: [{ f: 0, v: [0, 1, 0, 0, 1, -1] }] });

const Camera: React.FC<{ shots: Shot[] }> = ({ shots }) => {
  const f = useCurrentFrame();
  const { camera } = useThree();
  const s = shotAt(shots, f);
  const [px, py, pz, tx, ty, tz] = interp(s.cam, f);
  const a = s.shake;
  camera.position.set(px + noise1(11, f * 0.08) * a * 10, py + noise1(12, f * 0.08) * a * 10, pz);
  camera.lookAt(tx + noise1(13, f * 0.06) * a * 6, ty + noise1(14, f * 0.06) * a * 6, tz);
  const cam = camera as THREE.PerspectiveCamera;
  if (cam.fov !== s.fov) { cam.fov = s.fov; cam.updateProjectionMatrix(); }
  return null;
};

export const Episode: React.FC<{ def: EpisodeDef }> = ({ def }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = shotAt(def.shots, f);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {!s.insert && (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }} camera={{ fov: 50, near: 0.03, far: 40 }}>
          <Camera shots={def.shots} />
          <def.Scene f={f} shot={s.id} />
        </ThreeCanvas>
      )}
      {s.insert && def.inserts?.[s.insert] && <Sequence from={s.from} layout="none">{def.inserts[s.insert]}</Sequence>}
      {s.insert !== 'black' && <Film grain={0.1} vignette={def.vignette?.(f) ?? 0.7} />}
      {def.overlay && <def.overlay f={f} />}
      <Subtitle subs={def.subs} />
      {def.cues.map((c) => (
        <Sequence key={c.id} from={c.at} durationInFrames={c.to ? c.to - c.at : undefined} layout="none">
          <Audio src={staticFile(c.src)} volume={typeof c.vol === 'number' ? c.vol : (lf) => (c.vol as (f: number) => number)(lf + c.at)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
