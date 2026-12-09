// A laptop built from CSS 3D planes: aluminium deck with keys and trackpad, a lid that opens on its hinge,
// and a screen that shows any React content laid out at 1440x900 and scaled to fit.
import React from 'react';
import {mix} from '../theme';

export const SCREEN_W = 1440;
export const SCREEN_H = 900;

const ALU = 'linear-gradient(180deg, #e4e7ec 0%, #cfd3da 55%, #bcc1ca 100%)';
const ALU_BACK = 'linear-gradient(160deg, #dfe2e8 0%, #c4c9d1 60%, #b3b8c2 100%)';

export const Laptop: React.FC<{
  w: number;
  open?: number; // 0 closed .. 1 open
  pitch?: number; // camera looks down by this many degrees
  yaw?: number;
  shadow?: number;
  children?: React.ReactNode;
}> = ({w, open = 1, pitch = -24, yaw = 0, shadow = 1, children}) => {
  const h = w * 0.64;
  const bw = w * 1.05;
  const bd = h * 0.92;
  const th = w * 0.016;
  const bezel = w * 0.022;
  const innerW = w - bezel * 2;
  const innerH = h - bezel - w * 0.034;
  const lid = mix(-90, 13, open);
  const keys = Array.from({length: 5}, (_, r) => Array.from({length: 13}, (__, c) => ({r, c}))).flat();
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <div style={{
        position: 'absolute', left: '50%', top: h + bd * 0.42, width: bw * 1.15, height: bd * 0.35, transform: 'translate(-50%, -30%)',
        borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(20,35,70,0.35) 0%, rgba(20,35,70,0) 70%)', opacity: shadow,
      }} />
      <div style={{position: 'absolute', inset: 0, perspective: w * 3.4, perspectiveOrigin: '50% 60%'}}>
        <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transformOrigin: '50% 100%', transform: `rotateX(${pitch}deg) rotateY(${yaw}deg)`}}>
          <div style={{
            position: 'absolute', left: -(bw - w) / 2, top: h, width: bw, height: bd, transformOrigin: '50% 0%', transform: 'rotateX(90deg)',
            transformStyle: 'preserve-3d', background: ALU, borderRadius: `${w * 0.012}px ${w * 0.012}px ${w * 0.03}px ${w * 0.03}px`,
            boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.7)',
          }}>
            <div style={{
              position: 'absolute', left: bw * 0.1, right: bw * 0.1, top: bd * 0.08, height: bd * 0.42, borderRadius: w * 0.01,
              background: '#a8adb6', boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.25)', display: 'grid',
              gridTemplateColumns: 'repeat(13, 1fr)', gap: w * 0.0035, padding: w * 0.005,
            }}>
              {keys.map((k) => (
                <div key={`${k.r}-${k.c}`} style={{borderRadius: w * 0.002, background: 'linear-gradient(180deg, #2f333a, #23262c)'}} />
              ))}
            </div>
            <div style={{
              position: 'absolute', left: '50%', top: bd * 0.56, width: bw * 0.32, height: bd * 0.34, transform: 'translateX(-50%)',
              borderRadius: w * 0.012, background: 'linear-gradient(180deg, #d9dce2, #c9cdd4)', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.08)',
            }} />
            <div style={{
              position: 'absolute', left: 0, right: 0, top: bd, height: th, transformOrigin: '50% 0%', transform: 'rotateX(-90deg)',
              background: 'linear-gradient(180deg, #b7bcc5, #9097a2)', borderRadius: `0 0 ${w * 0.03}px ${w * 0.03}px`,
            }} />
          </div>
          <div style={{
            position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '50% 100%', transform: `rotateX(${lid}deg)`,
            transformStyle: 'preserve-3d',
          }}>
            <div style={{
              position: 'absolute', inset: 0, backfaceVisibility: 'hidden', borderRadius: w * 0.026, background: '#0c0e12',
              boxShadow: `inset 0 0 0 ${w * 0.004}px #9aa1ac`, overflow: 'hidden',
            }}>
              <div style={{position: 'absolute', left: bezel, top: bezel, width: innerW, height: innerH, overflow: 'hidden', borderRadius: w * 0.006, background: '#000'}}>
                <div style={{position: 'absolute', left: 0, top: 0, width: SCREEN_W, height: SCREEN_H, transformOrigin: '0 0', transform: `scale(${innerW / SCREEN_W}, ${innerH / SCREEN_H})`}}>
                  {children}
                </div>
                <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 40%)'}} />
              </div>
            </div>
            <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', borderRadius: w * 0.026, background: ALU_BACK}} />
          </div>
        </div>
      </div>
    </div>
  );
};
