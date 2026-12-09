import type {CSSProperties} from 'react';
import {Easing} from 'remotion';
import {loadFont as loadJakarta} from '@remotion/google-fonts/PlusJakartaSans';
import {loadFont as loadInstrument} from '@remotion/google-fonts/InstrumentSerif';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';
import {loadFont as loadManrope} from '@remotion/google-fonts/Manrope';
import {loadFont as loadLora} from '@remotion/google-fonts/Lora';
import {LANG} from './lang';

// Plus Jakarta Sans and Instrument Serif have no Cyrillic: the Mongolian reel uses Manrope and Lora italic, the
// closest faces that carry Ө and Ү
const WEIGHTS = ['400', '500', '600', '700', '800'] as const;
export const {fontFamily: SANS} = LANG === 'mn'
  ? loadManrope('normal', {weights: [...WEIGHTS], subsets: ['latin', 'cyrillic', 'cyrillic-ext']})
  : loadJakarta('normal', {weights: [...WEIGHTS], subsets: ['latin']});
export const {fontFamily: SERIF} = LANG === 'mn'
  ? loadLora('italic', {weights: ['400'], subsets: ['latin', 'cyrillic', 'cyrillic-ext']})
  : loadInstrument('italic', {weights: ['400'], subsets: ['latin']});
export const {fontFamily: MONO} = loadMono('normal', {weights: ['500', '600'], subsets: LANG === 'mn' ? ['latin', 'cyrillic', 'cyrillic-ext'] : ['latin']});

export const W = 1080;
export const H = 1920;
export const CX = W / 2;
export const CY = H / 2;

// Taken from the reference: pastel paper, slate ink, words not yet spoken in pale grey, one blue accent.
// UniCtrl's emerald is kept for the brand moments only, as the reference keeps Claude's coral.
export const T = {
  ink: '#262a35',
  ink2: '#5d6475',
  future: '#c3c8d4',
  blue: '#2f5cf0',
  blueLight: '#6f8fff',
  emerald: '#10b981',
  emeraldLight: '#34d399',
  emeraldDeep: '#047857',
  paper: '#eef0fb',
  space: '#03050c',
  iconDark: '#04110c',
};

export const BLUE_TEXT: CSSProperties = {
  backgroundImage: `linear-gradient(100deg, ${T.blue} 0%, #4a73ff 55%, ${T.blueLight} 100%)`,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

export const EASE = {
  linear: (t: number) => t,
  snappy: Easing.bezier(0.16, 1, 0.3, 1),
  out: Easing.bezier(0.22, 1, 0.36, 1),
  smooth: Easing.bezier(0.65, 0, 0.35, 1),
  swift: Easing.bezier(0.4, 0, 0.2, 1),
  inQuad: Easing.bezier(0.55, 0.085, 0.68, 0.53),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
  softBack: Easing.bezier(0.3, 1.25, 0.5, 1),
};

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const ramp = (f: number, start: number, dur: number, ease: (t: number) => number = EASE.snappy) =>
  ease(clamp01((f - start) / Math.max(1e-6, dur)));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
export const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
