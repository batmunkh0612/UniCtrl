// "Kee", our own pixel mascot: an emerald keycap with little legs. Pixel art drawn as crisp SVG rects.
import React from 'react';

const BODY = [
  '...XXXXXXXXXX...',
  '..XTTTTTTTTTTX..',
  '.XTTTTTTTTTTTTX.',
  '.XTTTTTTTTTTTTX.',
  '.XTTTEETTTEETTX.',
  '.XTTTEETTTEETTX.',
  '.XTTTTTTTTTTTTX.',
  '.XSTTTTTTTTTTSX.',
  '.XSSSSSSSSSSSSX.',
  '.XSSSSSSSSSSSSX.',
  '..XSSSSSSSSSSX..',
  '...XXXXXXXXXX...',
  '....LL....LL....',
  '....LL....LL....',
];
// happy eyes: little upward arcs
const HAPPY: [number, number][] = [[4, 4], [5, 3], [6, 4], [10, 4], [11, 3], [12, 4]];
const COLORS: Record<string, string> = {X: '#065f46', T: '#6ee7b7', S: '#10b981', E: '#04110c', L: '#047857'};

export const Mascot: React.FC<{
  px: number; // size of one pixel
  x: number;
  y: number; // feet position (bottom centre)
  hop?: number; // 0..1 height of a hop, in body heights
  squash?: number; // -0.2 .. 0.2
  tilt?: number; // degrees
  mood?: 'normal' | 'happy';
  flip?: boolean;
  children?: React.ReactNode; // props drawn in the same pixel space (16 x 14 grid)
}> = ({px, x, y, hop = 0, squash = 0, tilt = 0, mood = 'normal', flip = false, children}) => {
  const w = 16 * px;
  const h = 14 * px;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h - hop * h, width: w, height: h}}>
      <div style={{
        position: 'absolute', left: '15%', right: '15%', bottom: -px * 0.8 - hop * h, height: px * 1.4, borderRadius: '50%',
        background: 'rgba(20,40,80,0.18)', transform: `scaleX(${(1 - hop * 0.5).toFixed(3)})`,
      }} />
      <svg width={w} height={h} viewBox="0 0 16 14" shapeRendering="crispEdges" style={{
        position: 'absolute', inset: 0, overflow: 'visible', transformOrigin: '50% 100%',
        transform: `scale(${((flip ? -1 : 1) * (1 + squash)).toFixed(4)}, ${(1 - squash).toFixed(4)}) rotate(${tilt}deg)`,
      }}>
        {BODY.flatMap((row, r) => row.split('').map((ch, c) => {
          if (ch === '.') return null;
          if (ch === 'E' && mood === 'happy') return <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill={COLORS.T} />;
          return <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill={COLORS[ch]} />;
        }))}
        {mood === 'happy' && HAPPY.map(([c, r]) => <rect key={`h${c}-${r}`} x={c} y={r} width={1} height={1} fill={COLORS.E} />)}
        <rect x={3} y={2} width={3} height={1} fill="#d1fae5" opacity={0.8} />
        {children}
      </svg>
    </div>
  );
};

// a pixel magnifying glass the mascot holds out to the right, in the mascot's grid units
export const Magnifier: React.FC<{lens?: number}> = ({lens = 1}) => (
  <g transform={`translate(14 2) scale(${lens})`}>
    <rect x={2} y={0} width={4} height={1} fill="#1f2937" />
    <rect x={1} y={1} width={1} height={4} fill="#1f2937" />
    <rect x={6} y={1} width={1} height={4} fill="#1f2937" />
    <rect x={2} y={5} width={4} height={1} fill="#1f2937" />
    <rect x={2} y={1} width={4} height={4} fill="#bfdbfe" opacity={0.55} />
    <rect x={0} y={6} width={1} height={1} fill="#7c4a1d" />
    <rect x={-1} y={7} width={1} height={1} fill="#7c4a1d" />
  </g>
);
