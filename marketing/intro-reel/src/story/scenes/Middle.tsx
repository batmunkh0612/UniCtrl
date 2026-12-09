// Beats 5–7: the price anchor (KVM boxes people buy), "Now, just move your mouse." on the layout panel,
// and "Your cursor crosses. Your keyboard follows. Your clipboard comes too." on the other Mac.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {UniCtrlIcon} from '../../shots/UniCtrlIcon';
import {Pastel} from '../kit/Backdrop';
import {Desktop} from '../kit/Screens';
import {Cursor, Highlight, Karaoke} from '../kit/Type';
import {EASE, MONO, SANS, T, alpha, mix, ramp} from '../theme';
import {COPY, pick} from '../copy';
import {SHOTS, VO_AT, wordAt} from '../timeline';

const useF = (from: number) => useCurrentFrame() + from;

const KvmBox: React.FC<{active?: number; cables?: number}> = ({active = 0, cables = 0}) => (
  <svg width={520} height={300} viewBox="0 0 520 300" style={{overflow: 'visible'}}>
    <defs>
      <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5a616d" />
        <stop offset="0.12" stopColor="#3b4049" />
        <stop offset="1" stopColor="#1e2127" />
      </linearGradient>
    </defs>
    {cables > 0 && [
      'M70 160 C 40 230, 120 260, 90 330 S 20 420, 140 470',
      'M130 160 C 160 250, 60 270, 130 340 S 230 400, 170 480',
      'M190 160 C 230 240, 300 230, 260 320 S 160 410, 250 470',
      'M250 160 C 200 260, 330 290, 350 360 S 300 440, 380 480',
      'M326 160 C 380 240, 440 250, 420 330 S 470 420, 400 490',
      'M396 160 C 470 220, 520 300, 470 360 S 380 430, 470 490',
    ].map((d, i) => (
      <path key={i} d={d} fill="none" stroke={i % 2 ? '#2a2e35' : '#3d434d'} strokeWidth={13} strokeLinecap="round"
        strokeDasharray={520} strokeDashoffset={520 * (1 - Math.min(1, Math.max(0, cables * 1.6 - i * 0.12)))} />
    ))}
    <rect x={10} y={40} width={500} height={150} rx={24} fill="url(#metal)" />
    <rect x={22} y={46} width={476} height={3} rx={1.5} fill="#8a919d" opacity={0.6} />
    <text x={40} y={84} fontFamily={MONO} fontSize={18} fontWeight={600} fill="#9aa3b2" letterSpacing="0.18em">KVM SWITCH · 4 PORT</text>
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <circle cx={64 + i * 62} cy={112} r={6} fill={i === Math.floor(active * 3.99) ? '#4ade80' : '#14532d'} />
        <rect x={44 + i * 62} y={134} width={42} height={20} rx={3} fill="#0b0d10" />
        <rect x={50 + i * 62} y={139} width={30} height={7} rx={1} fill="#2563eb" />
      </g>
    ))}
    {[0, 1].map((i) => (
      <path key={i} d={`M ${306 + i * 70} 134 h 54 l -6 22 h -42 z`} fill="#0b0d10" />
    ))}
    <circle cx={470} cy={120} r={20} fill="#2a2e35" stroke="#6b7280" strokeWidth={3} />
  </svg>
);

const CARDS = [
  {name: '2-Port KVM Switch', sub: '2 computers · 1 desk', price: '$129', x: 120, scale: 0.72, yaw: 12, tagAt: 0},
  {name: 'KVM Pro 4K · 4-Port', sub: '4 computers · 2 monitors', price: '$389', x: 540, scale: 1.12, yaw: 0, tagAt: 4},
  {name: 'Dual-Monitor KVM', sub: '2 computers · 2 monitors', price: '$249', x: 960, scale: 0.72, yaw: -12, tagAt: 8},
];

const ProductCard: React.FC<{c: (typeof CARDS)[number]; tag: number; cables: number; pulse: number; active: number}> = ({c, tag, cables, pulse, active}) => (
  <div style={{position: 'relative', width: 600, height: 650, borderRadius: 38, background: '#ffffff', boxShadow: '0 40px 90px -30px rgba(30,50,110,0.35)', padding: 22, boxSizing: 'border-box', fontFamily: SANS}}>
    <div style={{position: 'relative', height: 400, borderRadius: 26, background: 'linear-gradient(180deg, #f4f6fa 0%, #e5e9f1 100%)', overflow: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', paddingTop: 30}}>
      <div style={{transform: 'scale(0.98)'}}><KvmBox active={active} cables={cables} /></div>
    </div>
    <div style={{marginTop: 26, fontSize: 38, fontWeight: 800, letterSpacing: '-0.03em', color: T.ink}}>{c.name}</div>
    <div style={{marginTop: 6, fontSize: 26, fontWeight: 500, color: T.ink2}}>{c.sub}</div>
    {tag > 0 && (
      <div style={{
        position: 'absolute', right: -14, top: -22, padding: '14px 26px', borderRadius: 999, background: `linear-gradient(100deg, ${T.blue}, #5b7cff)`,
        color: '#fff', fontSize: 40, fontWeight: 800, letterSpacing: '-0.02em', boxShadow: `0 14px 30px -10px ${alpha(T.blue, 0.7)}`,
        transform: `scale(${(EASE.back(Math.min(1, tag)) * (1 + 0.12 * pulse)).toFixed(4)})`,
      }}>
        {c.price}
      </div>
    )}
  </div>
);

export const Price: React.FC = () => {
  const f = useF(SHOTS.price.from);
  const from = SHOTS.price.from;
  // the first half of the sentence leaves before the second rises in, so the two never sit on top of each other
  const leave = ramp(f, wordAt(4, 5) - 5, 6, EASE.inQuad);
  const enter = ramp(f, wordAt(4, 5), 9, EASE.out);
  const push = ramp(f, wordAt(4, 9) - 4, 22, EASE.smooth);
  const cables = ramp(f, wordAt(4, 8), 26, EASE.out);
  const pulse = ramp(f, wordAt(4, 11), 4, EASE.out) * (1 - ramp(f, wordAt(4, 11) + 4, 8, EASE.out));
  return (
    <AbsoluteFill style={{opacity: ramp(f, from, 8, EASE.out)}}>
      <Pastel f={f}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', opacity: 1 - leave, filter: leave > 0.01 ? `blur(${(leave * 10).toFixed(1)}px)` : undefined, transform: `translateY(${(-leave * 70).toFixed(1)}px)`}}>
          <Karaoke f={f} size={76} weight={700} maxWidth={900} words={COPY.priceFirst.map((p) => pick(4, p))} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', opacity: enter, filter: enter < 0.99 ? `blur(${((1 - enter) * 10).toFixed(1)}px)` : undefined, transform: `translateY(${((1 - enter) * 70).toFixed(1)}px)`}}>
          <Karaoke f={f} size={76} weight={700} maxWidth={940} words={COPY.priceSecond.map((p) => pick(4, p))} />
        </div>
        <AbsoluteFill style={{transformOrigin: '540px 1000px', transform: `scale(${mix(1, 1.42, push).toFixed(4)}) translateY(${(Math.sin(f / 26) * 6).toFixed(1)}px)`, perspective: 2200}}>
          {CARDS.map((c, i) => {
            const e = ramp(f, from + 2 + i * 4, 18, EASE.snappy);
            const side = i !== 1;
            return (
              <div key={c.name} style={{
                position: 'absolute', left: c.x - 300, top: side ? 700 : 640, width: 600, height: 650, opacity: Math.min(1, e * 1.5) * (side ? 1 - push * 0.6 : 1),
                transform: `translateZ(${side ? -120 : 0}px) rotateY(${c.yaw}deg) scale(${(c.scale * mix(0.75, 1, e)).toFixed(4)})`,
                filter: side ? `blur(${(1.5 + push * 4).toFixed(1)}px)` : e < 0.98 ? `blur(${((1 - e) * 10).toFixed(1)}px)` : undefined, zIndex: side ? 0 : 1,
              }}>
                <ProductCard c={c} tag={ramp(f, wordAt(4, 4) + c.tagAt, 10, EASE.linear)} cables={side ? 0 : cables} pulse={side ? 0 : pulse} active={(f / 40) % 1} />
              </div>
            );
          })}
        </AbsoluteFill>
      </Pastel>
    </AbsoluteFill>
  );
};

export const Mouse: React.FC = () => {
  const f = useF(SHOTS.mouse.from);
  const from = SHOTS.mouse.from;
  const e = ramp(f, from, 14, EASE.snappy);
  const walk = ramp(f, wordAt(5, 2) - 2, 20, EASE.smooth);
  const crossed = walk > 0.55;
  const tile = (n: string, on: boolean) => (
    <div style={{
      width: 340, height: 230, borderRadius: 22, border: `4px solid ${on ? T.blue : '#d5dae4'}`, background: on ? alpha(T.blue, 0.06) : '#f6f7fb',
      display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 18, boxSizing: 'border-box', fontSize: 34, fontWeight: 700, color: on ? T.blue : T.ink2,
    }}>
      {n}
    </div>
  );
  return (
    <AbsoluteFill>
      <Pastel f={f}>
        <AbsoluteFill style={{perspective: 2400}}>
          <div style={{
            position: 'absolute', left: 70, top: 470, width: 940, height: 980, borderRadius: 44, background: '#ffffff', fontFamily: SANS,
            boxShadow: '0 50px 100px -40px rgba(30,50,110,0.4)', opacity: Math.min(1, e * 1.4),
            transform: `translateY(${((1 - e) * 120).toFixed(1)}px) rotateX(${mix(10, 4, e).toFixed(2)}deg) rotateY(${mix(-8, -2, e).toFixed(2)}deg) scale(${mix(0.96, 1.03, ramp(f, from, 50, EASE.linear)).toFixed(4)})`,
          }}>
            <div style={{position: 'absolute', left: 50, top: 46, display: 'flex', alignItems: 'center', gap: 22}}>
              <UniCtrlIcon size={72} />
              <div>
                <div style={{fontSize: 40, fontWeight: 800, letterSpacing: '-0.03em', color: T.ink}}>{COPY.mouse.title}</div>
                <div style={{fontSize: 32, fontWeight: 500, color: T.ink2, marginTop: 2}}>{COPY.mouse.sub}</div>
              </div>
            </div>
            <div style={{position: 'absolute', left: 60, top: 240, display: 'flex', gap: 60, alignItems: 'center'}}>
              {tile('MacBook-Pro', !crossed)}
              {tile('Mac-mini', crossed)}
            </div>
            <div style={{position: 'absolute', left: 400, top: 352, width: 60, borderTop: `4px dashed ${alpha(T.blue, 0.5)}`}} />
            <Cursor x={mix(200, 650, walk)} y={330 + Math.sin(walk * Math.PI) * -30} s={1.3} />
            <div style={{
              position: 'absolute', left: 50, right: 50, top: 640, height: 280, borderRadius: 30, background: '#f3f5fa', border: '2px solid #e6e9f1',
              padding: '46px 44px', boxSizing: 'border-box', fontSize: 56, fontWeight: 700, letterSpacing: '-0.035em', color: T.ink, lineHeight: 1.3,
            }}>
              {COPY.mouse.lead}<Highlight f={f} at={wordAt(5, 2)} dur={14}><span style={{color: f > wordAt(5, 2) + 4 ? '#ffffff' : T.ink}}>{COPY.mouse.highlight}</span></Highlight>{COPY.mouse.end}
            </div>
          </div>
        </AbsoluteFill>
      </Pastel>
    </AbsoluteFill>
  );
};

const CHIPS = [
  {text: COPY.chips[0], line: 6, word: 2},
  {text: COPY.chips[1], line: 6, word: 5},
  {text: COPY.chips[2], line: 6, word: 9},
];

const Chip: React.FC<{f: number; at: number; text: string}> = ({f, at, text}) => {
  const e = ramp(f, at - 4, 12, EASE.snappy);
  const done = ramp(f, at + 8, 6, EASE.back);
  if (e <= 0) return null;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 24, height: 100, padding: '0 40px 0 26px', borderRadius: 999, background: '#ffffff',
      boxShadow: '0 18px 40px -18px rgba(30,50,110,0.4)', fontFamily: SANS, fontSize: 42, fontWeight: 700, color: T.ink, letterSpacing: '-0.02em',
      opacity: Math.min(1, e * 1.6), transform: `translateX(${((1 - e) * 80).toFixed(1)}px)`,
    }}>
      <div style={{position: 'relative', width: 48, height: 48}}>
        {done < 1 && (
          <svg width={48} height={48} viewBox="0 0 48 48" style={{position: 'absolute', inset: 0, transform: `rotate(${(f * 24) % 360}deg)`, opacity: 1 - done}}>
            <circle cx={24} cy={24} r={18} fill="none" stroke="#d5dae4" strokeWidth={5} />
            <path d="M24 6 A18 18 0 0 1 42 24" fill="none" stroke={T.blue} strokeWidth={5} strokeLinecap="round" />
          </svg>
        )}
        {done > 0 && (
          <div style={{position: 'absolute', inset: 0, borderRadius: 24, background: T.emerald, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${done.toFixed(4)})`}}>
            <svg width={30} height={30} viewBox="0 0 24 24"><path d="M5 12.5 L10 17.5 L19 7" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        )}
      </div>
      {text}
    </div>
  );
};

const TYPED = COPY.typed;

export const Chips: React.FC = () => {
  const f = useF(SHOTS.chips.from);
  const from = SHOTS.chips.from;
  // the window is up before the line starts, so the frame never sits empty under the status line
  const shimmerUp = ramp(f, from + 2, 14, EASE.smooth);
  const win = ramp(f, from, 16, EASE.snappy);
  const tilt = ramp(f, VO_AT[6], 110, EASE.out);
  const cur = ramp(f, wordAt(6, 1), 18, EASE.smooth);
  const typed = Math.floor(ramp(f, wordAt(6, 4), 28, EASE.linear) * TYPED.length);
  const paste = ramp(f, wordAt(6, 7), 8, EASE.out);
  const flash = paste * (1 - ramp(f, wordAt(6, 7) + 8, 18, EASE.out));
  const band = ((f - from) * 4) % 900;
  return (
    <AbsoluteFill>
      <Pastel f={f}>
        <div style={{
          position: 'absolute', left: 0, right: 0, top: mix(930, 300, shimmerUp), textAlign: 'center', fontFamily: SANS, fontSize: mix(56, 44, shimmerUp), fontWeight: 600,
          letterSpacing: '-0.025em', opacity: ramp(f, from, 6, EASE.out),
        }}>
          <span style={{color: T.emerald, marginRight: 16}}>⚡</span>
          <span style={{
            backgroundImage: `linear-gradient(90deg, #a3abbb 0px, #a3abbb ${band - 160}px, ${T.ink} ${band}px, #a3abbb ${band + 160}px, #a3abbb 1400px)`,
            WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
          }}>
            {COPY.switching}
          </span>
        </div>
        <AbsoluteFill style={{perspective: 2400}}>
          <div style={{
            position: 'absolute', left: 60, top: 430, width: 960, height: 600, borderRadius: 26, overflow: 'hidden', opacity: Math.min(1, win * 1.4),
            boxShadow: '0 60px 120px -40px rgba(20,40,100,0.5)', border: '3px solid rgba(255,255,255,0.8)',
            transform: `translateY(${((1 - win) * 140).toFixed(1)}px) rotateY(${mix(-22, -10, tilt).toFixed(2)}deg) rotateX(${mix(10, 5, tilt).toFixed(2)}deg)`,
          }}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1440, height: 900, transformOrigin: '0 0', transform: 'scale(0.6667)'}}>
              <Desktop wallpaper="cloud-sea.jpg">
                <div style={{
                  position: 'absolute', left: 260, top: 130, width: 920, height: 640, borderRadius: 18, background: '#ffffff', boxShadow: '0 30px 60px -20px rgba(0,0,0,0.4)',
                  fontFamily: SANS, overflow: 'hidden',
                }}>
                  <div style={{height: 50, background: '#f3f4f6', display: 'flex', alignItems: 'center', gap: 9, padding: '0 18px', borderBottom: '1px solid #e5e7eb'}}>
                    {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />)}
                    <div style={{flex: 1, textAlign: 'center', fontSize: 19, fontWeight: 700, color: '#6b7280', marginRight: 60}}>Notes — Mac-mini</div>
                  </div>
                  <div style={{padding: '44px 54px', fontSize: 44, fontWeight: 700, color: '#111827', letterSpacing: '-0.02em', lineHeight: 1.35}}>
                    {TYPED.slice(0, typed)}
                    <span style={{display: 'inline-block', width: 4, height: 46, background: T.blue, verticalAlign: '-6px', opacity: Math.floor(f / 8) % 2 ? 1 : 0.2}} />
                    {paste > 0 && (
                      <div style={{
                        marginTop: 26, padding: '18px 24px', borderRadius: 14, fontSize: 34, fontWeight: 600, color: '#1f2937',
                        background: `rgba(253, 224, 71, ${(0.25 + 0.6 * flash).toFixed(3)})`, opacity: paste, transform: `translateY(${((1 - paste) * 16).toFixed(1)}px)`,
                      }}>
                        {COPY.pasted}
                      </div>
                    )}
                  </div>
                </div>
              </Desktop>
            </div>
            {cur > 0 && <Cursor x={mix(-20, 420, cur)} y={mix(330, 250, cur)} s={1.1} />}
            {cur > 0 && cur < 0.5 && <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 22, background: alpha('#7fffd4', 0.9 * (1 - cur * 2))}} />}
          </div>
        </AbsoluteFill>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1120, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
          {CHIPS.map((c) => <Chip key={c.text} f={f} at={wordAt(c.line, c.word)} text={c.text} />)}
        </div>
      </Pastel>
    </AbsoluteFill>
  );
};

