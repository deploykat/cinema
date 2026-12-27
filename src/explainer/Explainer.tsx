import React from 'react';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import type { EpisodeDef } from '../engine/Episode';
import { interp, shotAt } from '../engine/timeline';
import { project } from './mech';
import { Caption, Header, Inset, Meter, PANEL, Spot, TOP, Tag, LINE } from './panel';

type V3 = [number, number, number];
/** What an explainer adds to an episode. All functions take the episode frame; o = opacity 0..1. */
export interface X {
  series: string; title: string; tag: string;
  /** Cold open before the lesson: the Scene alone on the whole frame (shot "hook") until `until`. flash 0..1 whites the frame out. */
  hook?: { until: number; fov: number; cam: (f: number) => number[]; flash?: (f: number) => number };
  spot?: (f: number) => { p: V3; r: number; c: string; o: number } | null;
  tags?: (f: number) => { p: V3; text: string; c: string; o: number }[];
  inset?: (f: number) => { cam: number[]; fov: number; c: string; o: number };
  main?: (f: number) => { label: string; v: number; c: string; o: number };
  rows?: (f: number) => { label: string; v: number; c: string; o: number }[];
}
export type ExplainerDef = EpisodeDef & { x: X };

const Cam: React.FC<{ cam: number[]; fov: number }> = ({ cam, fov }) => {
  const { camera } = useThree(), c = camera as THREE.PerspectiveCamera;
  c.position.set(cam[0], cam[1], cam[2]); c.lookAt(cam[3], cam[4], cam[5]);
  if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); }
  return null;
};
const GL = { antialias: true, toneMapping: THREE.ACESFilmicToneMapping };
const D = 220;

/** Explainer frame: 3D picture on top with header, ring and tags; data panel, caption and progress below. */
export const Explainer: React.FC<{ def: EpisodeDef }> = ({ def }) => {
  const f = useCurrentFrame(), { x } = def as ExplainerDef;
  const s = shotAt(def.shots, f), cam = interp(s.cam, f), at = (p: V3) => { const [u, v] = project(cam, s.fov, 1080 / TOP, p); return [u * 1080, v * TOP] as const; };
  const spot = x.spot?.(f), ins = x.inset?.(f), main = x.main?.(f), rows = x.rows?.(f) ?? [];
  const sound = def.cues.map((c) => (
    <Sequence key={c.id} from={c.at} durationInFrames={c.to ? c.to - c.at : undefined} layout="none">
      <Audio src={staticFile(c.src)} volume={typeof c.vol === 'number' ? c.vol : (lf) => (c.vol as (f: number) => number)(lf + c.at)} />
    </Sequence>
  ));
  if (x.hook && f < x.hook.until) return (
    <AbsoluteFill style={{ background: '#000' }}>
      <ThreeCanvas key="hook" width={1080} height={1920} shadows gl={GL} camera={{ fov: x.hook.fov, near: 0.05, far: 120 }}>
        <Cam cam={x.hook.cam(f)} fov={x.hook.fov} />
        <def.Scene f={f} shot="hook" />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: '#fff', opacity: x.hook.flash?.(f) ?? 0 }} />
      {sound}
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ background: PANEL }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: TOP, overflow: 'hidden' }}>
        <ThreeCanvas key="main" width={1080} height={TOP} shadows gl={GL} camera={{ fov: s.fov, near: 0.05, far: 60 }}>
          <Cam cam={cam} fov={s.fov} />
          <def.Scene f={f} shot={s.id} />
        </ThreeCanvas>
        {spot && spot.o > 0 && (() => { const [px, py] = at(spot.p); return <Spot x={px} y={py} r={spot.r} c={spot.c} o={spot.o} />; })()}
        {x.tags?.(f).filter((t) => t.o > 0).map((t) => { const [px, py] = at(t.p); return <Tag key={t.text} x={px} y={py} text={t.text} c={t.c} o={t.o} />; })}
        <Header series={x.series} title={x.title} tag={x.tag} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: TOP, bottom: 0, background: `linear-gradient(${PANEL}, #080e17)` }} />
      {main && <Meter big label={main.label} v={main.v} c={main.c} y={TOP + 28} value={`${Math.round(main.v * 100)}%`} o={main.o} />}
      <div style={{ position: 'absolute', left: 50, width: 880, top: TOP + 84, height: 2, background: LINE }} />
      {ins && ins.o > 0 && (
        <Inset x={50} y={TOP + 104} d={D} c={ins.c} o={ins.o}>
          <ThreeCanvas width={D} height={D} gl={GL} camera={{ fov: ins.fov, near: 0.05, far: 60 }}>
            <Cam cam={ins.cam} fov={ins.fov} />
            <def.Scene f={f} shot="inset" />
          </ThreeCanvas>
        </Inset>
      )}
      {rows.map((r, i) => <Meter key={r.label} label={r.label} v={r.v} c={r.c} y={TOP + 140 + i * 90} x={320} o={r.o} />)}
      <Caption subs={def.subs} y={TOP + 350} />
      {sound}
    </AbsoluteFill>
  );
};
