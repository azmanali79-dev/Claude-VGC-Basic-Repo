import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from './theme';
import {Q, LINE, k, pop, vis, shake, punch, draw, OUT, INOUT, BACK, Star} from './lib';
import {Tap, Calendar, DizzyFace, Drop, Shower, Pot, Pyramid, Palm, Ziggurat, Brick, Pagoda, Fish, Boat, Sprout} from './icons';

const Full: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>{children}</svg>
);
const sc = (cx: number, cy: number, s: number) => `translate(${cx},${cy}) scale(${s}) translate(${-cx},${-cy})`;
const inkS = {stroke: C.ink, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

// ───────────────── A · HOOK (baris 1–2) ─────────────────
export const SceneHook: React.FC = () => {
  const f = useCurrentFrame();
  const L2 = LINE(2).start;
  const g1 = k(f, L2 - 3, L2 + 1, 1, 0);
  const g1s = k(f, L2 - 3, L2 + 1, 1, 0.85);
  const drop = (at: number) => {
    const t = k(f, at, at + 13, 0, 1, (x) => x * x);
    return f >= at && f < at + 14 ? <Drop x={480} y={610 + t * 170} s={0.9} /> : null;
  };
  const xs = shake(f, Q.tapStop, 10);
  const sh2 = shake(f, Q.strike, 13);
  const tile = (cx: number, at: number, icon: React.ReactNode) => (
    <g transform={sc(cx, 700, pop(f, at))} opacity={vis(f, at, 3)}>
      <rect x={cx - 200} y={500} width={400} height={400} rx={40} fill="#fff" stroke={C.river} strokeWidth={8} filter="url(#wob)" />
      <g transform={`translate(${cx},${700}) scale(1.35)`}>{icon}</g>
      <path d={`M${cx - 150},550 L${cx + 150},850`} pathLength={1} style={draw(k(f, Q.strike + (cx > 540 ? 3 : 0), Q.strike + (cx > 540 ? 8 : 5), 0, 1, OUT))} stroke={C.alert} strokeWidth={26} strokeLinecap="round" fill="none" />
      <path d={`M${cx + 150},550 L${cx - 150},850`} pathLength={1} style={draw(k(f, Q.strike + (cx > 540 ? 5 : 2), Q.strike + (cx > 540 ? 10 : 7), 0, 1, OUT))} stroke={C.alert} strokeWidth={26} strokeLinecap="round" fill="none" />
    </g>
  );
  return (
    <>
      <Full>
        {f < L2 + 2 && (
          <g opacity={g1} transform={sc(540, 640, g1s)}>
            <g transform={`translate(${40 + xs.x},${300 + xs.y}) scale(1.6)`}>
              <g transform={sc(150, 100, k(f, 0, 8, 0.88, 1, BACK))}><Tap /></g>
            </g>
            {drop(Q.drip1)}
            {drop(Q.drip2)}
            {/* paip dipotong: drop terakhir tergantung + pangkah merah */}
            {f >= Q.tapStop && <Drop x={480} y={610} s={k(f, Q.tapStop, Q.tapStop + 10, 0.9, 0.45)} />}
            <g transform={sc(480, 720, pop(f, Q.tapStop))} opacity={vis(f, Q.tapStop, 2)}>
              <path d="M420,660 L540,780 M540,660 L420,780" stroke={C.alert} strokeWidth={22} strokeLinecap="round" />
            </g>
            <g transform={`translate(690,300) ${sc(140, 140, pop(f, Q.chip1hari))}`} opacity={vis(f, Q.chip1hari, 3)}>
              <g transform="scale(1.4)"><Calendar /></g>
            </g>
            <g transform={`translate(640,920) scale(${pop(f, Q.pening) * 1.1})`} opacity={vis(f, Q.pening, 3)}>
              <DizzyFace spin={f * 14} />
              {[0, 1, 2].map((i) => {
                const a = f / 6 + (i * Math.PI * 2) / 3;
                return <circle key={i} cx={Math.cos(a) * 175} cy={-120 + Math.sin(a) * 40} r={12} fill={C.accent} stroke={C.ink} strokeWidth={4} />;
              })}
            </g>
          </g>
        )}
        {f >= L2 && (
          <g transform={`translate(${sh2.x},${sh2.y})`}>
            {tile(290, Q.tileMandi, <Shower />)}
            {tile(790, Q.tileMasak, <Pot />)}
          </g>
        )}
      </Full>
      <Star x={980} y={260} s={0.8} />
    </>
  );
};

// ───────────────── B · TAMADUN TANPA AIR (baris 3) ─────────────────
export const SceneDry: React.FC<{off: number}> = ({off}) => {
  const f = useCurrentFrame();
  const py = Q.pyramid - off, cr = Q.crumble - off;
  const sh = shake(f, cr, 12);
  const pd = k(f, py, py + 14, 0, 1, INOUT);
  const fade = k(f, cr, cr + 8, 1, 0.35);
  return (
    <Full>
      <g transform={`translate(850,400) rotate(${f * 0.8})`}>
        {Array.from({length: 10}, (_, i) => (
          <line key={i} x1={0} y1={-95} x2={0} y2={-125} transform={`rotate(${i * 36})`} {...inkS} stroke={C.huang} strokeWidth={9} />
        ))}
        <circle r={72} fill={C.accent} {...inkS} filter="url(#wob)" />
      </g>
      <path d="M-20,930 q220,-110 420,-30 q220,80 430,-40 q150,-60 270,10 V1090 H-20 Z" fill={C.sand} {...inkS} filter="url(#wob)" />
      <path d="M120,1010 l40,22 l-10,30 M420,990 l-30,30 l24,24 l-20,30 M700,1010 l36,20 l-6,34 M900,980 l-24,40" fill="none" {...inkS} strokeWidth={5} opacity={0.7} />
      <g transform={`translate(${sh.x},${sh.y})`} opacity={fade}>
        <path d="M540,470 L820,920 L260,920 Z" pathLength={1} style={draw(pd)} fill={C.sand} fillOpacity={k(f, py + 10, py + 16, 0, 1)} {...inkS} strokeWidth={9} filter="url(#wob)" />
        <path d="M540,470 L560,620 L520,700 L560,800 M430,700 L470,760" fill="none" pathLength={1} style={draw(k(f, cr, cr + 6, 0, 1))} {...inkS} strokeWidth={6} />
      </g>
      <g transform={sc(540, 400, pop(f, cr + 2))} opacity={vis(f, cr + 2, 3)}>
        <text x={540} y={470} textAnchor="middle" fontFamily={F.head} fontWeight={800} fontSize={240} fill={C.alert} stroke={C.ink} strokeWidth={6} paintOrder="stroke">?</text>
      </g>
    </Full>
  );
};

// ───────────────── C · PETA MINDA (baris 4–9) ─────────────────
const ROWS = [
  {name: 'Mesir Purba', col: C.mesir, rivers: ['Sungai Nil'], cue: 'card1'},
  {name: 'Mesopotamia', col: C.meso, rivers: ['Sungai Tigris', 'Sungai Euphrates'], cue: 'card2'},
  {name: 'Indus', col: C.indus, rivers: ['Sungai Indus'], cue: 'card3'},
  {name: 'Huang He', col: C.huang, rivers: ['Sungai Huang He'], cue: 'card4'},
];
const RY = [600, 790, 980, 1170];

const RiverArt: React.FC<{i: number; p: number; lp: number; flow: number}> = ({i, p, lp, flow}) => {
  const col = i === 3 ? C.huangRiver : C.river;
  const path = 'M-95,-58 C-20,-40 30,-14 -10,10 S-50,48 95,60';
  const two = i === 1;
  const band = (dy: number, w: number) => (
    <g transform={`translate(${dy},0)`}>
      <path d={path} pathLength={1} style={draw(p)} fill="none" stroke={C.ink} strokeWidth={w + 8} strokeLinecap="round" />
      <path d={path} pathLength={1} style={draw(p)} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" />
      <path d={path} fill="none" stroke="#fff" strokeOpacity={0.75 * p} strokeWidth={w * 0.25} strokeDasharray="14 22" strokeDashoffset={-flow} strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      <g transform={`scale(${lp})`} opacity={lp > 0.55 ? 1 : 0}>
        {i === 0 && (<><Pyramid x={52} y={-32} s={0.62} /><Pyramid x={82} y={-18} s={0.42} /><Palm x={-62} y={12} /></>)}
        {i === 1 && <Ziggurat x={58} y={-30} />}
        {i === 2 && <Brick x={58} y={-26} />}
        {i === 3 && <Pagoda x={58} y={-14} />}
      </g>
      {two ? (<>{band(-20, 16)}{band(18, 16)}</>) : band(0, 26)}
    </g>
  );
};

export const SceneMap: React.FC<{off: number}> = ({off}) => {
  const f = useCurrentFrame();
  const L = (c: string) => Q[c] - off;
  const four = L('four'), fOut = L('fourOut'), per = L('perasan'), lem = L('lembah');
  const l9 = LINE(9).start - off;
  const mv = k(f, fOut, fOut + 12, 0, 1, INOUT);
  const cx = 540, cy = 640 + (360 - 640) * mv, cs = (1.12 + (0.8 - 1.12) * mv) * k(f, 0, 7, 0.9, 1, BACK) * punch(f, four, 0.1);
  const csh = shake(f, four, 12);
  const mapS = k(f, l9, l9 + 12, 1, 0.8, INOUT) * punch(f, lem, 0.06);
  const flowSpeed = f > lem ? 5 : 2;
  const circles = Array.from({length: 14}, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    return {x: Math.cos(a) * 250, y: Math.sin(a) * 150};
  });
  return (
    <Full>
      <g transform={sc(540, 230, mapS)}>
        {/* cabang */}
        {ROWS.map((r, i) => {
          const at = L(r.cue);
          return (
            <path key={'b' + i} d={`M${300 - i * 4},${470 + i * 10} C${70 + i * 6},${490} ${56 + i * 6},${RY[i] - 40} 104,${RY[i]}`} pathLength={1}
              style={draw(k(f, at, at + 7, 0, 1, OUT))} fill="none" stroke={r.col} strokeWidth={9} strokeLinecap="round" />
          );
        })}
        {/* awan tengah (teks daripada slide) */}
        <g transform={`translate(${cx + csh.x},${cy + csh.y}) scale(${cs})`}>
          <g filter="url(#wob)">
            {circles.map((c, i) => <circle key={'o' + i} cx={c.x} cy={c.y} r={64} fill="#fff" stroke={C.ink} strokeWidth={8} />)}
            {circles.map((c, i) => <circle key={'i' + i} cx={c.x} cy={c.y} r={60} fill="#fff" />)}
            <ellipse rx={262} ry={160} fill="#fff" />
            <ellipse rx={236} ry={140} fill="none" stroke={C.river} strokeWidth={4} strokeDasharray="14 12" />
          </g>
          <text textAnchor="middle" fontFamily={F.head} fontWeight={800} fill={C.ink}>
            <tspan x={0} y={-62} fontSize={78}>4 lokasi</tspan>
            <tspan x={0} y={18} fontSize={78} fill={C.mesir}>tamadun</tspan>
            <tspan x={0} y={94} fontSize={70}>awal dunia</tspan>
          </text>
        </g>
        {/* baris tamadun → sungai */}
        {ROWS.map((r, i) => {
          const at = L(r.cue);
          if (f < at) return null;
          const next = i < 3 ? L(ROWS[i + 1].cue) : 99999;
          const dim = f >= per ? k(f, per, per + 6, 0.4, 1) : k(f, next, next + 5, 1, 0.4);
          const y = RY[i];
          const s = pop(f, at, 9) * (f < next && f < per ? k(f, at + 9, at + 14, 1, 1.04) : 1);
          const lab = vis(f, at + 6, 4);
          const hlP = Math.max(k(f, at + 12, at + 19, 0, 1, OUT) * (f < next ? 1 : k(f, next, next + 5, 1, 0)), k(f, lem + i * 2, lem + i * 2 + 7, 0, 1, OUT));
          return (
            <g key={'r' + i} opacity={dim * vis(f, at, 3)} transform={sc(260, y, s)}>
              <rect x={104} y={y - 66} width={320} height={132} rx={26} fill={r.col} fillOpacity={0.14} stroke={r.col} strokeWidth={7} filter="url(#wob)" />
              <rect x={104} y={y - 66} width={320} height={132} rx={26} fill="#fff" fillOpacity={0.55} />
              <text x={264} textAnchor="middle" fontFamily={F.head} fill={C.ink}>
                <tspan x={264} y={y - 10} fontSize={34} fontWeight={700} fill={r.col}>Tamadun</tspan>
                <tspan x={264} y={y + 40} fontSize={46} fontWeight={800}>{r.name}</tspan>
              </text>
              <g opacity={lab}>
                <line x1={424} y1={y} x2={470} y2={y} stroke={r.col} strokeWidth={7} />
                <circle cx={482} cy={y} r={12} fill="#fff" stroke={r.col} strokeWidth={6} />
                {r.rivers.map((rv, j) => {
                  const ly = r.rivers.length === 2 ? y + (j ? 40 : -36) : y;
                  return (
                    <g key={rv}>
                      {r.rivers.length === 2 && <path d={`M494,${y} Q508,${ly} 520,${ly}`} fill="none" stroke={r.col} strokeWidth={6} />}
                      <rect x={516} y={ly - 22} width={rv.length * 18.5 * hlP} height={40} rx={8} fill={C.accent} transform={`rotate(-1.2 516 ${ly})`} />
                      <text x={524} y={ly + 13} fontFamily={F.hand} fontWeight={700} fontSize={36} fill={C.ink}>{rv}</text>
                    </g>
                  );
                })}
              </g>
              <g transform={`translate(925,${y}) scale(0.8)`}>
                <RiverArt i={i} p={k(f, at + 6, at + 18, 0, 1, INOUT)} lp={pop(f, at + 12)} flow={f * flowSpeed} />
              </g>
            </g>
          );
        })}
      </g>
      <Star x={110} y={300} s={0.7} d={10} />
      <Star x={985} y={330} s={0.55} d={40} />
    </Full>
  );
};

// ───────────────── D · KENAPA SUNGAI (baris 10–12) ─────────────────
export const SceneBenefit: React.FC<{off: number}> = ({off}) => {
  const f = useCurrentFrame();
  const a = Q.chipAir - off, fi = Q.fish - off, bo = Q.boat - off;
  const l11 = LINE(11).start - off, l12 = LINE(12).start - off;
  const riverPath = 'M-40,700 C200,630 360,770 540,700 S880,630 1120,700';
  const d1 = k(f, l11, l11 + 5, 1, 0.4), d2 = k(f, l12, l12 + 5, 1, 0.4);
  const jt = k(f, fi, fi + 14, 0, 1, OUT);
  const fy = 720 - Math.sin(jt * Math.PI * 0.5) * 250 + (f > fi + 14 ? Math.sin((f - fi) / 5) * 8 : 0);
  const bx = k(f, bo, bo + 50, 640, 860, INOUT);
  const badge = (x: number, n: number, at: number, o: number) => (
    <g transform={sc(x, 330, pop(f, at))} opacity={vis(f, at, 3) * o}>
      <circle cx={x} cy={330} r={46} fill={C.river} {...inkS} filter="url(#wob)" />
      <text x={x} y={352} textAnchor="middle" fontFamily={F.head} fontWeight={800} fontSize={62} fill="#fff">{n}</text>
    </g>
  );
  return (
    <Full>
      <path d={riverPath} fill="none" stroke={C.ink} strokeWidth={108} />
      <path d={riverPath} fill="none" stroke={C.river} strokeWidth={94} />
      <path d={riverPath} fill="none" stroke={C.riverLight} strokeWidth={10} strokeDasharray="40 60" strokeDashoffset={-f * 4} strokeLinecap="round" />
      {badge(230, 1, a, d1)}
      {badge(540, 2, fi, d2)}
      {badge(850, 3, bo, 1)}
      {/* 1: air minum + bercucuk tanam */}
      <g opacity={d1}>
        <g transform={sc(230, 500, pop(f, a))} opacity={vis(f, a, 3)}>
          <Drop x={230} y={500} s={1.7} />
        </g>
        <g opacity={vis(f, a + 6, 4)}>
          <path d="M150,780 Q170,820 160,880" fill="none" stroke={C.river} strokeWidth={14} strokeLinecap="round" pathLength={1} style={draw(k(f, a + 6, a + 14, 0, 1))} />
          <rect x={70} y={880} width={320} height={80} rx={20} fill="#9B6B43" {...inkS} filter="url(#wob)" />
          {[120, 190, 260, 330].map((x, i) => (
            <g key={x} transform={`translate(${x},884)`}><Sprout g={k(f, a + 12 + i * 3, a + 22 + i * 3, 0, 1, BACK)} /></g>
          ))}
        </g>
      </g>
      {/* 2: ikan */}
      <g opacity={d2}>
        {f >= fi && (
          <g transform={`translate(540,${fy}) scale(${k(f, fi, fi + 6, 0.6, 1.25, BACK)})`}>
            <Fish rot={k(f, fi, fi + 14, -40, 0)} />
          </g>
        )}
        {[0, 1, 2, 3].map((i) => {
          const t = k(f, fi, fi + 12, 0, 1, OUT);
          return f >= fi && f < fi + 14 ? <circle key={i} cx={540 + (i - 1.5) * 40 * t * 1.6} cy={690 - Math.sin(t * Math.PI) * 60} r={10} fill={C.riverLight} stroke={C.ink} strokeWidth={3} /> : null;
        })}
      </g>
      {/* 3: laluan bergerak & berdagang */}
      {f >= bo && (
        <g opacity={vis(f, bo, 4)}>
          <path d={`M${bx + 120},770 L1030,770`} stroke={C.ink} strokeWidth={6} strokeDasharray="18 16" strokeDashoffset={-f * 2} />
          <path d="M1000,750 l30,20 l-30,20" fill="none" {...inkS} strokeWidth={6} />
          <g transform={`translate(${bx},${690 + Math.sin(f / 4) * 6}) rotate(${Math.sin(f / 6) * 3}) scale(1.05)`}><Boat /></g>
        </g>
      )}
    </Full>
  );
};

// ───────────────── E · BANJIR SUNGAI NIL (baris 13) ─────────────────
export const SceneNile: React.FC<{off: number}> = ({off}) => {
  const f = useCurrentFrame();
  const fl = Q.flood - off, re = Q.recede - off, lu = Q.lumpur - off, sp = Q.sprout - off;
  const lvl = f < re ? k(f, fl, fl + 16, 380, 236, INOUT) : k(f, re, re + 12, 236, 380, INOUT);
  const mud = k(f, re + 2, lu + 8, 0, 1, OUT);
  const ground = 'M0,300 L360,300 L440,455 L560,455 L640,300 L1000,300 L1000,640 L0,640 Z';
  const wave = Array.from({length: 21}, (_, i) => `${i * 50},${lvl + Math.sin(i * 1.1 + f / 3) * 7}`).join(' L');
  return (
    <Full>
      <g transform="translate(40,330)">
        <text x={500} y={60} textAnchor="middle" fontFamily={F.hand} fontWeight={700} fontSize={54} fill={C.mesir}>Sungai Nil</text>
        <path d={`M0,640 L${wave} L1000,640 Z`} fill={C.river} />
        <path d={`M${wave}`} fill="none" stroke={C.riverLight} strokeWidth={8} />
        <path d={ground} fill={C.sand} {...inkS} filter="url(#wob)" />
        <path d={`M0,300 L360,300 L360,${300 - 28 * mud} L0,${300 - 28 * mud} Z M640,300 L1000,300 L1000,${300 - 28 * mud} L640,${300 - 28 * mud} Z`} fill={C.mud} stroke={C.ink} strokeWidth={mud > 0.05 ? 4 : 0} />
        {f >= fl && f < re + 6 && [180, 820].map((x) => (
          <path key={x} d={`M${x},${200 - k(f, fl, fl + 16, 0, 40)} l0,-70 M${x - 20},${150 - k(f, fl, fl + 16, 0, 40)} l20,-22 l20,22`} fill="none" stroke={C.mesir} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={k(f, re, re + 6, 1, 0)} />
        ))}
        {[60, 160, 260, 720, 820, 920].map((x, i) => (
          <g key={x} transform={`translate(${x},${300 - 28 * mud})`}><Sprout g={k(f, sp + i * 2, sp + i * 2 + 10, 0, 1.3, BACK)} /></g>
        ))}
      </g>
    </Full>
  );
};

// ───────────────── F · TAKEAWAY (baris 14) ─────────────────
export const SceneTake: React.FC<{off: number}> = ({off}) => {
  const f = useCurrentFrame();
  const ys = [340, 520, 700, 880];
  return (
    <Full>
      {ROWS.map((r, i) => {
        const at = Q['row' + (i + 1)] - off;
        const y = ys[i];
        const hp = k(f, at + 5, at + 11, 0, 1, OUT);
        return (
          <g key={i} opacity={vis(f, at, 3)} transform={sc(280, y, pop(f, at))}>
            <rect x={80} y={y - 60} width={400} height={120} rx={26} fill="#fff" stroke={r.col} strokeWidth={8} filter="url(#wob)" />
            <text x={280} y={y + 17} textAnchor="middle" fontFamily={F.head} fontWeight={800} fontSize={50} fill={C.ink}>{r.name}</text>
            <path d={`M500,${y} L580,${y} M560,${y - 18} L582,${y} L560,${y + 18}`} fill="none" {...inkS} strokeWidth={7} pathLength={1} style={draw(k(f, at + 2, at + 7, 0, 1))} />
            {r.rivers.map((rv, j) => {
              const ly = r.rivers.length === 2 ? y + (j ? 30 : -28) : y;
              const fs = r.rivers.length === 2 ? 38 : 46;
              const w = rv.length * fs * 0.5 + 6;
              return (
                <g key={rv} opacity={vis(f, at + 4, 3)}>
                  <rect x={606} y={ly - fs * 0.55} width={w * hp} height={fs * 1.05} rx={8} fill={C.accent} />
                  <text x={614} y={ly + fs * 0.34} fontFamily={F.hand} fontWeight={700} fontSize={fs} fill={C.ink}>{rv}</text>
                </g>
              );
            })}
          </g>
        );
      })}
    </Full>
  );
};

// ───────────────── G · KUIZ (baris 15) ─────────────────
export const SceneQuiz: React.FC<{off: number}> = ({off}) => {
  const f = useCurrentFrame();
  const sh = shake(f, 0, 12);
  const c3 = Q.count3 - off, c2 = Q.count2 - off, c1 = Q.count1 - off;
  const n = f >= c1 ? 1 : f >= c2 ? 2 : 3;
  const nAt = f >= c1 ? c1 : f >= c2 ? c2 : c3;
  const ring = k(f, c3, Q.end - off, 1, 0);
  const R = 92, circ = 2 * Math.PI * R;
  return (
    <>
      <div style={{position: 'absolute', top: 290, width: 1080, textAlign: 'center', fontFamily: F.body, fontWeight: 800, fontSize: 60, color: C.ink, opacity: k(f, 0, 3, 0.6, 1), transform: `translateY(${k(f, 0, 6, 12, 0, OUT)}px)`}}>
        Sekarang cuba jawab:
      </div>
      <div style={{position: 'absolute', left: 90, width: 900, top: 400, transform: `translate(${sh.x}px,${sh.y}px) scale(${k(f, 0, 7, 0.8, 1, BACK) * punch(f, 10, 0.06)}) rotate(-1.2deg)`, opacity: k(f, 0, 2, 0.7, 1)}}>
        <div style={{background: C.accent, border: `7px solid ${C.ink}`, borderRadius: 34, padding: '34px 40px 40px', fontFamily: F.head, fontWeight: 800, fontSize: 88, lineHeight: 1.05, color: C.ink, textAlign: 'center', boxShadow: `10px 12px 0 ${C.ink}`}}>
          tamadun mana yang ada dua sungai?
        </div>
      </div>
      <Full>
        {ROWS.map((r, i) => {
          const at = Q['opt' + (i + 1)] - off;
          const x = i % 2 ? 560 : 90, y = i < 2 ? 820 : 990;
          return (
            <g key={i} opacity={vis(f, at, 3)} transform={sc(x + 215, y + 65, pop(f, at))}>
              <rect x={x} y={y} width={430} height={130} rx={28} fill="#fff" stroke={r.col} strokeWidth={8} filter="url(#wob)" />
              <text x={x + 215} y={y + 84} textAnchor="middle" fontFamily={F.head} fontWeight={800} fontSize={52} fill={C.ink}>{r.name}</text>
            </g>
          );
        })}
        <g opacity={vis(f, c3, 4)}>
          <circle cx={540} cy={1300} r={R} fill="#fff" stroke={C.bgDot} strokeWidth={18} />
          <circle cx={540} cy={1300} r={R} fill="none" stroke={C.river} strokeWidth={18} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - ring)} transform="rotate(-90 540 1300)" />
          <text x={540} y={1344} textAnchor="middle" fontFamily={F.head} fontWeight={800} fontSize={124} fill={C.ink} transform={sc(540, 1300, pop(f, nAt, 8))}>{n}</text>
        </g>
      </Full>
      <Star x={120} y={330} s={0.7} />
      <Star x={960} y={1230} s={0.6} d={30} />
    </>
  );
};
