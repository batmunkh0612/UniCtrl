// Beats 1–2: "What if one keyboard could control every computer on your desk?" — the hook opens on two Macs
// in a mountain sky with the cursor already flying between them, then on pastel one keyboard sends a beam to
// every computer; then the "Not a … / Not a … / Just this: one free app." wheel and the app card.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Pastel, Photo} from '../kit/Backdrop';
import {Laptop} from '../kit/Laptop';
import {AppWindow, Desktop} from '../kit/Screens';
import {BigReveal, Cursor, Karaoke} from '../kit/Type';
import {COPY, pick} from '../copy';
import {EASE, SANS, T, alpha, mix, ramp} from '../theme';
import {LINES, SHOTS, spokenAt, wordAt} from '../timeline';

const useF = (from: number) => useCurrentFrame() + from;
const bare = (s: string) => s.replace(/[.,?:]/g, '');

// a Magic Keyboard seen from the front, lying on the desk
const Keyboard: React.FC<{w: number}> = ({w}) => (
  <div style={{
    width: w, height: w * 0.32, borderRadius: w * 0.05, padding: w * 0.034, boxSizing: 'border-box', display: 'grid', gap: w * 0.008,
    gridTemplateColumns: 'repeat(13, 1fr)', gridTemplateRows: 'repeat(4, 1fr)', background: 'linear-gradient(180deg, #f1f3f6 0%, #cdd2da 100%)',
    boxShadow: '0 34px 50px -26px rgba(20,35,80,0.5), inset 0 2px 0 rgba(255,255,255,0.9)', transform: 'perspective(900px) rotateX(46deg)',
  }}>
    {Array.from({length: 52}, (_, i) => (
      <div key={i} style={{borderRadius: w * 0.007, background: 'linear-gradient(180deg, #ffffff, #e4e7ed)', boxShadow: '0 2px 0 rgba(30,40,60,0.18)'}} />
    ))}
  </div>
);

const HOOK = [
  {x: 300, wall: 'deep-sky.jpg', yaw: 12},
  {x: 780, wall: 'cloud-sea.jpg', yaw: -12},
];
const DEVICES = [
  {x: 225, w: 250, yaw: 22, wall: 'deep-sky.jpg'},
  {x: 540, w: 320, yaw: 0, wall: 'cloud-sea.jpg'},
  {x: 855, w: 250, yaw: -22, wall: 'cumulus-line.jpg'},
];
const DESK_Y = 1190;
const KEYS_Y = 1450;

export const Opener: React.FC = () => {
  const f = useF(SHOTS.opener.from);
  // the sky: legible from the first frame, the cursor crossing from one Mac to the other
  const tilt = ramp(f, 0, 42, EASE.smooth);
  const punch = ramp(f, 0, 8, EASE.out);
  const rise = ramp(f, 0, 20, EASE.out);
  const crossAt = (t: number) => ramp(t, 3, 19, EASE.smooth);
  const cross = crossAt(f);
  const entry = ramp(f, 13, 10, EASE.out);
  const bloom = ramp(f, 26, 6, EASE.swift) * (1 - ramp(f, 32, 10, EASE.out));
  const photo = 1 - ramp(f, 30, 4, EASE.linear);
  // the promise: one keyboard, a beam to every computer
  const kb = ramp(f, wordAt(0, 3) - 4, 14, EASE.softBack);
  const beams = ramp(f, wordAt(0, 5) - 2, 12, EASE.smooth);
  const lit = ramp(f, wordAt(0, 7) - 2, 10, EASE.out);
  const push = ramp(f, 30, SHOTS.opener.to - 30, EASE.linear);
  const out = ramp(f, SHOTS.opener.to - 8, 8, EASE.inQuad);
  const cursorAt = (t: number) => ({x: mix(200, 860, t), y: 1090 - Math.sin(t * Math.PI) * 70});
  return (
    <AbsoluteFill>
      <Pastel f={f}>
        <AbsoluteFill style={{
          opacity: 1 - out, filter: out > 0.01 ? `blur(${(out * 16).toFixed(1)}px)` : undefined,
          transform: `scale(${(mix(1, 1.04, push) * mix(1, 1.08, out)).toFixed(4)})`,
        }}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center'}}>
            <Karaoke f={f} size={COPY.opener.topSize} weight={700} maxWidth={1020} words={COPY.opener.top.map((p) => pick(0, p))} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center'}}>
            {COPY.opener.big.map((i) => (
              <BigReveal key={i} f={f} at={spokenAt(0, i)} text={bare(LINES[0].words[i].text)} size={COPY.opener.bigSize} style={{transformOrigin: '50% 50%'}} />
            ))}
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 450 + COPY.opener.bigSize * 2, display: 'flex', justifyContent: 'center'}}>
            <Karaoke f={f} size={COPY.opener.tailSize} weight={400} color={T.ink2} words={COPY.opener.tail.map((p) => pick(0, p, {accent: 'serif'}))} />
          </div>
          {DEVICES.map((d, i) => {
            const e = ramp(f, wordAt(0, 6) - 4 + i * 3, 14, EASE.softBack);
            if (e <= 0) return null;
            return (
              <div key={d.x} style={{
                position: 'absolute', left: d.x - d.w / 2, top: DESK_Y - (d.w * 0.64) / 2, opacity: Math.min(1, e * 1.6),
                transform: `translateY(${((1 - e) * 60).toFixed(1)}px) scale(${mix(0.8, 1, e).toFixed(4)})`,
              }}>
                <Laptop w={d.w} yaw={d.yaw} pitch={-20}>
                  <Desktop wallpaper={d.wall} dim={mix(0.55, 0, lit)} />
                </Laptop>
              </div>
            );
          })}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            <defs>
              <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor={T.blue} />
                <stop offset="1" stopColor={T.emeraldLight} />
              </linearGradient>
            </defs>
            {DEVICES.map((d) => {
              // a fan rising from the keyboard to each screen
              const sx = 540 + (d.x - 540) * 0.3;
              const path = `M ${sx} ${KEYS_Y - 60} Q ${(sx + d.x) / 2} ${DESK_Y + 20} ${d.x} ${DESK_Y + 10}`;
              return (
                <g key={d.x} opacity={beams > 0 ? 1 - out : 0}>
                  <path d={path} fill="none" stroke="url(#beam)" strokeWidth={16} strokeLinecap="round" opacity={0.35} pathLength={1}
                    strokeDasharray="1 1" strokeDashoffset={1 - beams} style={{filter: 'blur(6px)'}} />
                  <path d={path} fill="none" stroke="url(#beam)" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - beams} />
                </g>
              );
            })}
          </svg>
          {kb > 0 && (
            <div style={{
              position: 'absolute', left: 540 - 240, top: KEYS_Y - 77, opacity: Math.min(1, kb * 1.6),
              transform: `translateY(${((1 - kb) * 80).toFixed(1)}px) scale(${mix(0.85, 1, kb).toFixed(4)})`,
            }}>
              <Keyboard w={480} />
            </div>
          )}
        </AbsoluteFill>
      </Pastel>
      {photo > 0 && (
        <AbsoluteFill style={{opacity: photo}}>
          <Photo src="mountains.jpg" s={1.35} y={mix(336, -300, tilt)} />
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,30,90,0.18), rgba(0,0,0,0) 45%)'}} />
          <div style={{
            position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: SANS, fontSize: COPY.hookSize, fontWeight: 800,
            letterSpacing: '-0.045em', color: '#ffffff', textShadow: '0 8px 50px rgba(10,25,70,0.5)', opacity: mix(0.55, 1, punch),
            transform: `translateY(${(-tilt * 40).toFixed(1)}px) scale(${mix(1.22, 1, punch).toFixed(4)})`, filter: punch < 0.98 ? `blur(${((1 - punch) * 8).toFixed(1)}px)` : undefined,
          }}>
            {COPY.hook}
          </div>
          {HOOK.map((d, i) => (
            <div key={d.x} style={{position: 'absolute', left: d.x - 210, top: 1000 + (1 - rise) * 70}}>
              <Laptop w={420} yaw={d.yaw} pitch={-22}>
                <Desktop wallpaper={d.wall} />
                {i === 1 && entry > 0 && entry < 1 && <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 40, background: alpha('#7fffd4', 0.9 * (1 - entry))}} />}
              </Laptop>
            </div>
          ))}
          {cross < 1 && [5, 4, 3, 2, 1].map((k) => {
            const t = crossAt(f - k * 1.3);
            const p = cursorAt(t);
            return t > 0 && t < 1 ? <Cursor key={k} x={p.x} y={p.y} s={1.5} opacity={0.32 * (1 - k / 6)} /> : null;
          })}
          <Cursor x={cursorAt(cross).x} y={cursorAt(cross).y + (1 - rise) * 70} s={1.5} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#ffffff', opacity: bloom * 0.85}} />
    </AbsoluteFill>
  );
};

const CARD = {x: 130, y: 470, w: 820, h: 880};

export const NotList: React.FC = () => {
  const f = useF(SHOTS.notList.from);
  const pos = mix(COPY.notsFrom[0], COPY.notsFrom[1], ramp(f, SHOTS.notList.from, 14, EASE.out)) +
    COPY.notsSteps.reduce((sum, i) => sum + ramp(f, spokenAt(1, i) - 4, 10, EASE.smooth), 0);
  const listIn = ramp(f, SHOTS.notList.from, 8, EASE.out);
  const listOut = ramp(f, wordAt(1, 8) - 8, 8, EASE.inQuad);
  const card = ramp(f, wordAt(1, 8) - 4, 16, EASE.softBack);
  const second = ramp(f, wordAt(1, 10) - 4, 10, EASE.smooth);
  const zoomStart = ramp(f, SHOTS.notList.to - 14, 4, EASE.linear);
  const select = ramp(f, wordAt(1, 10), 8, EASE.out) * (1 - zoomStart);
  const cur = ramp(f, wordAt(1, 10) - 6, 14, EASE.smooth);
  const press = ramp(f, wordAt(1, 12), 3, EASE.out) * (1 - ramp(f, wordAt(1, 12) + 3, 5, EASE.out));
  // zoom through the card's sky into the next shot
  const zoom = ramp(f, SHOTS.notList.to - 14, 14, EASE.inQuad);
  const S = mix(1, 5.5, zoom);
  const focus = {x: 540, y: 1190};
  return (
    <AbsoluteFill>
      <Pastel f={f}>
        <AbsoluteFill style={{opacity: listIn * (1 - listOut), transform: `translateY(${(-listOut * 60).toFixed(1)}px)`}}>
          {COPY.nots.map((t, i) => {
            const d = i - pos;
            const near = 1 - Math.min(1, Math.abs(d));
            return (
              <div key={t} style={{
                position: 'absolute', left: 110, top: 960 + d * 150, display: 'flex', alignItems: 'center', gap: 34, fontFamily: SANS,
                fontSize: mix(COPY.notsSize[0], COPY.notsSize[1], near), fontWeight: 600, letterSpacing: '-0.035em', whiteSpace: 'nowrap',
                color: near > 0.5 ? T.ink : T.future, opacity: Math.max(0.12, 1 - Math.abs(d) * 0.42),
                filter: Math.abs(d) > 0.6 ? `blur(${Math.min(6, (Math.abs(d) - 0.6) * 4).toFixed(1)}px)` : undefined,
                transform: 'translateY(-50%)',
              }}>
                <span style={{color: T.blue, opacity: near, transform: `translateX(${((1 - near) * -24).toFixed(1)}px)`, display: 'inline-block', width: 50, marginLeft: -84}}>→</span>
                <span>{t}</span>
              </div>
            );
          })}
        </AbsoluteFill>

        <AbsoluteFill style={{transformOrigin: `${focus.x}px ${focus.y}px`, transform: `scale(${S.toFixed(4)})`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: mix(300, 230, second), display: 'flex', justifyContent: 'center', opacity: 1 - zoom}}>
            <Karaoke f={f} size={mix(96, 50, second)} weight={700} color={mix(0, 1, second) > 0.5 ? T.ink2 : T.ink} words={COPY.justFirst.map((p) => pick(1, p, {hidden: true}))} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 316, display: 'flex', justifyContent: 'center', opacity: 1 - zoom}}>
            <Karaoke f={f} size={96} weight={700} words={COPY.justSecond.map((p) => pick(1, p, {hidden: true}))} />
          </div>
          {card > 0 && (
            <div style={{
              position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 56, overflow: 'hidden',
              opacity: Math.min(1, card * 1.6), transform: `translateY(${((1 - card) * 90).toFixed(1)}px) scale(${mix(0.9, 1, card).toFixed(4)})`,
              boxShadow: `0 40px 90px -30px rgba(30,50,110,0.45), 0 0 ${(zoom * 80).toFixed(0)}px ${(zoom * 10).toFixed(0)}px ${alpha('#7fa6ff', 0.8 * zoom)}`,
              border: `3px solid ${alpha('#ffffff', 0.7)}`,
            }}>
              <Img src={staticFile('photos/cumulus.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${(1.08 + 0.04 * card).toFixed(4)})`}} />
              <div style={{position: 'absolute', left: (CARD.w - 980 * 0.72) / 2, top: 90, width: 980, height: 660, transformOrigin: '0 0', transform: 'scale(0.72)'}}>
                <AppWindow view={{kind: 'home'}} x={0} y={0} />
              </div>
              {select > 0 && (
                <div style={{
                  position: 'absolute', left: (CARD.w - 980 * 0.72) / 2 - 14, top: 76, width: 980 * 0.72 + 28, height: 660 * 0.72 + 28,
                  border: `3px dashed ${T.blue}`, borderRadius: 26, opacity: select,
                }}>
                  {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([cx, cy]) => (
                    <div key={`${cx}${cy}`} style={{position: 'absolute', left: cx ? undefined : -9, right: cx ? -9 : undefined, top: cy ? undefined : -9, bottom: cy ? -9 : undefined, width: 16, height: 16, background: '#fff', border: `3px solid ${T.blue}`, borderRadius: 4}} />
                  ))}
                </div>
              )}
              {cur > 0 && zoomStart < 1 && <Cursor x={mix(860, 560, cur)} y={mix(880, 410, cur)} s={1.4} press={press} opacity={1 - zoomStart} />}
            </div>
          )}
        </AbsoluteFill>
      </Pastel>
    </AbsoluteFill>
  );
};
