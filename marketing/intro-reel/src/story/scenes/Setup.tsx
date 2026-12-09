// Beats 3–4: "I installed it on both Macs, typed one code, and pressed Join." — laptops on the clouds, the
// camera dives into the code and the Join button down to the pixels, pulls back, and "Watch." the cursor
// leaves one screen and comes in on the other.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Photo} from '../kit/Backdrop';
import {Laptop} from '../kit/Laptop';
import {AppWindow, Desktop, type AppView} from '../kit/Screens';
import {Cursor, GlassPill} from '../kit/Type';
import {COPY} from '../copy';
import {EASE, alpha, mix, ramp} from '../theme';
import {SHOTS, VO_AT, wordAt} from '../timeline';

const W0 = 700; // laptop width before it shares the stage

// rough screen-space point of a spot on a laptop's display (lx, ly in 0..1 of the 1440x900 screen)
const screenPoint = (cx: number, cy: number, w: number, lx: number, ly: number) => {
  const h = w * 0.64;
  return {x: cx - w / 2 + w * 0.022 + lx * w * 0.956, y: cy - h / 2 + w * 0.022 + ly * w * 0.584 + w * 0.02};
};

export const Setup: React.FC = () => {
  const f = useCurrentFrame() + SHOTS.setup.from;
  const from = SHOTS.setup.from;
  const arrive = ramp(f, from, 18, EASE.snappy);
  const open = ramp(f, from + 14, 18, EASE.smooth);
  const pair = ramp(f, wordAt(2, 4) - 2, 16, EASE.smooth); // "both"
  const s = mix(1, 0.66, pair);
  const ax = mix(540, 300, pair);
  const bx = mix(1400, 780, pair);
  const ay = mix(960 + (1 - arrive) * 700, 930, pair);
  const by = 930;

  // camera: into A's screen for the code, deeper onto Join, then back out
  const joinPt = screenPoint(ax, ay, W0 * s, 0.5, 0.7);
  const codePt = screenPoint(ax, ay, W0 * s, 0.5, 0.5);
  const toCode = ramp(f, wordAt(2, 6) - 8, 16, EASE.smooth);
  const toJoin = ramp(f, wordAt(2, 9) - 2, 10, EASE.inQuad);
  const back = ramp(f, wordAt(2, 11) + 6, 16, EASE.out);
  const S = mix(mix(mix(1, 2.5, toCode), 5.5, toJoin), 1, back);
  const fx = mix(mix(mix(540, codePt.x, toCode), joinPt.x, toJoin), 540, back);
  const fy = mix(mix(mix(930, codePt.y, toCode), joinPt.y, toJoin), 930, back);
  const pixels = ramp(S, 3.4, 2, EASE.linear) * (1 - back);

  const typed = Math.floor(ramp(f, wordAt(2, 6), 22, EASE.linear) * 6.99);
  const press = ramp(f, wordAt(2, 11), 3, EASE.out) * (1 - ramp(f, wordAt(2, 11) + 3, 6, EASE.out));
  const glow = ramp(f, wordAt(2, 11), 4, EASE.out) * (1 - ramp(f, wordAt(2, 11) + 6, 14, EASE.out));
  const connected = f > wordAt(2, 11) + 6;
  const aView: AppView = connected ? {kind: 'connected'} : f > wordAt(2, 4) + 10 ? {kind: 'join', typed, press, glow} : {kind: 'home'};

  // "Watch.": the cursor walks off A's right edge and comes in on B
  const watch = VO_AT[3];
  const walk = ramp(f, watch - 2, 22, EASE.smooth);
  const aEdge = screenPoint(ax, ay, W0 * s, 1, 0.5);
  const bEdge = screenPoint(bx, by, W0 * s, 0, 0.5);
  const cx = mix(ax - 40, bx + 60, walk);
  const onGap = cx > aEdge.x - 6 && cx < bEdge.x + 6;
  const entry = ramp(f, watch + 8, 10, EASE.out);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transformOrigin: `${fx}px ${fy}px`, transform: `scale(${(1 + (S - 1) * 0.25).toFixed(4)})`}}>
        <Photo src="sky-portrait.jpg" s={1.06} y={mix(-30, 20, ramp(f, from, 140, EASE.linear))} />
      </AbsoluteFill>
      <AbsoluteFill style={{transform: `translate(${540 - fx * S}px, ${930 - fy * S}px) scale(${S.toFixed(4)})`, transformOrigin: '0 0'}}>
        <AbsoluteFill>
          <div style={{position: 'absolute', left: bx - (W0 * s) / 2, top: by - (W0 * s * 0.64) / 2, opacity: pair}}>
            <Laptop w={W0 * s} yaw={-10 * pair} open={1}>
              <Desktop wallpaper="cloud-sea.jpg">
                <AppWindow view={{kind: 'host', joined: connected ? 1 : 0}} />
              </Desktop>
              {entry > 0 && entry < 1 && <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 26, background: alpha('#7fffd4', 0.9 * (1 - entry))}} />}
            </Laptop>
          </div>
          <div style={{position: 'absolute', left: ax - (W0 * s) / 2, top: ay - (W0 * s * 0.64) / 2, opacity: Math.min(1, arrive * 1.5)}}>
            <Laptop w={W0 * s} yaw={10 * pair} open={open} pitch={mix(-40, -24, arrive)}>
              <Desktop wallpaper="deep-sky.jpg">
                <AppWindow view={aView} />
              </Desktop>
            </Laptop>
          </div>
          {walk > 0 && walk < 1 && !onGap && <Cursor x={cx} y={mix(ay - 30, by - 10, walk)} s={0.9} />}
          {toJoin > 0.4 && back < 0.5 && <Cursor x={joinPt.x + 4} y={joinPt.y + 2} s={0.35} press={press} />}
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{
        opacity: pixels, mixBlendMode: 'screen',
        backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0) 38%, rgba(214,228,255,0.95) 42%)', backgroundSize: '14px 14px',
      }} />
      <AbsoluteFill style={{background: '#ffffff', opacity: glow * 0.35 * (1 - back)}} />
      <GlassPill f={f} at={wordAt(2, 1)} text={COPY.pills.installed} x={300} y={470} out={wordAt(2, 6) - 6} />
      <GlassPill f={f} at={wordAt(2, 4)} text={COPY.pills.both} x={760} y={560} out={wordAt(2, 6) - 6} />
      <GlassPill f={f} at={wordAt(2, 6)} text={COPY.pills.code} x={540} y={1430} out={wordAt(2, 9) - 2} />
      <GlassPill f={f} at={watch} text={COPY.pills.watch} x={800} y={560} size={64} />
    </AbsoluteFill>
  );
};
