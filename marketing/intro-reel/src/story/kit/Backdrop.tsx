// Grounds for the story reel: the reference's pastel "paper", a warm variant for the CTA, a blue one for
// "Want it?", deep space with a planet's rim for the objection beat, and full-bleed photos with a slow drift.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {T, alpha, rand} from '../theme';

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.06}) => (
  <AbsoluteFill style={{backgroundImage: GRAIN, opacity, mixBlendMode: 'multiply', pointerEvents: 'none'}} />
);

type Blob = {x: number; y: number; r: number; color: string; a: number};
const PALETTES: Record<'cool' | 'warm', {base: string; blobs: Blob[]}> = {
  cool: {
    base: T.paper,
    blobs: [
      {x: 0.15, y: 0.18, r: 760, color: '#cfdbff', a: 0.9},
      {x: 0.9, y: 0.35, r: 700, color: '#e7defb', a: 0.85},
      {x: 0.2, y: 0.85, r: 820, color: '#dbe4ff', a: 0.8},
      {x: 0.85, y: 0.92, r: 640, color: '#fbe6dc', a: 0.55},
      {x: 0.5, y: 0.5, r: 620, color: '#ffffff', a: 0.9},
    ],
  },
  warm: {
    base: '#f6eef0',
    blobs: [
      {x: 0.2, y: 0.12, r: 760, color: '#fde2cf', a: 0.9},
      {x: 0.9, y: 0.3, r: 700, color: '#ecdffb', a: 0.85},
      {x: 0.15, y: 0.8, r: 800, color: '#dfe6ff', a: 0.85},
      {x: 0.85, y: 0.88, r: 700, color: '#fbe0e8', a: 0.6},
      {x: 0.5, y: 0.5, r: 600, color: '#ffffff', a: 0.85},
    ],
  },
};

// soft mesh gradient: blurred colour fields that drift a few pixels, plus film grain
export const Pastel: React.FC<{f: number; tone?: 'cool' | 'warm'; children?: React.ReactNode}> = ({f, tone = 'cool', children}) => {
  const p = PALETTES[tone];
  return (
    <AbsoluteFill style={{background: p.base, overflow: 'hidden'}}>
      {p.blobs.map((b, i) => {
        const dx = Math.sin(f / 90 + i * 1.7) * 40;
        const dy = Math.cos(f / 110 + i * 2.3) * 30;
        return (
          <div key={i} style={{
            position: 'absolute', left: b.x * 1080 - b.r + dx, top: b.y * 1920 - b.r + dy, width: b.r * 2, height: b.r * 2,
            borderRadius: '50%', background: `radial-gradient(circle, ${alpha(b.color, b.a)} 0%, ${alpha(b.color, 0)} 70%)`,
          }} />
        );
      })}
      {children}
      <Grain />
    </AbsoluteFill>
  );
};

export const BlueField: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 70% at 50% ${40 + Math.sin(f / 60) * 3}%, #7ea2ff 0%, #4a76f5 45%, #2a55e6 100%)`}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 40% at 50% 15%, rgba(255,255,255,0.35), transparent 70%)'}} />
    {children}
    <Grain opacity={0.05} />
  </AbsoluteFill>
);

// deep space, a field of faint stars, and a planet whose lit rim rises into frame
export const Space: React.FC<{f: number; rise: number; children?: React.ReactNode}> = ({f, rise, children}) => {
  const R = 1500;
  const cy = 1920 + R - 300 * rise;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse 120% 80% at 50% 100%, #0b1430 0%, ${T.space} 60%)`, overflow: 'hidden'}}>
      {Array.from({length: 90}, (_, i) => {
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / (20 + rand(i) * 30) + i));
        return (
          <div key={i} style={{
            position: 'absolute', left: rand(i * 3 + 1) * 1080, top: rand(i * 7 + 2) * 1500, width: 2 + rand(i) * 2, height: 2 + rand(i) * 2,
            borderRadius: 2, background: '#cfd8ff', opacity: 0.25 * tw,
          }} />
        );
      })}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="atmo" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.9" stopColor="#2f5cf0" stopOpacity="0" />
            <stop offset="0.965" stopColor="#3f6dff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#3f6dff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="planet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0c1a44" />
            <stop offset="0.12" stopColor="#050a1c" />
          </linearGradient>
          <filter id="rimGlow" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>
        <circle cx={540} cy={cy} r={R + 90} fill="url(#atmo)" />
        <circle cx={540} cy={cy} r={R} fill="url(#planet)" />
        <circle cx={540} cy={cy} r={R} fill="none" stroke="#6f8fff" strokeWidth={14} filter="url(#rimGlow)" opacity={0.9} />
        <circle cx={540} cy={cy} r={R} fill="none" stroke="#b9c9ff" strokeWidth={3} />
      </svg>
      {children}
    </AbsoluteFill>
  );
};

// a full-bleed photo; x/y pan in px, s scale (1 = cover)
export const Photo: React.FC<{src: string; s?: number; x?: number; y?: number; blur?: number; style?: React.CSSProperties}> = ({src, s = 1, x = 0, y = 0, blur = 0, style}) => (
  <AbsoluteFill style={{overflow: 'hidden', ...style}}>
    <Img src={staticFile(`photos/${src}`)} style={{
      position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
      transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(4)})`,
      filter: blur > 0.05 ? `blur(${blur.toFixed(1)}px)` : undefined,
    }} />
  </AbsoluteFill>
);
