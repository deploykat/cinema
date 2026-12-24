import React from 'react';
import { useCurrentFrame } from 'remotion';
import { captionFont } from './Subtitle';
import { noise1 } from '../engine/noise';

/** Insert shot: a voice call on a phone screen. level 0..1 per local frame drives the sound bars. */
export const CallInsert: React.FC<{ name: string; status: string; level: (f: number) => number }> = ({ name, status, level }) => {
  const f = useCurrentFrame(), v = level(f);
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 42%, #27333d 0%, #07090c 72%)', fontFamily: captionFont, color: '#fff' }}>
      <div style={{ position: 'absolute', left: '50%', top: '41%', width: 640, height: 1180, borderRadius: 84, background: '#101216', padding: 22, boxShadow: '0 0 170px rgba(110,190,255,.3)',
        transform: `translate(-50%,-50%) translate(${noise1(31, f * 0.12) * 9}px,${noise1(32, f * 0.12) * 9}px) scale(${1 + f * 0.0006}) rotate(-3deg)` }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 64, background: 'linear-gradient(170deg,#20465a,#18222f 60%,#0d1118)', textAlign: 'center', overflow: 'hidden', position: 'relative' }}>
          <div style={{ marginTop: 130, fontSize: 40, opacity: 0.7 }}>{status}</div>
          <div style={{ marginTop: 10, fontSize: 84 }}>{name}</div>
          <div style={{ margin: '50px auto 0', width: 230, height: 230, borderRadius: 200, background: '#0a0d12', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            {[0.5, 0.8, 1, 0.75, 0.45].map((k, i) => <div key={i} style={{ width: 16, borderRadius: 9, background: '#7fd0ff', height: 14 + 130 * k * v * (0.75 + 0.25 * noise1(40 + i, f * 0.4)) }} />)}
          </div>
          <div style={{ position: 'absolute', left: '50%', bottom: 90, width: 120, height: 120, marginLeft: -60, borderRadius: 99, background: '#e5484d' }} />
        </div>
      </div>
    </div>
  );
};
/** Eyelids closing over the picture. a = 0 open .. 1 shut. */
export const Lids: React.FC<{ a: number }> = ({ a }) => a <= 0 ? null : (
  <>{[0, 1].map((b) => <div key={b} style={{ position: 'absolute', left: '-30%', width: '160%', height: '75%', [b ? 'bottom' : 'top']: `${-75 + a * 53}%`, background: '#050305', borderRadius: b ? '50% 50% 0 0 / 22% 22% 0 0' : '0 0 50% 50% / 0 0 22% 22%' }} />)}</>
);
