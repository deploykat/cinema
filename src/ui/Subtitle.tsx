import React from 'react';
import { interpolate, useCurrentFrame, spring, useVideoConfig } from 'remotion';
import type { Sub } from '../engine/cues';
import { loadFont } from '@remotion/google-fonts/Kanit';
const { fontFamily } = loadFont('normal', { weights: ['700'], subsets: ['thai', 'latin'] });

/** Big Thai caption, pops in, kept inside the vertical-video safe zone (default y 1290). */
export const Subtitle: React.FC<{ subs: Sub[] }> = ({ subs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = subs.find((x) => frame >= x.from && frame < x.to);
  if (!s) return null;
  const pop = spring({ frame: frame - s.from, fps, config: { damping: 12, stiffness: 220 } });
  const out = interpolate(frame, [s.to - 5, s.to], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', left: 50, right: 150, top: s.y ?? 1290, display: 'flex', justifyContent: 'center' }}>
      <div style={{
        fontFamily, fontWeight: 700, fontSize: 72, lineHeight: 1.35, textAlign: 'center', textWrap: 'balance', whiteSpace: 'pre-line', color: s.color ?? '#fff',
        WebkitTextStroke: '10px #120c14', paintOrder: 'stroke fill', textShadow: '0 6px 18px rgba(0,0,0,.6)',
        transform: `scale(${0.7 + pop * 0.3})`, opacity: out,
      }}>{s.text}</div>
    </div>
  );
};
export { fontFamily as captionFont };
