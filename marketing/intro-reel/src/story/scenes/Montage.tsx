// Beats 8–11: a wall of screens behind a glass picker ("Copy, paste, three-finger swipes."), a carousel
// ("Set up in seconds."), a light ring into the UniCtrl logo that pulls back onto a laptop in the clouds,
// and "Every screen you just saw was driven by one keyboard."
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {UniCtrlIcon} from '../../shots/UniCtrlIcon';
import {Pastel, Photo} from '../kit/Backdrop';
import {Laptop} from '../kit/Laptop';
import {GlassPill, Karaoke} from '../kit/Type';
import {COPY, pick} from '../copy';
import {BLUE_TEXT, EASE, MONO, SANS, T, alpha, mix, ramp, rand} from '../theme';
import {SHOTS, VO_AT, lineEnd, wordAt} from '../timeline';

const useF = (from: number) => useCurrentFrame() + from;

// small screens for the wall and the carousel, varied the way real desktops are
export const MiniScreen: React.FC<{kind: number; w: number; h: number}> = ({kind, w, h}) => {
  const k = kind % 7;
  const base: React.CSSProperties = {position: 'relative', width: w, height: h, borderRadius: w * 0.05, overflow: 'hidden', boxShadow: '0 16px 36px -16px rgba(20,40,90,0.45)'};
  const line = (top: number, width: number, color: string, height = h * 0.045) => (
    <div style={{position: 'absolute', left: w * 0.08, top: h * top, width: w * width, height, borderRadius: height, background: color}} />
  );
  if (k === 0 || k === 4) {
    return (
      <div style={base}>
        <Img src={staticFile(`photos/${k === 0 ? 'cumulus.jpg' : 'mountains.jpg'}`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
        {k === 0 && <div style={{position: 'absolute', left: '22%', top: '24%', width: '56%', height: '52%', borderRadius: w * 0.03, background: '#07090c', boxShadow: '0 10px 20px rgba(0,0,0,0.3)'}}>
          <div style={{position: 'absolute', left: '50%', top: '30%', transform: 'translateX(-50%)'}}><UniCtrlIcon size={w * 0.12} /></div>
        </div>}
      </div>
    );
  }
  if (k === 1) {
    return (
      <div style={{...base, background: '#0f1420'}}>
        {[0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.74].map((t, i) => line(t, 0.25 + rand(i + w) * 0.55, ['#7dd3fc', '#c4b5fd', '#86efac', '#fda4af'][i % 4], h * 0.04))}
      </div>
    );
  }
  if (k === 2) {
    return (
      <div style={{...base, background: '#ffffff'}}>
        {line(0.14, 0.5, '#111827', h * 0.07)}
        {[0.32, 0.42, 0.52].map((t, i) => <React.Fragment key={t}>{line(t, 0.7 - i * 0.12, '#d1d5db')}</React.Fragment>)}
        <div style={{position: 'absolute', left: w * 0.08, top: h * 0.66, width: w * 0.6, height: h * 0.16, borderRadius: w * 0.02, background: 'rgba(253,224,71,0.55)'}} />
      </div>
    );
  }
  if (k === 3) {
    return (
      <div style={{...base, background: 'linear-gradient(160deg, #1e3a8a, #0f172a)'}}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{position: 'absolute', left: `${10 + (i % 2) * 44}%`, top: `${16 + Math.floor(i / 2) * 40}%`, width: '36%', height: '30%', borderRadius: w * 0.02, background: ['#e2e8f0', '#0b0e12', '#f8fafc', '#334155'][i]}} />
        ))}
      </div>
    );
  }
  if (k === 5) {
    return (
      <div style={{...base, background: '#f8fafc'}}>
        {[0.16, 0.42, 0.66].map((t, i) => (
          <div key={t} style={{position: 'absolute', [i % 2 ? 'right' : 'left']: w * 0.07, top: h * t, width: w * (0.5 + 0.1 * i), height: h * 0.18, borderRadius: h * 0.09, background: i % 2 ? T.blue : '#e5e7eb'}} />
        ))}
      </div>
    );
  }
  return (
    <div style={{...base, background: '#05070a', fontFamily: MONO, fontSize: h * 0.075, color: '#34d399', padding: w * 0.07, boxSizing: 'border-box', lineHeight: 1.5}}>
      <div>$ unictrl --host</div>
      <div style={{color: '#94a3b8'}}>code 482 913</div>
      <div>✓ mac-mini joined</div>
    </div>
  );
};

const PICKS = COPY.picks;

export const Wall: React.FC = () => {
  const f = useF(SHOTS.wall.from);
  const from = SHOTS.wall.from;
  const active = f >= wordAt(7, 2) - 2 ? 2 : f >= wordAt(7, 1) - 2 ? 1 : 0;
  const move = ramp(f, wordAt(7, 1) - 4, 8, EASE.smooth) + ramp(f, wordAt(7, 2) - 4, 8, EASE.smooth);
  const drift = (f - from) * 0.9;
  const TW = 330;
  const TH = 214;
  const GAP = 22;
  return (
    <AbsoluteFill style={{background: '#e9ecf7', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: (1080 - (TW * 3 + GAP * 2)) / 2 - 60, top: -120 - drift, transform: 'rotate(-6deg)', transformOrigin: '50% 50%'}}>
        {Array.from({length: 33}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: (i % 3) * (TW + GAP) + (Math.floor(i / 3) % 2) * 60, top: Math.floor(i / 3) * (TH + GAP)}}>
            <MiniScreen kind={i * 3 + Math.floor(i / 3)} w={TW} h={TH} />
          </div>
        ))}
      </div>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 40% at 50% 50%, rgba(233,236,247,0.0), rgba(233,236,247,0.25))'}} />
      <div style={{
        position: 'absolute', left: 140, top: 700, width: 800, height: 520, borderRadius: 44, background: 'rgba(255,255,255,0.42)',
        backdropFilter: 'blur(26px) saturate(150%)', WebkitBackdropFilter: 'blur(26px) saturate(150%)', border: '2px solid rgba(255,255,255,0.8)',
        boxShadow: '0 40px 90px -30px rgba(20,40,100,0.45)', fontFamily: SANS, transform: `scale(${mix(0.92, 1, ramp(f, from, 10, EASE.snappy)).toFixed(4)})`, overflow: 'hidden',
      }}>
        {PICKS.map((p, i) => {
          const d = i - move;
          const on = 1 - Math.min(1, Math.abs(d));
          return (
            <div key={p} style={{
              position: 'absolute', left: 0, right: 0, top: 260 + d * 120, transform: 'translateY(-50%)', textAlign: 'center', fontSize: mix(48, 70, on),
              fontWeight: 700, letterSpacing: '-0.03em', color: on > 0.5 ? T.ink : alpha(T.ink2, 0.45), opacity: Math.max(0, 1 - Math.abs(d) * 0.45),
            }}>
              {on > 0.5 && <span style={{color: T.blue, fontWeight: 400, marginRight: 18}}>[</span>}
              {p}
              {on > 0.5 && <span style={{color: T.blue, fontWeight: 400, marginLeft: 18}}>]</span>}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Carousel: React.FC = () => {
  const f = useF(SHOTS.carousel.from);
  const from = SHOTS.carousel.from;
  const rot = (f - from) * 1.6 + 20;
  const N = 8;
  return (
    <AbsoluteFill>
      <Pastel f={f}>
        <AbsoluteFill style={{perspective: 1900, perspectiveOrigin: '50% 45%'}}>
          <div style={{position: 'absolute', left: 540, top: 1220, transformStyle: 'preserve-3d', transform: `rotateX(-12deg) rotateY(${rot}deg)`}}>
            {Array.from({length: N}, (_, i) => (
              <div key={i} style={{position: 'absolute', left: -180, top: -115, transform: `rotateY(${(360 / N) * i}deg) translateZ(560px)`, backfaceVisibility: 'hidden'}}>
                <MiniScreen kind={i * 2 + 1} w={360} h={230} />
              </div>
            ))}
          </div>
        </AbsoluteFill>
        <div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', flexDirection: 'column', alignItems: 'center', textShadow: '0 0 40px rgba(238,240,251,0.9)', zIndex: 10}}>
          {COPY.carousel.map((row, k) => (
            <Karaoke key={k} f={f} size={row.size} weight={row.weight} style={k ? {marginTop: -10} : undefined} words={row.words.map((p) => pick(8, p, {hidden: true, accent: row.accent}))} />
          ))}
        </div>
      </Pastel>
    </AbsoluteFill>
  );
};

// the logo as it sits on screen: used full-frame and, scaled, on the laptop
const LogoArt: React.FC<{f: number; scale?: number; cx?: number; cy?: number}> = ({f, scale = 1, cx = 540, cy = 880}) => {
  const icon = ramp(f, VO_AT[9] - 2, 14, EASE.back);
  const name = ramp(f, VO_AT[9], 12, EASE.snappy);
  return (
    <div style={{position: 'absolute', left: cx, top: cy, transform: `translate(-50%, -50%) scale(${scale})`, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: SANS, width: 1000}}>
      <div style={{transform: `scale(${icon.toFixed(4)})`, opacity: Math.min(1, icon * 2)}}>
        <UniCtrlIcon size={230} />
      </div>
      <div style={{
        marginTop: 36, fontSize: 168, fontWeight: 800, letterSpacing: '-0.055em', color: T.ink, lineHeight: 1,
        opacity: name, filter: name < 0.98 ? `blur(${((1 - name) * 14).toFixed(1)}px)` : undefined, transform: `translateY(${((1 - name) * 30).toFixed(1)}px)`,
      }}>
        Uni<span style={{color: T.emerald}}>Ctrl</span>
      </div>
      <div style={{marginTop: 28, opacity: ramp(f, VO_AT[9] + 4, 8, EASE.out)}}>
        <Karaoke f={f} size={62} weight={600} color={T.ink2} words={COPY.logoSub.map((p) => pick(9, p))} />
      </div>
    </div>
  );
};

// the comment-for-the-link offer, shown once mid-film for viewers who leave before the end card
const CommentPill: React.FC<{f: number; at: number; out: number; y: number}> = ({f, at, out, y}) => {
  const e = ramp(f, at, 14, EASE.back);
  const o = 1 - ramp(f, out, 8, EASE.swift);
  if (e <= 0 || o <= 0) return null;
  return (
    <div style={{
      position: 'absolute', left: 540, top: y, transform: `translate(-50%, -50%) scale(${(0.7 + 0.3 * e).toFixed(4)})`, opacity: Math.min(1, e * 2) * o,
      display: 'flex', alignItems: 'center', gap: 16, padding: '22px 42px', borderRadius: 999, background: '#ffffff', whiteSpace: 'nowrap',
      boxShadow: '0 20px 44px -18px rgba(30,50,110,0.45)', fontFamily: SANS, fontSize: 42, fontWeight: 700, letterSpacing: '-0.02em', color: T.ink,
    }}>
      <span>💬</span> {COPY.comment.before} <span style={{fontWeight: 800, ...BLUE_TEXT}}>“UNICTRL”</span> {COPY.comment.after}
    </div>
  );
};

export const Logo: React.FC = () => {
  const f = useF(SHOTS.logo.from);
  const from = SHOTS.logo.from;
  // light ring sweeping in, as in the reference
  const ring = ramp(f, from, 22, EASE.smooth);
  const ringOut = ramp(f, VO_AT[9] - 2, 10, EASE.out);
  // pull back: the full-frame logo shrinks into the laptop screen in the clouds
  const pull = ramp(f, lineEnd9(), 30, EASE.smooth);
  const laptopIn = ramp(f, lineEnd9() + 4, 18, EASE.out);
  const screen = {x: 540, y: 856, w: 727, h: 444};
  const clip = {
    l: mix(0, screen.x - screen.w / 2, pull), r: mix(0, 1080 - (screen.x + screen.w / 2), pull),
    t: mix(0, screen.y - screen.h / 2, pull), b: mix(0, 1920 - (screen.y + screen.h / 2), pull),
  };
  const s = mix(1, 0.42, pull);
  const handoff = ramp(f, lineEnd9() + 26, 6, EASE.linear);
  // keyboard card + pills for line 10
  const card = ramp(f, wordAt(10, 5) - 4, 16, EASE.softBack);
  const sel = ramp(f, wordAt(10, 8), 8, EASE.out);
  return (
    <AbsoluteFill>
      {laptopIn > 0 && (
        <AbsoluteFill style={{opacity: laptopIn}}>
          <Photo src="sky-portrait.jpg" s={mix(1.25, 1.06, laptopIn)} y={10} />
          <div style={{position: 'absolute', left: 540 - 380, top: 860 - 243, transform: `scale(${mix(1.15, 1, laptopIn).toFixed(4)})`, transformOrigin: '50% 40%'}}>
            <Laptop w={760}>
              <Pastel f={f}><LogoArt f={f} cx={720} cy={482} scale={0.83} /></Pastel>
            </Laptop>
          </div>
          <GlassPill f={f} at={wordAt(10, 0)} text={COPY.screenPills[0]} x={COPY.screenPillX[0]} y={480} />
          <GlassPill f={f} at={wordAt(10, 5)} text={COPY.screenPills[1]} x={COPY.screenPillX[1]} y={1330} />
          {card > 0 && (
            <div style={{
              position: 'absolute', left: mix(-420, 90, card), top: 1150, width: 400, height: 250, borderRadius: 30, background: '#ffffff',
              boxShadow: '0 30px 60px -20px rgba(20,40,100,0.45)', transform: `rotate(${mix(-14, -5, card).toFixed(2)}deg)`, padding: 26, boxSizing: 'border-box',
              outline: sel > 0 ? `3px dashed ${alpha(T.blue, sel)}` : undefined, outlineOffset: 10,
            }}>
              <div style={{fontFamily: MONO, fontSize: 22, fontWeight: 600, color: T.ink2, letterSpacing: '0.12em'}}>{COPY.oneKeyboard}</div>
              <div style={{marginTop: 18, display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 5}}>
                {Array.from({length: 48}, (_, i) => <div key={i} style={{height: 22, borderRadius: 5, background: i === 41 || i === 42 ? '#c7d2fe' : '#e5e7eb'}} />)}
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}
      {handoff < 1 && (
        <AbsoluteFill style={{clipPath: `inset(${clip.t}px ${clip.r}px ${clip.b}px ${clip.l}px round ${mix(0, 14, pull)}px)`, opacity: 1 - handoff}}>
          <Pastel f={f}>
            <AbsoluteFill style={{transformOrigin: `${screen.x}px ${screen.y}px`, transform: `scale(${s.toFixed(4)})`}}>
              <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: ring * (1 - ringOut)}}>
                <defs>
                  <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#ffb4a2" stopOpacity="0" />
                    <stop offset="0.5" stopColor="#7c9cff" />
                    <stop offset="1" stopColor="#ffb4a2" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <ellipse cx={540} cy={880} rx={mix(620, 260, ring)} ry={mix(170, 90, ring)} fill="none" stroke="url(#ringGrad)" strokeWidth={14}
                  transform={`rotate(${mix(-30, 10, ring)} 540 880)`} style={{filter: 'blur(1.5px)'}} />
              </svg>
              <LogoArt f={f} />
              <CommentPill f={f} at={VO_AT[9] + 22} out={lineEnd9()} y={1330} />
            </AbsoluteFill>
          </Pastel>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const lineEnd9 = () => lineEnd(9) + 6;

