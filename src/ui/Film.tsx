import React from 'react';
import { useCurrentFrame } from 'remotion';
/** Vignette + per-frame film grain (seeded by frame, deterministic). */
export const Film: React.FC<{ grain?: number; vignette?: number }> = ({ grain = 0.09, vignette = 0.75 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: grain, mixBlendMode: 'overlay' }}>
        <filter id={`g${f}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 997} /></filter>
        <rect width="100%" height="100%" filter={`url(#g${f})`} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,${vignette}) 100%)` }} />
    </>
  );
};
