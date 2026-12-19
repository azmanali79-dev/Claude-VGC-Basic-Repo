import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C} from './theme';

const ink = {stroke: C.ink, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

export const spiral = (turns = 2.6, step = 5.5) => {
  const pts: string[] = [];
  for (let t = 0; t < turns * Math.PI * 2; t += 0.25) pts.push(`${(Math.cos(t) * step * t).toFixed(1)},${(Math.sin(t) * step * t).toFixed(1)}`);
  return 'M' + pts.join(' L');
};

export const Drop: React.FC<{x: number; y: number; s?: number; fill?: string}> = ({x, y, s = 1, fill = C.river}) => (
  <path transform={`translate(${x},${y}) scale(${s})`} d="M0,-40 C16,-14 26,2 26,16 A26,26 0 1 1 -26,16 C-26,2 -16,-14 0,-40Z" fill={fill} {...ink} strokeWidth={5} />
);

export const Tap: React.FC = () => (
  <g filter="url(#wob)">
    <rect x={-10} y={70} width={240} height={52} rx={10} fill="#BFD0DE" {...ink} />
    <path d="M220,70 h48 a34,34 0 0 1 34,34 v74 h-54 v-56 h-28 z" fill="#BFD0DE" {...ink} />
    <rect x={155} y={34} width={36} height={38} fill="#9FB4C6" {...ink} />
    <rect x={118} y={14} width={112} height={22} rx={11} fill={C.alert} {...ink} />
  </g>
);

export const Calendar: React.FC = () => (
  <g filter="url(#wob)">
    <rect x={0} y={20} width={200} height={190} rx={22} fill="#fff" {...ink} />
    <path d="M0,42 a22,22 0 0 1 22,-22 h156 a22,22 0 0 1 22,22 v34 h-200 z" fill={C.alert} {...ink} />
    <line x1={50} y1={0} x2={50} y2={40} {...ink} strokeWidth={10} />
    <line x1={150} y1={0} x2={150} y2={40} {...ink} strokeWidth={10} />
    <text x={100} y={186} textAnchor="middle" fontFamily="'Baloo 2'" fontWeight={800} fontSize={120} fill={C.ink}>1</text>
  </g>
);

export const DizzyFace: React.FC<{spin: number}> = ({spin}) => (
  <g>
    <g filter="url(#wob)">
      <circle cx={0} cy={0} r={130} fill="#FFDDB0" {...ink} />
      <path d="M-50,62 q12,-14 25,0 q12,14 25,0 q12,-14 25,0 q12,14 25,0" fill="none" {...ink} />
    </g>
    <path d={spiral(2.4, 3.6)} transform={`translate(-48,-18) rotate(${spin})`} fill="none" {...ink} strokeWidth={6} />
    <path d={spiral(2.4, 3.6)} transform={`translate(48,-18) rotate(${-spin})`} fill="none" {...ink} strokeWidth={6} />
  </g>
);

export const Shower: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <g filter="url(#wob)">
        <path d="M-110,-130 h80 q30,0 30,30 v20" fill="none" {...ink} strokeWidth={12} />
        <path d="M-60,-40 a60,46 0 0 1 120,0 z" fill="#BFD0DE" {...ink} />
      </g>
      {[-36, -12, 12, 36].map((x, i) => (
        <line key={x} x1={x} y1={-26 + ((f * 4 + i * 9) % 30)} x2={x * 1.5} y2={20 + ((f * 4 + i * 9) % 30)} stroke={C.river} strokeWidth={8} strokeLinecap="round" />
      ))}
      <g filter="url(#wob)">
        <path d="M-70,110 q70,-40 140,0 v20 h-140 z" fill={C.riverLight} {...ink} />
      </g>
    </g>
  );
};

export const Pot: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g>
      {[-30, 0, 30].map((x, i) => (
        <path key={x} d={`M${x},-60 q14,-18 0,-36 q-14,-18 0,-36`} fill="none" stroke={C.muted} strokeWidth={6} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f / 5 + i)} />
      ))}
      <g filter="url(#wob)">
        <path d="M-95,-40 h190 v70 a60,60 0 0 1 -60,60 h-70 a60,60 0 0 1 -60,-60 z" fill={C.huang} {...ink} />
        <rect x={-110} y={-56} width={220} height={22} rx={11} fill="#B9461F" {...ink} />
        <path d="M-95,-10 h-30 M95,-10 h30" {...ink} strokeWidth={12} />
      </g>
    </g>
  );
};

export const Pyramid: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <path transform={`translate(${x},${y}) scale(${s})`} d="M0,-60 L62,40 L-62,40 Z" fill={C.sand} {...ink} strokeWidth={5} />
);

export const Palm: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M0,40 q4,-30 0,-60" fill="none" stroke="#8B5A2B" strokeWidth={7} strokeLinecap="round" />
    <path d="M0,-20 q-26,-10 -36,4 M0,-20 q26,-10 36,4 M0,-20 q-14,-24 -30,-22 M0,-20 q14,-24 30,-22" fill="none" stroke={C.green} strokeWidth={7} strokeLinecap="round" />
  </g>
);

export const Ziggurat: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x},${y})`} fill="#D9A866" {...ink} strokeWidth={5}>
    <rect x={-56} y={10} width={112} height={26} />
    <rect x={-38} y={-16} width={76} height={26} />
    <rect x={-20} y={-40} width={40} height={24} />
  </g>
);

export const Brick: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x},${y})`} {...ink} strokeWidth={5}>
    <rect x={-50} y={-30} width={100} height={66} fill="#C98A5B" />
    <path d="M-50,-8 h100 M-50,14 h100 M-20,-30 v22 M20,-8 v22 M-10,14 v22" fill="none" strokeWidth={3.5} />
  </g>
);

export const Pagoda: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x},${y})`} {...ink} strokeWidth={5}>
    <rect x={-22} y={0} width={44} height={36} fill="#F3D7A6" />
    <path d="M-46,4 L0,-22 L46,4 Z" fill={C.huang} />
    <rect x={-16} y={-36} width={32} height={18} fill="#F3D7A6" />
    <path d="M-34,-32 L0,-56 L34,-32 Z" fill={C.huang} />
  </g>
);

export const Fish: React.FC<{rot: number}> = ({rot}) => (
  <g transform={`rotate(${rot})`} filter="url(#wob)">
    <path d="M-60,0 q40,-46 90,0 q-50,46 -90,0 z" fill="#F2994A" {...ink} strokeWidth={6} />
    <path d="M30,0 l34,-30 v60 z" fill="#F2994A" {...ink} strokeWidth={6} />
    <circle cx={-34} cy={-6} r={6} fill={C.ink} />
  </g>
);

export const Boat: React.FC = () => (
  <g filter="url(#wob)">
    <path d="M-110,0 h220 l-34,46 h-152 z" fill="#B07A45" {...ink} />
    <line x1={0} y1={0} x2={0} y2={-150} {...ink} />
    <path d="M6,-146 q70,50 0,130 z" fill="#FFF7E6" {...ink} />
    <rect x={-90} y={-46} width={56} height={46} fill={C.sand} {...ink} />
    <path d="M-90,-23 h56 M-62,-46 v46" {...ink} strokeWidth={4} />
  </g>
);

export const Sprout: React.FC<{g: number}> = ({g}) => (
  <g transform={`scale(${g})`} style={{transformOrigin: '0 0'}}>
    <path d="M0,0 v-46" stroke={C.green} strokeWidth={7} strokeLinecap="round" />
    <path d="M0,-30 q-30,-4 -34,-30 q28,2 34,30 z M0,-40 q26,-6 32,-32 q-28,4 -32,32 z" fill={C.green} stroke="#2F7D3A" strokeWidth={3} />
  </g>
);
