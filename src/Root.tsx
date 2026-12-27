import React from 'react';
import { Composition } from 'remotion';
import { Episode, EpisodeDef } from './engine/Episode';
import { FPS } from './engine/cues';

// Every src/episodes/<name>/index.tsx default-exports an EpisodeDef and becomes a composition.
declare const require: { context(dir: string, deep: boolean, re: RegExp): { keys(): string[]; (k: string): { default: EpisodeDef } } };
const ctx = require.context('./episodes', true, /^\.\/[^/]+\/index\.tsx$/);
// props must be JSON, and a def holds functions, so each one is closed over by its own component
const episodes = ctx.keys().map((k) => { const def = ctx(k).default; return { def, C: () => (def.Shell ? <def.Shell def={def} /> : <Episode def={def} />) }; });

export const Root: React.FC = () => (
  <>
    {episodes.map(({ def, C }) => (
      <Composition key={def.id} id={def.id} component={C} durationInFrames={def.duration} fps={FPS} width={1080} height={1920} />
    ))}
  </>
);
