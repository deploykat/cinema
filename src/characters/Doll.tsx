import React from 'react';
import { Limb, Part } from '../engine/toon';
/** Rag doll, 0.5 m, origin at the seat, facing +z. mad 0 = button eyes and a stitched smile .. 1 = the buttons have eyes under them. */
export const Doll: React.FC<{ mad?: number; jaw?: number }> = ({ mad = 0, jaw = 0 }) => (
  <group>
    <Part shape={{ s: 'cyl', rt: 0.05, rb: 0.13, h: 0.2 }} p={[0, 0.12, 0]} color="#b8433f" />{[-1, 1].map((s) => <group key={s}><Limb a={[s * 0.06, 0.03, 0.05]} b={[s * 0.09, 0.0, 0.22]} r={0.025} color="#efe2c8" /><Limb a={[s * 0.05, 0.2, 0]} b={[s * (0.15 + mad * 0.05), 0.1 + mad * 0.18, 0.05 + mad * 0.1]} r={0.022} color="#efe2c8" /></group>)}
    <group position={[0, 0.34, 0]}>
      <Part shape={{ s: 'sphere', r: 0.125 }} sc={[1.05, 1, 0.92]} color="#efe2c8" />
      {[-1, 1].map((s) => <Part key={s} shape={{ s: 'capsule', r: 0.035, len: 0.12 }} p={[s * 0.13, -0.03, -0.01]} r={[0, 0, s * 0.2]} color="#c9682c" />)}<Part shape={{ s: 'cap', r: 0.135, theta: 1.25 }} r={[-0.5, 0, 0]} color="#c9682c" />
      {[-1, 1].map((s) => <group key={s} position={[s * 0.048, 0.015, 0.105]}><Part shape={{ s: 'cyl', rt: 0.026, rb: 0.026, h: 0.012 }} r={[Math.PI / 2, 0, 0]} color="#17141c" outline={0} />
        {mad > 0.25 ? <><Part shape={{ s: 'sphere', r: 0.03 + mad * 0.008 }} sc={[1, 1, 0.45]} color="#f5efe0" emissive="#f5efe0" ei={0.3} outline={0.12} /><Part shape={{ s: 'sphere', r: 0.007 }} p={[0, 0, 0.016]} color="#08050a" outline={0} /></> : [[-1, -1], [1, 1], [-1, 1], [1, -1]].map(([x, y]) => <Part key={`${x}${y}`} shape={{ s: 'sphere', r: 0.004 }} p={[x * 0.008, y * 0.008, 0.008]} color="#efe2c8" outline={0} />)}</group>)}
      {jaw <= 0 ? Array.from({ length: 7 }, (_, i) => <Part key={i} shape={{ s: 'box', w: 0.004, h: 0.018, d: 0.004 }} p={[(i - 3) * 0.015, -0.05 + ((i - 3) ** 2) * 0.0022, 0.113 - Math.abs(i - 3) * 0.003]} color="#5a1a1a" outline={0} />)
        : <group position={[0, -0.05 - jaw * 0.015, 0.1]}><Part shape={{ s: 'sphere', r: 0.05 }} sc={[1.05, 0.35 + jaw * 0.5, 0.4]} color="#14040a" outline={0.1} />{Array.from({ length: 9 }, (_, i) => [1, -1].map((d) => <Part key={`${i}${d}`} shape={{ s: 'cone', r: 0.005, h: 0.022 }} p={[(i - 4) * 0.0105, d * (0.018 + jaw * 0.022) * Math.sqrt(1 - ((i - 4) / 5) ** 2), 0.02]} r={[d > 0 ? Math.PI : 0, 0, 0]} color="#efe7cf" outline={0} />))}</group>}
    </group>
  </group>
);
