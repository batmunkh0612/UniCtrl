// Beats 12–15: "And right now you're thinking... no way it's free." in deep space; "Want it? Follow us and
// comment UNICTRL. We'll send you the link." on a profile and a DM; the honest twist with Kee the mascot;
// and the end card.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {UniCtrlIcon} from '../../shots/UniCtrlIcon';
import {BlueField, Pastel, Space} from '../kit/Backdrop';
import {Magnifier, Mascot} from '../kit/Mascot';
import {Cursor, Highlight, Karaoke} from '../kit/Type';
import {COPY, pick} from '../copy';
import {BLUE_TEXT, EASE, MONO, SANS, SERIF, T, alpha, mix, ramp} from '../theme';
import {SHOTS, VO_AT, wordAt} from '../timeline';

const useF = (from: number) => useCurrentFrame() + from;
const appear = (f: number, at: number, d = 10) => ramp(f, at - 2, d, EASE.snappy);
const blurIn = (e: number, dy = 30): React.CSSProperties => ({
  opacity: Math.min(1, e * 1.5), transform: `translateY(${((1 - e) * dy).toFixed(1)}px)`, filter: e < 0.98 ? `blur(${((1 - e) * 12).toFixed(1)}px)` : undefined,
});

export const SpaceBeat: React.FC = () => {
  const f = useF(SHOTS.space.from);
  const rise = ramp(f, SHOTS.space.from, 60, EASE.out);
  const think = appear(f, wordAt(11, 4));
  const no = appear(f, wordAt(11, 5), 12);
  const way = appear(f, wordAt(11, 6), 12);
  const free = appear(f, wordAt(11, 7), 12);
  return (
    <Space f={f} rise={rise}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 720, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 18, flexWrap: 'wrap', padding: '0 60px'}}>
        <Karaoke f={f} size={62} weight={700} color="#ffffff" maxWidth={1000} words={COPY.space.top.map((p) => pick(11, p, {hidden: true}))} />
        <span style={{fontFamily: SANS, fontSize: 62, fontWeight: 700, letterSpacing: '-0.035em', color: '#ffffff', ...blurIn(think, 16)}}>
          <Highlight f={f} at={wordAt(11, 4) + 2} dur={8}>{COPY.space.highlight}</Highlight>
        </span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: COPY.space.serifFirst ? 1010 : 870, textAlign: 'center', fontFamily: SANS, fontSize: COPY.space.bigSize, fontWeight: 800, letterSpacing: '-0.06em', color: '#ffffff', textShadow: '0 0 50px rgba(120,150,255,0.65)'}}>
        <span style={{display: 'inline-block', ...blurIn(no, 40)}}>{COPY.space.big[0]}</span>{' '}
        <span style={{display: 'inline-block', ...blurIn(way, 40)}}>{COPY.space.big[1]}</span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: COPY.space.serifFirst ? 870 : 1170, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 96, color: '#b9c9ff', ...blurIn(free, 20)}}>
        {COPY.space.serif}
      </div>
    </Space>
  );
};

const ProfileCard: React.FC<{f: number}> = ({f}) => {
  const follow = f >= wordAt(12, 2) + 2;
  const typed = Math.floor(ramp(f, wordAt(12, 5), 12, EASE.linear) * 7.99);
  const posted = appear(f, wordAt(12, 6) + 10, 10);
  const thumbs = ['sky-portrait.jpg', 'mountains.jpg', 'cumulus.jpg'];
  return (
    <div style={{position: 'absolute', left: 110, top: 420, width: 860, height: 980, borderRadius: 48, background: '#ffffff', boxShadow: '0 50px 100px -40px rgba(80,40,90,0.35)', fontFamily: SANS, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 50, top: 50, display: 'flex', alignItems: 'center', gap: 30}}>
        <div style={{width: 150, height: 150, borderRadius: 75, padding: 6, background: `linear-gradient(135deg, ${T.blue}, #8fa8ff)`}}>
          <div style={{width: '100%', height: '100%', borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <UniCtrlIcon size={96} />
          </div>
        </div>
        <div>
          <div style={{fontSize: 46, fontWeight: 800, letterSpacing: '-0.03em', color: T.ink}}>@corex.software</div>
          <div style={{marginTop: 6, fontSize: 28, fontWeight: 500, color: T.ink2}}>{COPY.cta.bio}</div>
        </div>
      </div>
      <div style={{
        position: 'absolute', left: 50, right: 50, top: 250, height: 84, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 34, fontWeight: 800, background: follow ? '#eef0f6' : T.blue, color: follow ? T.ink : '#ffffff',
        transform: `scale(${(1 - 0.04 * (ramp(f, wordAt(12, 2), 3, EASE.out) * (1 - ramp(f, wordAt(12, 2) + 3, 5, EASE.out)))).toFixed(4)})`,
      }}>
        {follow ? COPY.cta.following : COPY.cta.follow}
      </div>
      <div style={{position: 'absolute', left: 50, right: 50, top: 370, display: 'flex', gap: 14}}>
        {thumbs.map((t) => (
          <Img key={t} src={staticFile(`photos/${t}`)} style={{width: 244, height: 300, objectFit: 'cover', borderRadius: 18}} />
        ))}
      </div>
      {posted > 0 && (
        <div style={{position: 'absolute', left: 50, right: 50, top: 720, display: 'flex', alignItems: 'center', gap: 18, fontSize: 32, ...blurIn(posted, 16)}}>
          <div style={{width: 56, height: 56, borderRadius: 28, background: '#dbeafe'}} />
          <span style={{fontWeight: 800, color: T.ink}}>{COPY.cta.you}</span>
          <span style={{fontWeight: 800, ...BLUE_TEXT}}>UNICTRL</span>
          <span style={{marginLeft: 'auto', color: '#ef4444', fontSize: 34}}>♥</span>
        </div>
      )}
      <div style={{
        position: 'absolute', left: 50, right: 50, bottom: 50, height: 96, borderRadius: 48, border: '2px solid #e5e7ef', display: 'flex', alignItems: 'center',
        padding: '0 34px', fontSize: 32, fontWeight: 700, color: typed > 0 ? T.blue : '#a3a9b8',
      }}>
        {typed > 0 ? 'UNICTRL'.slice(0, typed) : COPY.cta.addComment}
        <div style={{marginLeft: 'auto', width: 56, height: 56, borderRadius: 28, background: typed >= 7 ? T.blue : '#e5e7ef', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 30}}>↑</div>
      </div>
    </div>
  );
};

const DmCard: React.FC<{f: number}> = ({f}) => {
  const mine = appear(f, wordAt(12, 7), 10);
  const typing = ramp(f, wordAt(12, 8), 4, EASE.out) * (1 - ramp(f, wordAt(12, 10) - 2, 3, EASE.out));
  const reply = appear(f, wordAt(12, 10), 10);
  const file = appear(f, wordAt(12, 11) + 2, 10);
  return (
    <div style={{position: 'absolute', left: 110, top: 420, width: 860, height: 980, borderRadius: 48, background: '#ffffff', boxShadow: '0 50px 100px -40px rgba(80,40,90,0.35)', fontFamily: SANS, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 44, right: 44, top: 40, display: 'flex', alignItems: 'center', gap: 22, paddingBottom: 28, borderBottom: '2px solid #f0f1f6'}}>
        <div style={{width: 84, height: 84, borderRadius: 42, background: '#fff', border: `4px solid ${T.blue}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><UniCtrlIcon size={54} /></div>
        <div>
          <div style={{fontSize: 36, fontWeight: 800, color: T.ink}}>corex.software</div>
          <div style={{fontSize: 24, fontWeight: 600, color: T.emerald}}>{COPY.cta.active}</div>
        </div>
      </div>
      {mine > 0 && (
        <div style={{position: 'absolute', right: 44, top: 230, padding: '20px 34px', borderRadius: 40, background: T.blue, color: '#fff', fontSize: 36, fontWeight: 800, ...blurIn(mine, 20)}}>UNICTRL</div>
      )}
      {typing > 0 && (
        <div style={{position: 'absolute', left: 44, top: 350, padding: '22px 30px', borderRadius: 40, background: '#f0f2f7', display: 'flex', gap: 10, opacity: typing}}>
          {[0, 1, 2].map((i) => <div key={i} style={{width: 14, height: 14, borderRadius: 7, background: '#9aa1b0', opacity: 0.4 + 0.6 * Math.abs(Math.sin(f / 5 + i))}} />)}
        </div>
      )}
      {reply > 0 && (
        <div style={{position: 'absolute', left: 44, top: 350, width: 640, padding: 28, borderRadius: 36, background: '#f0f2f7', ...blurIn(reply, 20)}}>
          <div style={{fontSize: 34, fontWeight: 600, color: T.ink}}>{COPY.cta.here}</div>
          {file > 0 && (
            <div style={{marginTop: 22, display: 'flex', alignItems: 'center', gap: 20, padding: 20, borderRadius: 24, background: '#ffffff', ...blurIn(file, 14)}}>
              <UniCtrlIcon size={84} />
              <div>
                <div style={{fontSize: 32, fontWeight: 800, color: T.ink}}>UniCtrl-1.2.0.dmg</div>
                <div style={{fontSize: 28, fontWeight: 500, color: T.ink2}}>{COPY.cta.fileSub}</div>
              </div>
            </div>
          )}
          {file > 0 && <div style={{marginTop: 18, fontFamily: MONO, fontSize: 28, fontWeight: 600, color: T.blue, opacity: file}}>github.com/Bgo6d-ba/UniCtrl</div>}
        </div>
      )}
    </div>
  );
};

export const Cta: React.FC = () => {
  const f = useF(SHOTS.cta.from);
  const toWarm = ramp(f, wordAt(12, 2) - 6, 6, EASE.swift);
  const toDm = ramp(f, wordAt(12, 7) - 6, 10, EASE.smooth);
  const want = appear(f, VO_AT[12], 12);
  const cur = ramp(f, wordAt(12, 2) - 8, 8, EASE.smooth) * (1 - ramp(f, wordAt(12, 2) + 8, 6, EASE.out));
  return (
    <AbsoluteFill>
      {toWarm < 1 && (
        <BlueField f={f}>
          <div style={{
            position: 'absolute', left: 540 - 190, top: 560, width: 380, height: 380, borderRadius: 96, background: 'rgba(255,255,255,0.22)',
            border: '3px solid rgba(255,255,255,0.6)', backdropFilter: 'blur(18px)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 40px 80px -30px rgba(10,30,100,0.6)', transform: `translateY(${(Math.sin(f / 14) * 10).toFixed(1)}px) rotate(${(Math.sin(f / 22) * 3).toFixed(2)}deg)`,
          }}>
            <UniCtrlIcon size={240} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1080, textAlign: 'center', fontFamily: SANS, fontSize: COPY.cta.wantSize, fontWeight: 800, letterSpacing: '-0.05em', color: '#ffffff', textShadow: '0 10px 40px rgba(10,30,100,0.35)', ...blurIn(want, 40)}}>
            {COPY.cta.want}
          </div>
        </BlueField>
      )}
      {toWarm > 0 && (
        <AbsoluteFill style={{opacity: toWarm}}>
          <Pastel f={f} tone="warm">
            <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', opacity: 1 - toDm}}>
              <Karaoke f={f} size={66} weight={700} maxWidth={980} words={COPY.cta.head1.map((p) => pick(12, p))} />
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', opacity: toDm}}>
              <Karaoke f={f} size={66} weight={700} maxWidth={980} words={COPY.cta.head2.map((p) => pick(12, p))} />
            </div>
            <div style={{position: 'absolute', inset: 0, transform: `translateX(${(-toDm * 1100).toFixed(1)}px)`}}><ProfileCard f={f} /></div>
            <div style={{position: 'absolute', inset: 0, transform: `translateX(${((1 - toDm) * 1100).toFixed(1)}px)`}}><DmCard f={f} /></div>
            {cur > 0 && <Cursor x={mix(760, 520, cur)} y={mix(860, 700, cur)} s={1.3} press={ramp(f, wordAt(12, 2), 3, EASE.out) * (1 - ramp(f, wordAt(12, 2) + 3, 5, EASE.out))} />}
          </Pastel>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// the honest twist on the reference's scarcity: not a trial, free, forever, open source
export const Twist: React.FC = () => {
  const f = useF(SHOTS.twist.from);
  const from = SHOTS.twist.from;
  const walkIn = ramp(f, from, 14, EASE.out);
  const hopPhase = (f - from) / 7;
  const hop = walkIn < 1 ? Math.abs(Math.sin(hopPhase * Math.PI)) * 0.35 : 0;
  const shake = f >= wordAt(13, 1) && f < wordAt(13, 1) + 16 ? Math.sin((f - wordAt(13, 1)) * 1.3) * 12 * (1 - (f - wordAt(13, 1)) / 16) : 0;
  const forever = appear(f, wordAt(13, 8), 12);
  const joy = f >= wordAt(13, 8) - 2 && f < wordAt(13, 8) + 12 ? Math.sin(((f - wordAt(13, 8) + 2) / 14) * Math.PI) * 0.6 : 0;
  const p1 = f < wordAt(13, 2) - 4;
  const p2 = !p1 && f < wordAt(13, 6) - 4;
  const p3 = !p1 && !p2 && f < wordAt(13, 8) - 4;
  const p4 = !p1 && !p2 && !p3 && f < wordAt(13, 9) - 4;
  const p5 = f >= wordAt(13, 9) - 4;
  const stamp = ramp(f, wordAt(13, 5) + 2, 8, EASE.out);
  const lens = ramp(f, wordAt(13, 10), 22, EASE.smooth);
  const lx = mix(330, 760, lens);
  const ly = 930;
  const idle = Math.sin(f / 9) * 0.03;
  return (
    <Pastel f={f}>
      {p1 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 34, fontFamily: SANS}}>
          <span style={{fontSize: 170, fontWeight: 800, letterSpacing: '-0.05em', color: T.ink, ...blurIn(appear(f, VO_AT[13]), 30)}}>{COPY.twist.and}</span>
          <span style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 220, ...BLUE_TEXT, ...blurIn(appear(f, wordAt(13, 1)), 30)}}>{COPY.twist.no}</span>
        </div>
      )}
      {p2 && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center'}}>
            <Karaoke f={f} size={100} weight={800} words={COPY.twist.notTrial.map((p) => pick(13, p))} />
          </div>
          <div style={{
            position: 'absolute', left: 470, top: 820, width: 480, height: 300, borderRadius: 34, background: '#ffffff', boxShadow: '0 40px 80px -30px rgba(30,50,110,0.35)',
            fontFamily: SANS, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...blurIn(appear(f, wordAt(13, 2) - 2), 30),
          }}>
            <div style={{fontFamily: MONO, fontSize: 24, fontWeight: 600, color: T.ink2, letterSpacing: '0.18em'}}>{COPY.twist.cardTop}</div>
            <div style={{fontSize: COPY.twist.cardSize, fontWeight: 800, letterSpacing: '-0.04em', color: T.ink}}>{COPY.twist.cardWord}</div>
            <svg width={480} height={300} viewBox="0 0 480 300" style={{position: 'absolute', inset: 0}}>
              <path d="M 70 60 L 410 240" stroke="#ef4444" strokeWidth={18} strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - stamp)} />
              <path d="M 410 60 L 70 240" stroke="#ef4444" strokeWidth={18} strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - ramp(f, wordAt(13, 5) + 6, 8, EASE.out))} />
            </svg>
          </div>
        </>
      )}
      {p3 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, fontFamily: SANS}}>
          <span style={{fontSize: 150, fontWeight: 800, letterSpacing: '-0.05em', color: T.ink, ...blurIn(appear(f, wordAt(13, 6) - 4), 30)}}>{COPY.twist.its}</span>
          <span style={{
            padding: '14px 50px 26px', borderRadius: 999, background: `linear-gradient(100deg, ${T.blue}, #6d8cff)`, color: '#fff', fontFamily: SERIF, fontStyle: 'italic', fontSize: 150,
            boxShadow: `0 24px 50px -20px ${alpha(T.blue, 0.8)}`, display: 'inline-block', transform: `scale(${EASE.back(appear(f, wordAt(13, 7), 12)).toFixed(4)})`,
          }}>
            {COPY.twist.free}
          </span>
        </div>
      )}
      {p4 && (
        <div style={{
          position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: SANS, fontSize: 250, fontWeight: 800, letterSpacing: '-0.05em',
          ...BLUE_TEXT, WebkitMaskImage: 'radial-gradient(circle, #000 58%, transparent 61%)', WebkitMaskSize: '15px 15px', maskImage: 'radial-gradient(circle, #000 58%, transparent 61%)', maskSize: '15px 15px',
          transform: `scale(${mix(0.7, 1, EASE.back(forever)).toFixed(4)})`, opacity: Math.min(1, forever * 1.6), filter: 'drop-shadow(0 0 18px rgba(80,120,255,0.35))',
        }}>
          {COPY.twist.forever}
        </div>
      )}
      {p5 && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center'}}>
            <Karaoke f={f} size={100} weight={800} words={COPY.twist.openSource.map((p) => pick(13, p, {hidden: true}))} />
          </div>
          <div style={{position: 'absolute', left: 190, top: 740, width: 700, height: 380, borderRadius: 40, background: '#ffffff', boxShadow: '0 40px 80px -30px rgba(30,50,110,0.35)', overflow: 'hidden', ...blurIn(appear(f, wordAt(13, 9) - 2), 30)}}>
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontSize: COPY.twist.lensFrontSize, fontWeight: 800, letterSpacing: '-0.05em', ...BLUE_TEXT}}>{COPY.twist.lensFront}</div>
            <div style={{
              position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#ecfdf5',
              clipPath: `circle(150px at ${lx - 190}px ${ly - 740}px)`, fontFamily: SANS,
            }}>
              <div style={{fontFamily: MONO, fontSize: 60, fontWeight: 600, color: T.emeraldDeep}}>{'</>'}</div>
              <div style={{fontSize: 92, fontWeight: 800, letterSpacing: '-0.04em', color: T.emeraldDeep}}>OPEN SOURCE</div>
              <div style={{fontFamily: MONO, fontSize: 30, fontWeight: 600, color: T.emerald}}>GPL-2.0</div>
            </div>
          </div>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none', ...blurIn(appear(f, wordAt(13, 9) - 2), 0)}}>
            <circle cx={lx} cy={ly} r={150} fill="none" stroke="#1f2937" strokeWidth={16} />
            <line x1={lx - 106} y1={ly + 106} x2={lx - 190} y2={ly + 190} stroke="#7c4a1d" strokeWidth={30} strokeLinecap="round" />
          </svg>
        </>
      )}
      <Mascot px={18} x={mix(-120, 220, walkIn) + (p5 ? -40 : 0)} y={p5 ? 1430 : 1330} hop={hop + joy} tilt={shake} squash={idle} mood={p3 || p4 || p5 ? 'happy' : 'normal'}>
        {p2 ? <Magnifier /> : null}
      </Mascot>
    </Pastel>
  );
};

export const End: React.FC = () => {
  const f = useF(SHOTS.end.from);
  const from = SHOTS.end.from;
  const a = appear(f, from + 2, 14);
  const ring = ramp(f, from + 4, 30, EASE.smooth);
  const handle = appear(f, from + 10);
  const btn = ramp(f, from + 16, 14, EASE.back);
  const small = appear(f, from + 40);
  // Kee starts in the twist's last pose so the dissolve shows one mascot, then hops over under the button
  const move = ramp(f, from + 14, 24, EASE.smooth);
  const bob = move < 1 ? Math.abs(Math.sin(move * Math.PI * 3)) * 0.2 : Math.max(0, Math.sin((f - from - 38) / 6)) * 0.12;
  return (
    <Pastel f={f}>
      <div style={{position: 'absolute', left: 540 - 150, top: 520, width: 300, height: 300, transform: `scale(${EASE.back(a).toFixed(4)})`, opacity: Math.min(1, a * 2)}}>
        <svg width={300} height={300} viewBox="0 0 300 300" style={{position: 'absolute', inset: 0, transform: `rotate(${(f * 1.5) % 360}deg)`}}>
          <circle cx={150} cy={150} r={142} fill="none" stroke={T.blue} strokeWidth={6} strokeDasharray={892} strokeDashoffset={892 * (1 - ring * 0.85)} strokeLinecap="round" />
        </svg>
        <div style={{position: 'absolute', left: 22, top: 22, width: 256, height: 256, borderRadius: '50%', background: '#ffffff', boxShadow: '0 30px 60px -20px rgba(30,50,110,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <UniCtrlIcon size={160} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', fontFamily: SANS, fontSize: 76, fontWeight: 800, letterSpacing: '-0.04em', color: T.ink, ...blurIn(handle, 20)}}>@corex.software</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1010, display: 'flex', justifyContent: 'center'}}>
        <div style={{
          padding: '26px 60px', borderRadius: 999, background: `linear-gradient(100deg, ${T.blue}, #5b7cff)`, color: '#fff', fontFamily: SANS, fontSize: 52, fontWeight: 800,
          boxShadow: `0 24px 50px -20px ${alpha(T.blue, 0.8)}`, transform: `scale(${btn.toFixed(4)})`, opacity: Math.min(1, btn * 2),
        }}>
          {COPY.end.button}
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', fontFamily: SANS, fontSize: 40, fontWeight: 600, color: T.ink2, ...blurIn(small, 12)}}>
        {COPY.end.sub}
      </div>
      <Mascot px={mix(18, 14, move)} x={mix(180, 880, move)} y={mix(1430, 1440, move)} hop={bob} mood="happy" />
    </Pastel>
  );
};

