import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Chips, Mouse, Price} from './scenes/Middle';
import {Carousel, Logo, Wall} from './scenes/Montage';
import {NotList, Opener} from './scenes/OpenerNot';
import {Cta, End, SpaceBeat, Twist} from './scenes/Outro';
import {Setup} from './scenes/Setup';
import {SFX, type Sfx} from './sfx';
import {EASE, T, mix, ramp} from './theme';
import {LINES, SHOTS, TOTAL, VO_AT, lineEnd} from './timeline';

type ShotKey = keyof typeof SHOTS;

// Scenes in order with how many frames each one dissolves over the one before it. The three 0s are the
// reference's own hard cuts (into the wall, the carousel and "Want it?"); everything else melts across.
const ORDER: {key: ShotKey; Scene: React.FC; overlap: number}[] = [
  {key: 'opener', Scene: Opener, overlap: 0},
  {key: 'notList', Scene: NotList, overlap: 10},
  {key: 'setup', Scene: Setup, overlap: 10},
  {key: 'price', Scene: Price, overlap: 12},
  {key: 'mouse', Scene: Mouse, overlap: 10},
  {key: 'chips', Scene: Chips, overlap: 10},
  {key: 'wall', Scene: Wall, overlap: 0},
  {key: 'carousel', Scene: Carousel, overlap: 0},
  {key: 'logo', Scene: Logo, overlap: 10},
  {key: 'space', Scene: SpaceBeat, overlap: 14},
  {key: 'cta', Scene: Cta, overlap: 0},
  {key: 'twist', Scene: Twist, overlap: 12},
  {key: 'end', Scene: End, overlap: 12},
];

// the incoming scene comes up out of a soft blur while the outgoing one keeps playing underneath
const DissolveIn: React.FC<{frames: number; children: React.ReactNode}> = ({frames, children}) => {
  const f = useCurrentFrame();
  if (frames === 0) return <>{children}</>;
  const p = ramp(f, 0, frames, EASE.smooth);
  return (
    <AbsoluteFill style={{opacity: p, filter: p < 0.99 ? `blur(${((1 - p) * 14).toFixed(1)}px)` : undefined, transform: `scale(${mix(1.04, 1, p).toFixed(4)})`}}>
      {children}
    </AbsoluteFill>
  );
};

// a mono effect placed in the stereo field: its left-only and right-only copies (tools/sfx_lr.py) play with
// constant-power gains, so the pan can follow the motion
const Placed: React.FC<{s: Sfx}> = ({s}) => {
  const pan = (f: number) => (typeof s.pan === 'function' ? s.pan(f) : (s.pan ?? 0));
  const gain = (f: number, right: boolean) => {
    const th = ((pan(f) + 1) * Math.PI) / 4;
    return s.volume * Math.SQRT2 * (right ? Math.sin(th) : Math.cos(th));
  };
  return (
    <>
      <Audio src={staticFile(`audio/sfx-real/lr/${s.file}.L.wav`)} volume={(f) => gain(f, false)} toneFrequency={s.tone} />
      <Audio src={staticFile(`audio/sfx-real/lr/${s.file}.R.wav`)} volume={(f) => gain(f, true)} toneFrequency={s.tone} />
    </>
  );
};

const MUSIC = 0.22;
const DUCKED = 0.1;
const musicVolume = (f: number) => {
  const duck = Math.max(
    ...VO_AT.map((a, i) => interpolate(f, [a - 10, a - 2, lineEnd(i) + 2, lineEnd(i) + 10], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})),
  );
  const fade = interpolate(f, [0, 8, TOTAL - 30, TOTAL], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (MUSIC + (DUCKED - MUSIC) * duck) * fade;
};

// stem renders one layer for the sound reviews: 'sfx' the effects alone, 'bed' the voice and music without them
export const StoryReel: React.FC<{music: boolean; stem?: 'sfx' | 'bed'}> = ({music, stem}) => (
  <AbsoluteFill style={{background: T.paper}}>
    {ORDER.map(({key, Scene, overlap}, i) => {
      const shot = SHOTS[key];
      const next = ORDER[i + 1];
      // keep playing under the next scene while it dissolves in
      const tail = next ? next.overlap : 0;
      return (
        <Sequence key={key} from={shot.from} durationInFrames={shot.to - shot.from + tail}>
          <DissolveIn frames={overlap}>
            <Scene />
          </DissolveIn>
        </Sequence>
      );
    })}
    {music && stem !== 'sfx' && <Audio src={staticFile('audio/music.mp3')} volume={musicVolume} />}
    {stem !== 'sfx' &&
      LINES.map((l) => (
        <Sequence key={l.line} from={VO_AT[l.line]}>
          <Audio src={staticFile(l.file)} />
        </Sequence>
      ))}
    {stem !== 'bed' &&
      SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, s.at)}>
          <Placed s={s} />
        </Sequence>
      ))}
  </AbsoluteFill>
);
