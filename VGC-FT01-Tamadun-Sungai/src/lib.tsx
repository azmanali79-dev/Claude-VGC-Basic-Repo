import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {C, F} from './theme';
import T from './timeline.json';

export const Q = T.cues as Record<string, number>;
export const LINE = (id: number) => T.lines.find((l) => l.id === id)!;
export const lineEnd = (id: number) => (id < T.lines.length ? LINE(id + 1).start : T.total);

export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const BACK = Easing.out(Easing.back(1.7));
export const INOUT = Easing.inOut(Easing.cubic);

export const k = (f: number, a: number, b: number, from: number, to: number, ease = Easing.linear) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

// Pop: skala 0.5 -> 1 dengan overshoot, ~0.3 s
export const pop = (f: number, at: number, d = 9) => k(f, at, at + d, 0.5, 1, BACK);
export const vis = (f: number, at: number, d = 5) => k(f, at, at + d, 0, 1);
export const blurIn = (f: number, at: number, d = 8) => k(f, at, at + d, 10, 0);

// Shake 8–14 px, <= 0.3 s
export const shake = (f: number, at: number, amp = 12, d = 9) => {
  if (f < at || f > at + d) return {x: 0, y: 0};
  const a = amp * (1 - (f - at) / d);
  return {x: Math.sin(f * 2.7) * a, y: Math.cos(f * 3.3) * a};
};

// Punch-in: +12% dalam 0.1 s, lepas dalam 0.3 s
export const punch = (f: number, at: number, amt = 0.12) =>
  f < at ? 1 : f < at + 3 ? k(f, at, at + 3, 1, 1 + amt, OUT) : k(f, at + 3, at + 12, 1 + amt, 1, INOUT);

// Garisan "dilukis": guna pathLength=1
export const draw = (p: number) => ({strokeDasharray: 1, strokeDashoffset: 1 - p});

// Penapis "boil" tangan: seed bertukar setiap 4 frame
export const Defs: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={0} height={0} style={{position: 'absolute'}}>
      <defs>
        <filter id="wob" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves={2} seed={Math.floor(f / 4) % 7} />
          <feDisplacementMap in="SourceGraphic" scale={4} />
        </filter>
      </defs>
    </svg>
  );
};

// Latar kertas krim dengan titik halus yang hanyut perlahan
export const Paper: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        backgroundImage: `radial-gradient(${C.bgDot} 2.2px, transparent 2.8px)`,
        backgroundSize: '46px 46px',
        backgroundPosition: `${f * 0.25}px ${f * 0.4}px`,
      }}
    />
  );
};

// Bintang doodle (gaya slide) — hiasan kecil, kontras rendah
export const Star: React.FC<{x: number; y: number; s?: number; d?: number}> = ({x, y, s = 1, d = 0}) => {
  const f = useCurrentFrame();
  const tw = 0.85 + 0.15 * Math.sin((f + d) / 9);
  const pts = Array.from({length: 10}, (_, i) => {
    const r = i % 2 ? 11 : 26;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    return `${Math.cos(a) * r},${Math.sin(a) * r}`;
  }).join(' ');
  return (
    <svg width={70} height={70} viewBox="-35 -35 70 70" style={{position: 'absolute', left: x - 35, top: y - 35, transform: `scale(${s * tw}) rotate(${(f + d) * 0.4}deg)`}}>
      <polygon points={pts} fill={C.accent} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
    </svg>
  );
};

// Highlighter kuning di belakang perkataan — SATU bentuk penekanan untuk seluruh video
export const Hl: React.FC<{p: number; children: React.ReactNode; pad?: number}> = ({p, children, pad = 8}) => (
  <span style={{position: 'relative', display: 'inline-block'}}>
    <span
      style={{
        position: 'absolute', left: -pad, right: -pad, top: '18%', bottom: '6%',
        background: C.accent, borderRadius: 10, transform: `scaleX(${p}) rotate(-1.2deg)`, transformOrigin: 'left center', zIndex: 0,
      }}
    />
    <span style={{position: 'relative', zIndex: 1}}>{children}</span>
  </span>
);

type Tok = {w: string; hl: boolean; grp: number};
const parse = (text: string): Tok[] => {
  const out: Tok[] = [];
  let grp = 0;
  text.split(/(\{[^}]+\}|\[[^\]]+\])/).filter(Boolean).forEach((seg) => {
    const marked = /^[{[]/.test(seg);
    const body = marked ? seg.slice(1, -1) : seg;
    if (marked) grp++;
    body.split(/\s+/).filter(Boolean).forEach((w) => out.push({w, hl: marked, grp: marked ? grp : 0}));
  });
  // tanda baca selepas penanda melekat pada perkataan sebelumnya
  const merged: Tok[] = [];
  out.forEach((t) => {
    if (/^[.,!?:]+$/.test(t.w) && merged.length) merged[merged.length - 1].w += t.w;
    else merged.push({...t});
  });
  return merged;
};

// Sari kata text-led: perkataan masuk berperingkat, kata kunci dapat highlighter
// wf = frame setiap perkataan disebut dalam VO (relatif kepada mula baris). Perkataan belum disebut dipapar ~35% (gaya karaoke).
export const Caption: React.FC<{text: string; dur: number; variant: number; hlAt?: number; wf?: number[]}> = ({text, dur, variant, hlAt, wf}) => {
  const f = useCurrentFrame();
  const toks = parse(text);
  const exit = k(f, dur - 4, dur, 1, 0);
  // perkataan bertanda highlight dibuat dalam kumpulan supaya highlighter menyambung
  const groups: {toks: (Tok & {i: number})[]; hl: boolean}[] = [];
  toks.forEach((t, i) => {
    const last = groups[groups.length - 1];
    if (t.hl && last && last.hl && last.toks[0].grp === t.grp) last.toks.push({...t, i});
    else groups.push({toks: [{...t, i}], hl: t.hl});
  });
  const word = (t: Tok & {i: number}) => {
    const at = t.i * 1.5;
    const spoken = wf ? wf[t.i] - 2 : at;
    const o = vis(f, at, 5) * (wf ? k(f, spoken, spoken + 3, 0.35, 1) : 1);
    const tr = variant % 2 === 0 ? `translateY(${k(f, at, at + 7, 26, 0, OUT)}px)` : `scale(${k(f, at, at + 7, 0.86, 1, BACK)})`;
    return (
      <span key={t.i} style={{display: 'inline-block', opacity: o, transform: tr, filter: `blur(${blurIn(f, at, 6) * 0.6}px)`, margin: '0 9px'}}>
        {t.w}
      </span>
    );
  };
  return (
    <div
      style={{
        position: 'absolute', left: 80, width: 920, top: 1150,
        display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'flex-start',
        fontFamily: F.body, fontWeight: 800, fontSize: 64, lineHeight: 1.28, color: C.ink, textAlign: 'center',
        opacity: exit, transform: `translateY(${k(f, dur - 4, dur, 0, -12)}px)`,
      }}
    >
      {groups.map((g, gi) => {
        if (!g.hl) return g.toks.map(word);
        const start = hlAt ?? (wf ? wf[g.toks[0].i] : g.toks[g.toks.length - 1].i * 2 + 4);
        const p = k(f, start, start + 7, 0, 1, OUT);
        const s = hlAt !== undefined ? punch(f, hlAt, 0.14) : 1;
        return (
          <span key={'g' + gi} style={{display: 'inline-block', margin: '0 9px', transform: `scale(${s})`}}>
            <Hl p={p}>
              <span style={{display: 'inline-flex', gap: 18}}>{g.toks.map((t) => <span key={t.i} style={{display: 'inline-block', opacity: vis(f, t.i * 1.5, 5) * (wf ? k(f, wf[t.i] - 2, wf[t.i] + 1, 0.35, 1) : 1)}}>{t.w}</span>)}</span>
            </Hl>
          </span>
        );
      })}
    </div>
  );
};

// Pembalut babak: slow push + transisi masuk (zoom-through / gelombang sungai) + push keluar
export const Scene: React.FC<{dur: number; enter?: 'cut' | 'zoom' | 'wave'; exitPush?: boolean; children: React.ReactNode}> = ({dur, enter = 'cut', exitPush, children}) => {
  const f = useCurrentFrame();
  let s = 1 + 0.03 * (f / dur);
  let blur = 0;
  if (enter === 'zoom') {
    s *= k(f, 0, 9, 1.14, 1, OUT);
    blur += k(f, 0, 9, 8, 0);
  }
  if (exitPush) {
    s *= k(f, dur - 4, dur, 1, 1.1, Easing.in(Easing.quad));
    blur += k(f, dur - 4, dur, 0, 6);
  }
  const wp = enter === 'wave' ? k(f, 0, 11, 0, 1, INOUT) : 1;
  const edge = 1920 * (1 - wp);
  const wave = Array.from({length: 23}, (_, i) => `${i * 50},${edge + Math.sin(i * 0.9 + f * 0.6) * 26}`).join(' L');
  return (
    <AbsoluteFill style={{clipPath: wp < 1 ? `path('M0,1920 L${wave} L1100,1920 Z')` : undefined}}>
      <AbsoluteFill style={{transform: `scale(${s})`, filter: blur > 0.2 ? `blur(${blur}px)` : undefined}}>
        <Paper />
        {children}
      </AbsoluteFill>
      {wp < 1 && (
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <path d={`M0,${edge + 40} L${wave}`} fill="none" stroke={C.river} strokeWidth={28} />
          <path d={`M0,${edge + 40} L${wave}`} fill="none" stroke={C.riverLight} strokeWidth={9} transform="translate(0,4)" />
        </svg>
      )}
    </AbsoluteFill>
  );
};

export const Flash: React.FC<{at: number; amp?: number}> = ({at, amp = 0.5}) => {
  const f = useCurrentFrame();
  const o = f < at ? 0 : f < at + 1.2 ? k(f, at, at + 1.2, 0, amp) : k(f, at + 1.2, at + 7, amp, 0);
  return o > 0 ? <AbsoluteFill style={{background: '#FFFFFF', opacity: o, mixBlendMode: 'screen'}} /> : null;
};
