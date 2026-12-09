// Type as the reference sets it: a sentence laid out in pale grey that darkens word by word as it is read,
// accent words in serif italic or the blue gradient, glass pills over photos, and a blur-in for big words.
import React from 'react';
import {BLUE_TEXT, EASE, SANS, SERIF, T, alpha, mix, ramp} from '../theme';

export type Wd = {
  text: string;
  at: number; // frame the word is spoken
  accent?: 'serif' | 'blue' | 'serifBlue' | 'emerald';
  hidden?: boolean; // not pre-laid in grey: blurs in on its frame
};

const accentStyle = (a: Wd['accent'], size: number): React.CSSProperties => {
  if (a === 'serif') return {fontFamily: SERIF, fontWeight: 400, fontStyle: 'italic', fontSize: size * 1.12, letterSpacing: '-0.01em'};
  if (a === 'serifBlue') return {fontFamily: SERIF, fontWeight: 400, fontStyle: 'italic', fontSize: size * 1.12, letterSpacing: '-0.01em', ...BLUE_TEXT};
  if (a === 'blue') return BLUE_TEXT;
  if (a === 'emerald') return {fontFamily: SERIF, fontWeight: 400, fontStyle: 'italic', fontSize: size * 1.12, color: T.emeraldDeep};
  return {};
};

export const Karaoke: React.FC<{
  f: number;
  words: Wd[];
  size: number;
  weight?: number;
  color?: string;
  future?: string;
  align?: 'center' | 'left';
  maxWidth?: number;
  lineHeight?: number;
  style?: React.CSSProperties;
}> = ({f, words, size, weight = 600, color = T.ink, future = T.future, align = 'center', maxWidth = 960, lineHeight = 1.12, style}) => (
  <div style={{
    display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', alignItems: 'baseline',
    columnGap: size * 0.26, rowGap: size * 0.08, maxWidth, fontFamily: SANS, fontSize: size, fontWeight: weight,
    letterSpacing: '-0.035em', lineHeight, ...style,
  }}>
    {words.map((w, i) => {
      const p = ramp(f, w.at - 3, 7, EASE.out);
      const acc = accentStyle(w.accent, size);
      if (w.hidden) {
        const e = ramp(f, w.at - 3, 9, EASE.snappy);
        return (
          <span key={i} style={{
            display: 'inline-block', color, ...acc, opacity: Math.min(1, e * 1.5),
            transform: `translateY(${((1 - e) * size * 0.25).toFixed(1)}px)`, filter: e < 0.98 ? `blur(${((1 - e) * 10).toFixed(1)}px)` : undefined,
          }}>
            {w.text}
          </span>
        );
      }
      return (
        <span key={i} style={{position: 'relative', display: 'inline-block'}}>
          <span style={{color: future, ...acc, ...(w.accent === 'blue' || w.accent === 'serifBlue' ? {backgroundImage: 'none', color: future} : {}), opacity: 1 - p}}>
            {w.text}
          </span>
          <span style={{position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', color, ...acc, opacity: p}}>{w.text}</span>
        </span>
      );
    })}
  </div>
);

// a big word that slides in from the left behind a motion blur (the reference's "videos")
export const BigReveal: React.FC<{f: number; at: number; text: string; size: number; style?: React.CSSProperties}> = ({f, at, text, size, style}) => {
  const e = ramp(f, at - 2, 14, EASE.snappy);
  return (
    <div style={{
      fontFamily: SANS, fontSize: size, fontWeight: 800, letterSpacing: '-0.055em', lineHeight: 0.98, ...BLUE_TEXT,
      opacity: Math.min(1, e * 1.4), transform: `translateX(${((1 - e) * -160).toFixed(1)}px) scaleX(${mix(1.12, 1, e).toFixed(4)})`,
      filter: e < 0.98 ? `blur(${((1 - e) * 22).toFixed(1)}px)` : undefined, transformOrigin: '0% 50%', ...style,
    }}>
      {text}
    </div>
  );
};

// translucent pill with white type, for captions over photos
export const GlassPill: React.FC<{f: number; at: number; text: string; x: number; y: number; out?: number; size?: number}> = ({
  f, at, text, x, y, out = Infinity, size = 50,
}) => {
  const e = ramp(f, at - 2, 12, EASE.back);
  const o = 1 - ramp(f, out, 8, EASE.swift);
  if (e <= 0 || o <= 0) return null;
  return (
    <div style={{
      position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${(0.7 + 0.3 * e).toFixed(4)})`,
      opacity: Math.min(1, e * 2) * o, padding: `${size * 0.42}px ${size * 0.85}px`, borderRadius: 999, whiteSpace: 'nowrap',
      background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(14px) saturate(140%)', WebkitBackdropFilter: 'blur(14px) saturate(140%)',
      border: '2px solid rgba(255,255,255,0.6)', boxShadow: '0 14px 36px -12px rgba(15,35,90,0.45)',
      fontFamily: SANS, fontSize: size, fontWeight: 700, letterSpacing: '-0.02em', color: '#ffffff', textShadow: '0 1px 8px rgba(10,30,80,0.35)',
    }}>
      {text}
    </div>
  );
};

export const Cursor: React.FC<{x: number; y: number; s?: number; press?: number; opacity?: number}> = ({x, y, s = 1, press = 0, opacity = 1}) => (
  <svg width={60} height={60} viewBox="0 0 30 30" style={{
    position: 'absolute', left: x, top: y, transform: `scale(${(s * (1 - 0.12 * press)).toFixed(4)})`, transformOrigin: '2px 2px', opacity,
    filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))', overflow: 'visible',
  }}>
    <path d="M2 2 L2 24 L8 18.5 L12 27 L16 25.3 L12 17 L20 17 Z" fill="#ffffff" stroke="#111" strokeWidth={1.5} strokeLinejoin="round" />
  </svg>
);

// the reference's blue text-selection highlight sweeping across a span
export const Highlight: React.FC<{f: number; at: number; dur?: number; children: React.ReactNode; color?: string}> = ({f, at, dur = 10, children, color = T.blue}) => {
  const p = ramp(f, at, dur, EASE.swift);
  return (
    <span style={{position: 'relative', display: 'inline-block', padding: '0 0.06em'}}>
      <span style={{position: 'absolute', left: 0, top: '8%', bottom: '4%', width: `${(p * 100).toFixed(1)}%`, background: alpha(color, 0.9), borderRadius: 6}} />
      <span style={{position: 'relative'}}>{children}</span>
    </span>
  );
};
