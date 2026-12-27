import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { Sub } from '../engine/cues';
import { captionFont as font } from '../ui/Subtitle';

/** 2D parts of an explainer. The picture is the top TOP px; the panel fills the rest. Readable area of the panel: x 50..930, y up to 1590. */
export const TOP = 1070, INK = '#16202c', PANEL = '#0e1826', LINE = 'rgba(255,255,255,.14)';
const L = 50, R = 930;

export const Header: React.FC<{ series: string; title: string; tag: string }> = ({ series, title, tag }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 470, padding: '150px 50px 0', boxSizing: 'border-box', fontFamily: font, color: INK, background: 'linear-gradient(#d3d8df 0, #d3d8dfee 290px, #d3d8df00 100%)' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 30, fontWeight: 700, letterSpacing: 1, color: '#0c7d70', borderBottom: `3px solid ${INK}33`, paddingBottom: 8 }}><span>{series}</span><span style={{ color: '#5b6675' }}>{tag}</span></div>
    <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1.3 }}>{title}</div>
  </div>
);
/** Bar 0..1 with a label on the left and a value on the right. */
export const Meter: React.FC<{ label: string; v: number; c: string; y: number; x?: number; big?: boolean; value?: string; o?: number }> = ({ label, v, c, y, x = L, big, value, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, width: R - x, top: y, display: 'flex', alignItems: 'center', gap: 20, fontFamily: font, fontWeight: 700, fontSize: big ? 36 : 40, color: big ? c : '#fff', opacity: o }}>
    <div style={{ width: big ? 330 : 200, whiteSpace: 'nowrap' }}>{label}</div>
    <div style={{ flex: 1, height: big ? 22 : 26, borderRadius: 13, background: '#3a4a5c', overflow: 'hidden' }}><div style={{ width: `${Math.max(0, Math.min(1, v)) * 100}%`, height: '100%', background: c, borderRadius: 13 }} /></div>
    {value !== undefined && <div style={{ width: 110, textAlign: 'right', color: '#fff' }}>{value}</div>}
  </div>
);
/** Round window for the close-up render. */
export const Inset: React.FC<{ x: number; y: number; d: number; c: string; o: number; children: React.ReactNode }> = ({ x, y, d, c, o, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: d, height: d, borderRadius: '50%', overflow: 'hidden', border: `6px solid ${c}`, boxSizing: 'content-box', opacity: o, background: '#d3d8df' }}>{children}</div>
);
/** One segment per beat; the current one fills as it plays. Not used: the owner does not want a progress bar (2026-12-27). */
export const Progress: React.FC<{ beats: number[]; end: number; y: number }> = ({ beats, end, y }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: L, width: R - L, top: y, display: 'flex', gap: 10 }}>
      {beats.map((b, i) => { const to = beats[i + 1] ?? end, t = Math.max(0, Math.min(1, (f - b) / (to - b))); return <div key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: '#3a4a5c', overflow: 'hidden' }}><div style={{ width: `${t * 100}%`, height: '100%', background: '#fff' }} /></div>; })}
    </div>
  );
};
export const Caption: React.FC<{ subs: Sub[]; y: number }> = ({ subs, y }) => {
  const f = useCurrentFrame(), s = subs.find((x) => f >= x.from && f < x.to);
  if (!s) return null;
  const o = interpolate(f, [s.from, s.from + 4, s.to - 4, s.to], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <div style={{ position: 'absolute', left: L, width: R - L, top: y, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: font, fontWeight: 700, fontSize: 58, lineHeight: 1.4, textAlign: 'center', whiteSpace: 'pre-line', color: s.color ?? '#fff', opacity: o }}>{s.text}</div>;
};
/** Ring drawn on the picture around the part being named. */
export const Spot: React.FC<{ x: number; y: number; r: number; c: string; o: number }> = ({ x, y, r, c, o }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `6px solid ${c}`, boxShadow: `0 0 0 10px ${c}33`, opacity: o }} />
);
export const Tag: React.FC<{ x: number; y: number; text: string; c: string; o: number }> = ({ x, y, text, c, o }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', fontFamily: font, fontWeight: 700, fontSize: 34, color: '#fff', background: c, padding: '2px 20px', borderRadius: 24, opacity: o, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(0,0,0,.25)' }}>{text}</div>
);
