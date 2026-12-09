// What the laptops show, laid out at 1440x900: a desktop (photo wallpaper + menu bar) and the UniCtrl
// window in the app's own dark emerald look — home, join (6-digit code), host and connected views.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {UniCtrlIcon} from '../../shots/UniCtrlIcon';
import {MONO, SANS, T, alpha} from '../theme';

export const Desktop: React.FC<{wallpaper?: string; dim?: number; children?: React.ReactNode}> = ({wallpaper = 'deep-sky.jpg', dim = 0, children}) => (
  <AbsoluteFill style={{background: '#0b1630'}}>
    <Img src={staticFile(`photos/${wallpaper}`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
    <AbsoluteFill style={{background: `rgba(0,0,0,${dim})`}} />
    <div style={{
      position: 'absolute', left: 0, right: 0, top: 0, height: 34, background: 'rgba(255,255,255,0.28)', backdropFilter: 'blur(20px)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px', fontFamily: SANS, fontSize: 17, fontWeight: 600, color: '#0f1729',
    }}>
      <span style={{display: 'flex', gap: 22}}><span style={{fontWeight: 800}}>●</span><span>Finder</span><span style={{fontWeight: 500}}>File</span><span style={{fontWeight: 500}}>Edit</span></span>
      <span style={{fontWeight: 500}}>9:41</span>
    </div>
    {children}
  </AbsoluteFill>
);

const Btn: React.FC<{kind: 'solid' | 'line'; children: React.ReactNode; press?: number; glow?: number; w?: number}> = ({kind, children, press = 0, glow = 0, w = 230}) => (
  <div style={{
    width: w, height: 74, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontSize: 30, fontWeight: 700,
    background: kind === 'solid' ? T.emerald : 'transparent', color: kind === 'solid' ? T.iconDark : '#e2e8f0',
    border: kind === 'solid' ? 'none' : '2px solid #334155', transform: `scale(${(1 - 0.05 * press).toFixed(4)})`,
    boxShadow: glow > 0 ? `0 0 ${(40 * glow).toFixed(0)}px ${alpha(T.emeraldLight, 0.8 * glow)}` : undefined,
  }}>
    {children}
  </div>
);

export type AppView = {kind: 'home'} | {kind: 'join'; typed: number; press?: number; glow?: number} | {kind: 'host'; joined?: number} | {kind: 'connected'};

export const AppWindow: React.FC<{view: AppView; x?: number; y?: number; w?: number; h?: number; title?: string}> = ({view, x = 230, y = 120, w = 980, h = 660, title = 'UniCtrl'}) => (
  <div style={{
    position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 22, overflow: 'hidden', background: '#07090c',
    border: '1px solid #1f2630', boxShadow: '0 40px 80px -20px rgba(0,0,0,0.6)', fontFamily: SANS, color: '#e2e8f0',
  }}>
    <div style={{height: 54, display: 'flex', alignItems: 'center', gap: 10, padding: '0 22px', background: '#0d1116', borderBottom: '1px solid #161c24'}}>
      {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{width: 15, height: 15, borderRadius: 8, background: c}} />)}
      <div style={{flex: 1, textAlign: 'center', fontSize: 19, fontWeight: 600, color: '#94a3b8', marginRight: 70}}>{title}</div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 54, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      {view.kind === 'home' && (
        <>
          <UniCtrlIcon size={150} />
          <div style={{marginTop: 26, fontSize: 70, fontWeight: 800, letterSpacing: '-0.04em'}}>Uni<span style={{color: T.emeraldLight}}>Ctrl</span></div>
          <div style={{marginTop: 8, fontSize: 24, color: '#94a3b8'}}>This Mac · MacBook-Pro</div>
          <div style={{marginTop: 40, display: 'flex', gap: 22}}><Btn kind="solid">Host</Btn><Btn kind="line">Join</Btn></div>
        </>
      )}
      {view.kind === 'join' && (
        <>
          <div style={{fontSize: 44, fontWeight: 800, letterSpacing: '-0.03em'}}>Join a computer</div>
          <div style={{marginTop: 10, fontSize: 24, color: '#94a3b8'}}>Type the code shown on the other Mac</div>
          <div style={{marginTop: 44, display: 'flex', gap: 16, fontFamily: MONO}}>
            {'482913'.split('').map((d, k) => (
              <div key={k} style={{
                width: 92, height: 120, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 600,
                background: '#111720', border: `3px solid ${k < view.typed ? T.emeraldLight : '#263040'}`, marginLeft: k === 3 ? 22 : 0,
                color: '#e2e8f0',
              }}>
                {k < view.typed ? d : ''}
              </div>
            ))}
          </div>
          <div style={{marginTop: 46}}><Btn kind="solid" press={view.press} glow={view.glow} w={300}>Join</Btn></div>
        </>
      )}
      {view.kind === 'host' && (
        <>
          <div style={{fontSize: 26, color: '#94a3b8', letterSpacing: '0.2em', fontWeight: 700}}>HOSTING ON MAC-MINI</div>
          <div style={{marginTop: 18, fontFamily: MONO, fontSize: 130, fontWeight: 600, color: T.emeraldLight, letterSpacing: '0.04em'}}>482 913</div>
          <div style={{marginTop: 18, fontSize: 28, color: (view.joined ?? 0) > 0.5 ? T.emeraldLight : '#94a3b8', fontWeight: 600}}>
            {(view.joined ?? 0) > 0.5 ? '✓ MacBook-Pro joined' : 'Waiting for a computer to join…'}
          </div>
        </>
      )}
      {view.kind === 'connected' && (
        <>
          <div style={{width: 110, height: 110, borderRadius: 55, background: T.emerald, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={64} height={64} viewBox="0 0 24 24"><path d="M5 12.5 L10 17.5 L19 7" fill="none" stroke={T.iconDark} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <div style={{marginTop: 26, fontSize: 48, fontWeight: 800, letterSpacing: '-0.03em'}}>Connected</div>
          <div style={{marginTop: 30, display: 'flex', gap: 14}}>
            {['MacBook-Pro', 'Mac-mini'].map((n, k) => (
              <div key={n} style={{
                width: 230, height: 140, borderRadius: 16, border: `3px solid ${k === 0 ? T.emeraldLight : '#334155'}`, background: '#0f141b',
                display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 14, fontSize: 22, color: '#cbd5e1', fontWeight: 600,
              }}>
                {n}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  </div>
);
