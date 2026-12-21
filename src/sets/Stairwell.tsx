import React from 'react';
import { Part } from '../engine/toon';

/*
 Upstairs hallway into a stairwell (metres): hall floor y=0, z -1..4; 10 steps go down toward -z to the
 lower floor y=-2.2 at z=-3.7, which runs to z=-7. Corridor x -1.1..1.1. Dark side doorway in the right wall, z -0.95..0.05.
*/
export const LOWER_Y = -2.2;
const WALL = '#7d6f96', WOOD = '#8a5a3c', TREAD = '#a06c48', TRIM = '#e8e2d0';
export interface StairState { hall: number; down: number } // light levels 0..1

export const Stairwell: React.FC<{ s: StairState }> = ({ s }) => (
  <group>
    <ambientLight color="#5a5f9a" intensity={0.12 + s.hall * 0.3} />
    <pointLight position={[-0.7, 2.1, 1.3]} color="#ffb876" intensity={s.hall * 7} distance={7} decay={1.6} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.003} />
    <pointLight position={[0.3, 0.2, -5.6]} color="#7f93ff" intensity={s.down * 5} distance={5} decay={1.5} />

    <Part shape={{ s: 'box', w: 2.2, h: 0.12, d: 5 }} p={[0, -0.06, 1.5]} color={WOOD} outline={0} />
    {Array.from({ length: 6 }, (_, i) => <Part key={i} shape={{ s: 'box', w: 0.012, h: 0.002, d: 5 }} p={[-0.9 + i * 0.36, 0.002, 1.5]} color="#6a432c" outline={0} shadow={false} />)}
    <Part shape={{ s: 'box', w: 0.8, h: 0.012, d: 3.6 }} p={[0, 0.008, 1.7]} color="#a84a4a" outline={0} />
    {Array.from({ length: 10 }, (_, i) => (
      <group key={i} position={[0, -0.22 * (i + 1), -1 - 0.27 * (i + 0.5)]}>
        <Part shape={{ s: 'box', w: 2.2, h: 0.05, d: 0.31 }} p={[0, -0.025, 0.01]} color={TREAD} outline={0.012} />
        <Part shape={{ s: 'box', w: 2.2, h: 0.22, d: 0.03 }} p={[0, 0.08, 0.13]} color={WOOD} outline={0} />
      </group>
    ))}
    <Part shape={{ s: 'box', w: 2.2, h: 0.1, d: 3.4 }} p={[0, LOWER_Y - 0.05, -5.4]} color={WOOD} outline={0} />
    {/* walls: left whole, right split around the doorway */}
    <Part shape={{ s: 'box', w: 0.1, h: 5, d: 11.2 }} p={[-1.15, 0.2, -1.5]} color={WALL} outline={0} />
    <Part shape={{ s: 'box', w: 0.1, h: 5, d: 6.15 }} p={[1.15, 0.2, -4.02]} color={WALL} outline={0} />
    <Part shape={{ s: 'box', w: 0.1, h: 5, d: 4 }} p={[1.15, 0.2, 2.05]} color={WALL} outline={0} />
    <Part shape={{ s: 'box', w: 0.1, h: 0.7, d: 1.1 }} p={[1.15, 2.4, -0.45]} color={WALL} outline={0} />
    <Part shape={{ s: 'box', w: 0.1, h: 3, d: 1.6 }} p={[2.2, 1, -0.45]} color="#0a0810" outline={0} />
    {[-0.98, 0.08].map((z) => <Part key={z} shape={{ s: 'box', w: 0.16, h: 2.1, d: 0.09 }} p={[1.1, 1.05, z]} color={TRIM} outline={0.03} />)}
    <Part shape={{ s: 'box', w: 0.16, h: 0.09, d: 1.15 }} p={[1.1, 2.1, -0.45]} color={TRIM} outline={0.03} />
    <Part shape={{ s: 'box', w: 2.4, h: 5, d: 0.1 }} p={[0, 0.2, 4]} color={WALL} outline={0} />
    <Part shape={{ s: 'box', w: 2.4, h: 5, d: 0.1 }} p={[0, 0.2, -7]} color="#4b4566" outline={0} />
    <Part shape={{ s: 'box', w: 2.4, h: 0.1, d: 11.2 }} p={[0, 2.75, -1.5]} color="#5c5474" outline={0} />
    {/* skirting, photos, sconce, handrail */}
    {[-1.08, 1.08].map((x) => <Part key={x} shape={{ s: 'box', w: 0.03, h: 0.12, d: 3.85 }} p={[x, 0.06, 2.07]} color={TRIM} outline={0} />)}
    {[[1.6, 1.5], [2.5, 1.35]].map(([z, y]) => (
      <group key={z} position={[1.08, y, z]}>
        <Part shape={{ s: 'box', w: 0.04, h: 0.5, d: 0.4 }} color="#d8b56a" />
        <Part shape={{ s: 'box', w: 0.02, h: 0.4, d: 0.3 }} p={[-0.02, 0, 0]} color="#7da38c" outline={0} />
      </group>
    ))}
    {/* back door at the end of the hall */}
    <Part shape={{ s: 'box', w: 0.95, h: 2.05, d: 0.08 }} p={[0, 1.03, 3.94]} color="#6a3d24" outline={0.02} />
    <Part shape={{ s: 'sphere', r: 0.04 }} p={[0.34, 1, 3.87]} color="#e6c15a" />
    <Part shape={{ s: 'cone', r: 0.13, h: 0.2 }} p={[-0.98, 1.9, 1.3]} color="#f7e2b5" emissive="#ffb36b" ei={s.hall} />
    <group position={[-1.0, 0, -1]} rotation={[-Math.atan2(2.2, 2.7), 0, 0]}>
      <Part shape={{ s: 'box', w: 0.06, h: 0.06, d: 3.5 }} p={[0, 0.72, -1.6]} color="#5a3524" outline={0.04} />
    </group>
    {Array.from({ length: 5 }, (_, i) => <Part key={i} shape={{ s: 'box', w: 0.04, h: 0.9, d: 0.04 }} p={[-1.0, 0.38 - i * 0.44, -1.14 - i * 0.54]} color={TRIM} outline={0.05} />)}
  </group>
);
