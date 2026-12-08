import React from 'react';
import {C, FONT} from './design';
import type {Icon as IconName} from './config';

const D = '#0B2530'; // গাঢ় আউটলাইন
const sw = 4.5;
const CREAM = '#FFF3D6';
const TEA = ['#7A2E1D', '#C0562B', '#E8892B', '#F2C14E', '#9CCB5C', '#3FA35B', '#2E7D6B'];

type P = {t: number; prog: number}; // t = সেকেন্ডে স্থানীয় সময় (নড়াচড়া), prog = 0..1 (ভরা/খোলা)

const Sun: React.FC<P> = ({t}) => (
  <g>
    <line x1="12" y1="72" x2="88" y2="72" stroke={D} strokeWidth={sw} strokeLinecap="round" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => {
      const a = Math.PI + (i * Math.PI) / 6; const r1 = 30 + Math.sin(t * 4 + i) * 2, r2 = 42 + Math.sin(t * 4 + i) * 3;
      return <line key={i} x1={50 + Math.cos(a) * r1} y1={72 + Math.sin(a) * r1} x2={50 + Math.cos(a) * r2} y2={72 + Math.sin(a) * r2} stroke={C.hi} strokeWidth={6} strokeLinecap="round" />;
    })}
    <path d="M24 72 A26 26 0 0 1 76 72 Z" fill={C.gold} stroke={D} strokeWidth={sw} strokeLinejoin="round" />
  </g>
);
const Boat: React.FC<P> = ({t}) => {
  const bob = Math.sin(t * 3) * 3;
  return (
    <g transform={`translate(0 ${bob})`}>
      <path d="M34 58 Q50 30 70 58 Z" fill={CREAM} stroke={D} strokeWidth={sw} strokeLinejoin="round" />
      <path d="M8 58 Q50 98 92 58 Z" fill={C.hi} stroke={D} strokeWidth={sw} strokeLinejoin="round" />
      <path d="M6 88 q8 -7 16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#7FD6FF" strokeWidth={4} strokeLinecap="round" transform={`translate(${Math.sin(t * 2) * 4} 0)`} />
    </g>
  );
};
const Tiger: React.FC<P> = ({t}) => {
  const tail = Math.sin(t * 4) * 6;
  return (
    <g>
      <path d={`M24 50 Q8 ${44 + tail} 10 ${26 + tail}`} fill="none" stroke={D} strokeWidth={13} strokeLinecap="round" />
      <path d={`M24 50 Q8 ${44 + tail} 10 ${26 + tail}`} fill="none" stroke={C.hi} strokeWidth={6} strokeLinecap="round" />
      {[30, 44, 60, 72].map((x, i) => <rect key={x} x={x} y={58} width={9} height={22 + (i % 2 ? Math.sin(t * 6) * 2 : -Math.sin(t * 6) * 2)} rx={4} fill={C.hi} stroke={D} strokeWidth={sw} />)}
      <rect x={20} y={36} width={58} height={28} rx={14} fill={C.hi} stroke={D} strokeWidth={sw} />
      <circle cx={78} cy={38} r={14} fill={C.hi} stroke={D} strokeWidth={sw} />
      <circle cx={70} cy={26} r={5.5} fill={C.hi} stroke={D} strokeWidth={sw - 1} />
      <circle cx={87} cy={26} r={5.5} fill={C.hi} stroke={D} strokeWidth={sw - 1} />
      {[34, 44, 54, 64].map((x) => <line key={x} x1={x} y1={38} x2={x - 3} y2={52} stroke={D} strokeWidth={4.5} strokeLinecap="round" />)}
      <line x1={73} y1={30} x2={75} y2={34} stroke={D} strokeWidth={3.5} strokeLinecap="round" />
      <line x1={84} y1={30} x2={82} y2={34} stroke={D} strokeWidth={3.5} strokeLinecap="round" />
      <circle cx={74} cy={39} r={2.4} fill={D} /><circle cx={84} cy={39} r={2.4} fill={D} />
      <ellipse cx={79} cy={45} rx={4} ry={2.8} fill={D} />
    </g>
  );
};
const Rickshaw: React.FC<P> = ({t}) => {
  const spokes = (cx: number) => [0, 1, 2].map((i) => { const a = t * 8 + (i * Math.PI) / 3; return <line key={i} x1={cx - Math.cos(a) * 13} y1={76 - Math.sin(a) * 13} x2={cx + Math.cos(a) * 13} y2={76 + Math.sin(a) * 13} stroke={D} strokeWidth={2.5} />; });
  return (
    <g transform={`translate(0 ${Math.sin(t * 9) * 1.2})`}>
      <path d="M36 62 Q36 30 64 30 L72 62 Z" fill={C.hi} stroke={D} strokeWidth={sw} strokeLinejoin="round" />
      <rect x={34} y={58} width={44} height={9} rx={3} fill={CREAM} stroke={D} strokeWidth={sw - 1} />
      <line x1={78} y1={64} x2={94} y2={52} stroke={D} strokeWidth={sw} strokeLinecap="round" />
      <circle cx={28} cy={76} r={14} fill="none" stroke={D} strokeWidth={sw} />
      <circle cx={74} cy={76} r={14} fill="none" stroke={D} strokeWidth={sw} />
      {spokes(28)}{spokes(74)}
      <line x1={28} y1={76} x2={44} y2={64} stroke={D} strokeWidth={sw - 1} strokeLinecap="round" />
    </g>
  );
};
const QMark: React.FC<P> = ({t}) => (
  <text x={50} y={78} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={96} fill={C.gold} stroke={D} strokeWidth={7} paintOrder="stroke" transform={`rotate(${Math.sin(t * 3) * 6} 50 50)`}>?</text>
);
const Book: React.FC<P> = ({prog}) => {
  const o = Math.min(1, Math.max(0, prog)); const lift = 1 - o;
  return (
    <g>
      <path d={`M50 34 L${50 - 36 * (0.35 + 0.65 * o)} 28 L${50 - 36 * (0.35 + 0.65 * o)} ${78 - lift * 8} L50 82 Z`} fill={CREAM} stroke={D} strokeWidth={sw} strokeLinejoin="round" />
      <path d="M50 34 L86 28 L86 78 L50 82 Z" fill={CREAM} stroke={D} strokeWidth={sw} strokeLinejoin="round" />
      {[44, 54, 64].map((y) => <line key={y} x1={58} y1={y - 8} x2={79} y2={y - 11} stroke={C.hi} strokeWidth={4} strokeLinecap="round" />)}
      <path d="M50 34 L50 82" stroke={D} strokeWidth={sw} />
      <path d="M12 86 L88 86" stroke={C.hi} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};
const Sweet: React.FC<P> = ({t}) => (
  <g>
    <ellipse cx={50} cy={76} rx={40} ry={11} fill={CREAM} stroke={D} strokeWidth={sw} />
    {[[34, 62], [66, 62], [50, 46], [50, 64], [26, 70], [74, 70]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y - Math.sin(t * 3 + i) * 1.2} r={13} fill={i % 2 ? '#E8892B' : '#C0562B'} stroke={D} strokeWidth={sw - 1} />
    ))}
  </g>
);
const Cup: React.FC<P> = ({t, prog}) => {
  const bands = TEA.length; const filled = Math.min(1, Math.max(0, prog)) * bands;
  return (
    <g>
      <clipPath id="cupclip"><path d="M22 34 H74 L67 76 Q65 86 56 86 H40 Q31 86 29 76 Z" /></clipPath>
      <g clipPath={`url(#cupclip)`}>
        {TEA.map((c, i) => { const h = 50 / bands; const f = Math.min(1, Math.max(0, filled - i)); return <rect key={i} x={20} y={86 - (i + f) * h} width={56} height={f * h + 0.6} fill={c} />; })}
      </g>
      <path d="M22 34 H74 L67 76 Q65 86 56 86 H40 Q31 86 29 76 Z" fill="none" stroke={D} strokeWidth={sw} strokeLinejoin="round" />
      <path d="M74 42 q16 0 14 14 q-2 12 -17 12" fill="none" stroke={D} strokeWidth={sw} strokeLinecap="round" />
      <path d="M38 24 q-5 -8 0 -14 M52 24 q-5 -8 0 -14 M66 24 q-5 -8 0 -14" fill="none" stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={4} strokeLinecap="round" transform={`translate(0 ${Math.sin(t * 3) * 2})`} />
    </g>
  );
};
const Ship: React.FC<P> = ({t}) => (
  <g transform={`translate(0 ${Math.sin(t * 3) * 2.5}) rotate(${Math.sin(t * 2) * 2} 50 70)`}>
    {['#E5252A', '#2F6BFF', C.gold].map((c, i) => <rect key={i} x={16 + i * 17} y={46} width={15} height={14} fill={c} stroke={D} strokeWidth={3} />)}
    <rect x={68} y={34} width={18} height={26} fill={CREAM} stroke={D} strokeWidth={sw - 1} />
    <rect x={73} y={22} width={8} height={12} fill={C.hi} stroke={D} strokeWidth={3} />
    <path d="M8 60 L92 60 L82 80 H20 Z" fill={C.hi} stroke={D} strokeWidth={sw} strokeLinejoin="round" />
    <path d="M6 90 q8 -6 16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#7FD6FF" strokeWidth={4} strokeLinecap="round" />
  </g>
);
const Donut: React.FC<P> = ({prog}) => {
  const r = 32, c = 2 * Math.PI * r;
  return (
    <g transform="rotate(-90 50 50)">
      <circle cx={50} cy={50} r={r} fill="none" stroke="#1B4652" strokeWidth={15} />
      <circle cx={50} cy={50} r={r} fill="none" stroke={C.hi} strokeWidth={15} strokeLinecap="round" strokeDasharray={`${c * prog * 0.92} ${c}`} />
    </g>
  );
};
const Vihara: React.FC<P> = ({prog}) => (
  <g opacity={0.35 + 0.65 * Math.min(1, prog + 0.01)}>
    <rect x={10} y={72} width={80} height={14} fill={C.hi} stroke={D} strokeWidth={sw} />
    <rect x={22} y={56} width={56} height={16} fill="#F2B45A" stroke={D} strokeWidth={sw} />
    <rect x={34} y={42} width={32} height={14} fill={C.hi} stroke={D} strokeWidth={sw} />
    <path d="M42 42 L50 18 L58 42 Z" fill="#F2B45A" stroke={D} strokeWidth={sw} strokeLinejoin="round" />
    <line x1={50} y1={10} x2={50} y2={18} stroke={D} strokeWidth={sw} strokeLinecap="round" />
  </g>
);
const Temple: React.FC<P> = ({prog}) => {
  const crack = Math.min(1, Math.max(0, prog));
  return (
    <g>
      <rect x={14} y={70} width={72} height={16} fill="#C0562B" stroke={D} strokeWidth={sw} />
      <rect x={24} y={54} width={52} height={16} fill="#E8892B" stroke={D} strokeWidth={sw} />
      <rect x={34} y={40} width={32} height={14} fill="#C0562B" stroke={D} strokeWidth={sw} />
      {[[16, 54], [78, 54], [26, 40], [68, 40]].map(([x, y], i) => <path key={i} d={`M${x - 5} ${y} L${x} ${y - 16} L${x + 5} ${y} Z`} fill="#E8892B" stroke={D} strokeWidth={3.5} strokeLinejoin="round" opacity={crack > 0.6 && i % 2 === 0 ? 0.25 : 1} transform={crack > 0.6 && i % 2 === 0 ? `rotate(${i ? 14 : -14} ${x} ${y})` : undefined} />)}
      <path d="M42 40 L50 12 L58 40 Z" fill="#E8892B" stroke={D} strokeWidth={sw} strokeLinejoin="round" />
      {crack > 0 && <path d={`M50 14 L46 ${14 + 12 * crack} L52 ${22 + 10 * crack} L47 ${30 + 8 * crack}`} fill="none" stroke={D} strokeWidth={3.5} strokeLinecap="round" />}
    </g>
  );
};

export const Icon: React.FC<{name: IconName; size: number; t?: number; prog?: number}> = ({name, size, t = 0, prog = 1}) => {
  const map: Record<IconName, React.FC<P>> = {sun: Sun, boat: Boat, tiger: Tiger, rickshaw: Rickshaw, book: Book, sweet: Sweet, cup: Cup, ship: Ship, donut: Donut, vihara: Vihara, temple: Temple, qmark: QMark};
  const Cmp = map[name];
  return <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible', display: 'block'}}><Cmp t={t} prog={prog} /></svg>;
};

// পিন (ওপর থেকে পড়ে বাউন্স) — আকার px
export const PinShape: React.FC<{size: number; color?: string}> = ({size, color = C.hi}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 60 78" style={{overflow: 'visible', display: 'block'}}>
    <path d="M30 74 C30 74 6 44 6 28 A24 24 0 0 1 54 28 C54 44 30 74 30 74 Z" fill={color} stroke={D} strokeWidth={4} strokeLinejoin="round" />
    <circle cx={30} cy={28} r={9} fill="#FFFFFF" stroke={D} strokeWidth={3} />
  </svg>
);
