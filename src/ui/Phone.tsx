import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { captionFont } from './Subtitle';
import { noise1 } from '../engine/noise';

/** Insert shot: phone lock screen in a shaking hand, a notification slides in at `notifyAt` (local frames). */
export const PhoneInsert: React.FC<{ time: string; sender: string; message: string; notifyAt: number }> = ({ time, sender, message, notifyAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = spring({ frame: f - notifyAt, fps, config: { damping: 14 } });
  const zoom = interpolate(f, [0, 60], [1, 1.12]);
  const sx = noise1(31, f * 0.15) * 10, sy = noise1(32, f * 0.15) * 10;
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 45%, #1b1f3a 0%, #05050a 70%)', fontFamily: captionFont }}>
      <div style={{ position: 'absolute', left: '50%', top: '46%', width: 620, height: 1220, transform: `translate(-50%,-50%) translate(${sx}px,${sy}px) scale(${zoom}) rotate(-3deg)`,
        borderRadius: 80, background: '#121218', padding: 22, boxShadow: '0 0 160px rgba(120,170,255,.35)' }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 60, overflow: 'hidden', position: 'relative',
          background: 'linear-gradient(170deg,#2b3d7a 0%,#5a3f84 55%,#1c1530 100%)' }}>
          <div style={{ position: 'absolute', top: 150, width: '100%', textAlign: 'center', color: '#fff', fontSize: 150, fontWeight: 700, letterSpacing: 2 }}>{time}</div>
          <div style={{ position: 'absolute', left: 30, right: 30, top: 420, transform: `translateY(${(1 - n) * -260}px)`, opacity: n,
            background: 'rgba(245,245,250,.88)', borderRadius: 36, padding: '26px 30px', color: '#16131c' }}>
            <div style={{ fontSize: 40, fontWeight: 700 }}>{sender}</div>
            <div style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.35, marginTop: 6 }}>{message}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
