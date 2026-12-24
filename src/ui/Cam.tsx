import React from 'react';
import { captionFont } from './Subtitle';
import { rand } from '../engine/noise';
/** Security camera look. */
export const Cctv: React.FC<{ f: number; name: string; time: string }> = ({ f, name, time }) => (
  <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,20,16,.28) 0 3px, transparent 3px 7px), rgba(60,150,120,.12)', color: '#d8fff0', fontFamily: 'Menlo, monospace', fontSize: 46, fontWeight: 700, textShadow: '0 0 12px #0a3a2a' }}>
    <div style={{ position: 'absolute', left: 60, top: 180 }}>{name}</div><div style={{ position: 'absolute', right: 60, top: 180 }}>{f % 30 < 18 ? '● ' : '  '}REC</div><div style={{ position: 'absolute', left: 60, top: 1130 }}>{time}:{String(Math.floor(f / 30) % 60).padStart(2, '0')}</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: `${(f * 3.1) % 120 - 10}%`, height: 90, background: 'rgba(200,255,235,.07)' }} />{rand(5, f) > 0.94 && <div style={{ position: 'absolute', left: 0, right: 0, top: `${rand(6, f) * 90}%`, height: 26, background: 'rgba(230,255,245,.35)' }} />}
  </div>
);
/** Phone camera: a yellow box per face, [x, y, size] in px. */
export const Selfie: React.FC<{ boxes: [number, number, number][] }> = ({ boxes }) => (
  <div style={{ position: 'absolute', inset: 0 }}>
    {boxes.map(([x, y, s], i) => <div key={i} style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, border: '7px solid #ffd84a', borderRadius: 18, boxShadow: '0 0 16px rgba(0,0,0,.6)' }} />)}
    <div style={{ position: 'absolute', left: '50%', top: 1560, width: 150, height: 150, marginLeft: -75, borderRadius: 99, border: '9px solid #fff', background: 'rgba(255,255,255,.75)' }} />
  </div>
);
/** A photo open in the gallery. */
export const Photo: React.FC<{ n: string; time: string }> = ({ n, time }) => (
  <div style={{ position: 'absolute', inset: 0, border: '26px solid #0c0c10', borderTopWidth: 190, borderBottomWidth: 330, fontFamily: captionFont, color: '#fff' }}>
    <div style={{ position: 'absolute', top: -120, left: 40, fontSize: 50 }}>{time}</div><div style={{ position: 'absolute', top: -120, right: 40, fontSize: 50, opacity: 0.7 }}>{n}</div>
  </div>
);
/** Chat bubbles over the picture, newest last. */
export const Chat: React.FC<{ rows: string[] }> = ({ rows }) => (
  <div style={{ position: 'absolute', left: 60, right: 60, top: 190, display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'flex-start', fontFamily: captionFont }}>
    {rows.map((t) => <div key={t} style={{ background: '#ffffff', color: '#17181d', fontSize: 52, lineHeight: 1.35, padding: '22px 36px', borderRadius: 40, borderBottomLeftRadius: 8, boxShadow: '0 8px 30px rgba(0,0,0,.45)' }}>{t}</div>)}
  </div>
);
/** White border of a printed photo. */
export const Print: React.FC = () => <div style={{ position: 'absolute', inset: 0, border: '46px solid #f4efe4', borderBottomWidth: 300, boxShadow: 'inset 0 0 160px rgba(60,30,10,.5)' }} />;
/** Old tube TV: scan lines and a rounded dark frame. */
export const Tube: React.FC<{ f: number }> = ({ f }) => <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.34) 0 4px, transparent 4px 9px), rgba(120,150,190,.14)', boxShadow: 'inset 0 0 0 40px #0b0a0c, inset 0 0 240px 90px #000', borderRadius: 60 }}><div style={{ position: 'absolute', left: 0, right: 0, top: `${(f * 2.3) % 120 - 10}%`, height: 120, background: 'rgba(220,235,255,.1)' }} /></div>;
