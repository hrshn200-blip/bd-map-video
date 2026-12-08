import React from 'react';
import {spring} from 'remotion';
import {Projector} from './camera';
import {C, FONT} from './design';
import {Icon, PinShape} from './icons';
import {vis} from './Scene';
import {A, DIV_COLOR, DIV_LABELS, FPS, LAYOUT, PINS, POPUPS, STYLE, T, TAGS, Line, Popup} from './config';
import {BOAT_LINE, DIV_CENTER, POI, RICKSHAW_ROUTE, SHIP_ROUTES} from './geo';
import {LL, XY, clamp, easeInOutCubic, easeOutBack, easeOutExpo, fmtNum, lerp, pointAt, prog} from './math';

const sp = (frame: number, damping = 12, stiffness = 140) => spring({frame, fps: FPS, config: {damping, stiffness}});

// ---------- মাটির সঙ্গে-লক সোজা উপাদান ----------
const Locked: React.FC<{P: Projector; ll: LL; dx?: number; dy?: number; children: React.ReactNode; opacity?: number; scale?: number}> = ({P, ll, dx = 0, dy = 0, children, opacity = 1, scale = 1}) => {
  const s = P.screen(ll);
  return <div style={{position: 'absolute', left: s.x + dx, top: s.y + dy, transform: `translate(-50%,-100%) scale(${scale})`, transformOrigin: '50% 100%', opacity}}>{children}</div>;
};
const Ring: React.FC<{P: Projector; ll: LL; t: number; color?: string; k?: number}> = ({P, ll, t, color = C.hi, k = 1}) => {
  const s = P.screen(ll); const ph = ((t / STYLE.ringPeriod) % 1);
  return (
    <svg width={400} height={400} style={{position: 'absolute', left: s.x - 200, top: s.y - 200, opacity: k, overflow: 'visible'}}>
      {[0, 0.5].map((o, i) => { const q = (ph + o) % 1; return <ellipse key={i} cx={200} cy={200} rx={20 + 90 * q} ry={(20 + 90 * q) * 0.55} fill="none" stroke={color} strokeWidth={5} opacity={1 - q} />; })}
      <circle cx={200} cy={200} r={8} fill={color} stroke="#0B2530" strokeWidth={3} />
    </svg>
  );
};
const Pill: React.FC<{text: string; color?: string; size?: number}> = ({text, color = C.hi, size = STYLE.labelFont}) => (
  <div style={{background: C.card, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 30px 8px', color: C.text, fontFamily: FONT, fontWeight: 700, fontSize: size, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(0,0,0,.4)'}}>{text}</div>
);
const pinDrop = (t: number, a: number) => { const u = clamp((t - a) / 0.4); return {y: (1 - easeOutBack(u)) * -120, o: clamp((t - a) / 0.15), sc: lerp(1.3, 1, easeOutBack(u))}; };

export const Overlay: React.FC<{t: number; frame: number; P: Projector}> = ({t, frame, P}) => {
  const out: React.ReactNode[] = [];
  const sc = (pts: LL[]): XY[] => pts.map((q) => { const s = P.screen(q); return [s.x, s.y] as XY; });

  // বিভাগ-লেবেল
  DIV_LABELS.forEach((d) => {
    const v = vis(t, d.a, d.b, 0.35); if (v <= 0) return;
    const dr = pinDrop(t, d.a);
    out.push(
      <React.Fragment key={'dl' + d.div}>
        <Ring P={P} ll={d.ll} t={t} color={DIV_COLOR[d.div]} k={v} />
        <Locked P={P} ll={d.ll} dy={dr.y} opacity={v * dr.o} scale={dr.sc}><PinShape size={STYLE.pinSize} color={DIV_COLOR[d.div]} /></Locked>
        <Locked P={P} ll={d.ll} dy={-STYLE.pinSize * 1.3 - 14} opacity={v * clamp((t - d.a - 0.25) / 0.3)}><Pill text={d.text} color={DIV_COLOR[d.div]} /></Locked>
      </React.Fragment>
    );
  });
  // স্থান-পিন
  PINS.forEach((p, i) => {
    const v = vis(t, p.a, p.b, 0.35); if (v <= 0) return; const dr = pinDrop(t, p.a);
    out.push(<React.Fragment key={'pin' + i}><Ring P={P} ll={p.ll} t={t} k={v} /><Locked P={P} ll={p.ll} dy={dr.y} opacity={v * dr.o} scale={dr.sc}><PinShape size={STYLE.pinSize * 0.8} /></Locked></React.Fragment>);
  });

  // রিকশা (ঢাকা)
  { const v = vis(t, T.rickshaw.a, T.rickshaw.b, 0.3);
    if (v > 0) { const pts = sc(RICKSHAW_ROUTE); const q = pointAt(pts, easeInOutCubic(prog(t, T.rickshaw.a, T.rickshaw.b - 0.3)));
      out.push(<div key="rick" style={{position: 'absolute', left: q.x, top: q.y, opacity: v, transform: 'translate(-50%,-78%)'}}><Icon name="rickshaw" size={STYLE.iconMapPx} t={t} /></div>); } }
  // প্রশ্নবোধক ভাসা
  { const q = T.qmarks; if (t > q.a && t < q.b + 0.6) {
      const offs: XY[] = [[-210, -120], [190, -170], [-120, 60], [230, 40], [10, -230]];
      offs.forEach((o, i) => { const a = q.a + i * 0.28; const u = (t - a) / 1.4; if (u < 0 || u > 1) return; const s = P.screen(POI.dhaka);
        out.push(<div key={'q' + i} style={{position: 'absolute', left: s.x + o[0], top: s.y + o[1] - u * 90, opacity: Math.min(1, u * 6) * (1 - prog(u, 0.7, 1)), transform: `translate(-50%,-50%) scale(${lerp(0.4, 1, sp(Math.round((t - a) * FPS)))})`}}><Icon name="qmark" size={120} t={t + i} /></div>); }); } }
  // জাহাজ
  { const v = vis(t, T.ships.a, T.ships.b, 0.5);
    if (v > 0) SHIP_ROUTES.forEach((r, i) => { const pts = sc(r); const ph = ((t - T.ships.a) / 7 + i * 0.37) % 1; const u = ph < 0.5 ? ph * 2 : 2 - ph * 2; const q = pointAt(pts, easeInOutCubic(u));
      out.push(<div key={'ship' + i} style={{position: 'absolute', left: q.x, top: q.y, opacity: v * prog(t, T.ships.a + i * 0.3, T.ships.a + i * 0.3 + 0.4), transform: 'translate(-50%,-70%)'}}><Icon name="ship" size={100} t={t + i} /></div>); }); }
  // ভাসমান বাজারের নৌকা-ডট
  { const v = vis(t, T.boats.a, T.boats.b, 0.4);
    if (v > 0) { const pts = sc(BOAT_LINE); for (let i = 0; i < 9; i++) { const q = pointAt(pts, i / 8); const k = clamp((t - T.boats.a - i * 0.09) / 0.3);
      out.push(<div key={'b' + i} style={{position: 'absolute', left: q.x, top: q.y, opacity: v * k, transform: `translate(-50%,-70%) scale(${lerp(0.6, 1, easeOutBack(k))})`}}><Icon name="boat" size={62} t={t + i * 0.7} /></div>); } } }
  // কুয়াকাটা ও সমাপ্তির সূর্য-অর্ধবৃত্ত
  const arc = (key: string, a: number, b: number, p: number, vv: number) => {
    const s = P.screen(POI.kuakata); const r = 250; const phi = Math.PI * p;
    const x = s.x + r * Math.cos(phi), y = s.y - 40 - r * Math.sin(phi);
    return (
      <div key={key} style={{position: 'absolute', left: 0, top: 0, opacity: vv}}>
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <path d={`M${s.x - r} ${s.y - 40} A${r} ${r} 0 0 1 ${s.x + r} ${s.y - 40}`} fill="none" stroke="rgba(255,255,255,.9)" strokeWidth={6} strokeDasharray="2 18" strokeLinecap="round" />
          <line x1={s.x - r - 40} y1={s.y - 40} x2={s.x + r + 40} y2={s.y - 40} stroke={C.hi} strokeWidth={5} strokeLinecap="round" />
        </svg>
        <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-72%)'}}><Icon name="sun" size={130} t={t} /></div>
      </div>
    );
  };
  { const v = vis(t, T.kuakataSun.a, T.kuakataSun.b, 0.4); if (v > 0) out.push(arc('sunk', 0, 0, clamp((t - T.kuakataSun.a) / 3.0), v)); }
  { const a = T.endSun.a - 0.3; const v = clamp((t - a) / 0.5); if (v > 0) out.push(arc('sune', 0, 0, easeInOutCubic(prog(t, T.endSun.a, T.endSun.b)), v)); }
  // বাঘ (সুন্দরবন)
  { const v = vis(t, T.tiger.a, T.tiger.b, 0.4); if (v > 0) { const dr = pinDrop(t, T.tiger.a);
      out.push(<React.Fragment key="tiger"><Ring P={P} ll={POI.sundarbans} t={t} k={v} /><Locked P={P} ll={POI.sundarbans} dy={dr.y} opacity={v * dr.o} scale={dr.sc}><Icon name="tiger" size={150} t={t} /></Locked></React.Fragment>); } }
  // বাগেরহাটের ৮১ গম্বুজ (৯×৯)
  { const v = vis(t, T.domesGrid.a, T.domesGrid.b, 0.4);
    if (v > 0) { const s = P.screen(POI.bagerhat); const cells: React.ReactNode[] = []; const gap = 26;
      for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) { const n = r * 9 + c; const lit60 = n < 60;
        const when = lit60 ? T.domes60.a + (n / 60) * (T.domes60.b - T.domes60.a) : T.domes21.a + ((n - 60) / 21) * (T.domes21.b - T.domes21.a);
        const k = clamp((t - when) / 0.15);
        cells.push(<circle key={n} cx={c * gap} cy={r * gap} r={9} fill={k > 0 ? (lit60 ? C.hi : C.gold) : 'rgba(255,255,255,.25)'} stroke="#0B2530" strokeWidth={2.5} transform={`scale(1)`} opacity={k > 0 ? 1 : 0.7} />); }
      out.push(<svg key="domes" width={260} height={260} viewBox="-20 -20 240 240" style={{position: 'absolute', left: s.x + 120, top: s.y - 330, opacity: v, overflow: 'visible'}}><rect x={-18} y={-18} width={236} height={236} rx={30} fill={C.card} />{cells}</svg>); } }
  // পাহাড়পুর বিহারের সরল প্ল্যান
  { const v = vis(t, T.paharpur.a, T.paharpur.b, 0.5);
    if (v > 0) { const s = P.screen(POI.paharpur); const p = easeInOutCubic(prog(t, T.paharpur.a, T.paharpur.a + T.paharpur.draw));
      const pa = (d: string, o = 0) => <path d={d} pathLength={1} fill="none" stroke={C.hi} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - clamp(p * 1.4 - o)} />;
      out.push(<svg key="plan" width={260} height={260} viewBox="0 0 100 100" style={{position: 'absolute', left: s.x - 130, top: s.y - 420, opacity: v, overflow: 'visible'}}><rect x={-4} y={-4} width={108} height={108} rx={14} fill={C.card} />{pa('M10 10 H44 V4 H56 V10 H90 V90 H10 Z')}{pa('M20 20 H80 V80 H20 Z', 0.15)}{pa('M42 26 H58 V42 H74 V58 H58 V74 H42 V58 H26 V42 H42 Z', 0.3)}</svg>); } }
  // কান্তজীউ মন্দির + টাইল-গ্রিড
  { const v = vis(t, T.temple.a, T.temple.b, 0.4);
    if (v > 0) { const s = P.screen(POI.kantajew); const pop = easeOutBack(clamp((t - T.temple.a) / 0.35)); const crack = prog(t, T.crack.a, T.crack.b);
      out.push(<div key="temple" style={{position: 'absolute', left: s.x, top: s.y - 70, transform: `translate(-50%,-100%) scale(${pop})`, opacity: v}}><Icon name="temple" size={230} prog={crack} /></div>);
      const tv = vis(t, T.tiles.a, T.tiles.b, 0.4);
      if (tv > 0) { const tiles: React.ReactNode[] = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const k = clamp((t - T.tiles.a - (r * 4 + c) * 0.07) / 0.2);
        tiles.push(<rect key={r * 4 + c} x={c * 44} y={r * 44} width={38} height={38} rx={5} fill="#C0562B" stroke="#0B2530" strokeWidth={3} opacity={k} transform={`translate(${19 * (1 - k)} ${19 * (1 - k)}) scale(${k || 0.01})`} />); }
        out.push(<svg key="tiles" width={190} height={140} viewBox="-6 -6 190 140" style={{position: 'absolute', left: s.x + 140, top: s.y - 190, opacity: tv, overflow: 'visible'}}>{tiles}</svg>); } } }
  // টাইমলাইন-বার ১৭৫২ → ১৮৯৭
  { const tl = T.timeline; const v = vis(t, tl.a, tl.b, 0.4);
    if (v > 0) { const x0 = 140, x1 = 940, y = 1470; const p = easeInOutCubic(prog(t, tl.a, tl.a + 1.6)); const cx = lerp(x0, x1, p);
      const lab = (x: number, s: string, anchor: 'start' | 'end') => <text x={x} y={y - 26} textAnchor={anchor} fontFamily={FONT} fontWeight={700} fontSize={46} fill={C.text} stroke="#0B2530" strokeWidth={8} paintOrder="stroke">{s}</text>;
      out.push(<svg key="tl" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: v}}><line x1={x0} y1={y} x2={x1} y2={y} stroke="rgba(255,255,255,.35)" strokeWidth={14} strokeLinecap="round" /><line x1={x0} y1={y} x2={cx} y2={y} stroke={C.hi} strokeWidth={14} strokeLinecap="round" /><circle cx={cx} cy={y} r={20} fill={C.gold} stroke="#0B2530" strokeWidth={5} />{lab(x0, fmtNum(tl.yearA), 'start')}{lab(x1, fmtNum(tl.yearB), 'end')}</svg>); } }
  // হুকের তিন আইকন
  [['sun', T.hookSun, 270], ['boat', T.hookBoat, 540], ['tiger', T.hookTiger, 810]].forEach(([name, w, x]) => {
    const win = w as {a: number; b: number}; const v = vis(t, win.a, win.b, 0.35); if (v <= 0) return;
    out.push(<div key={'hook' + name} style={{position: 'absolute', left: x as number, top: 640, opacity: v, transform: `translate(-50%,-50%) scale(${lerp(0.6, 1, sp(Math.round((t - win.a) * FPS)))})`}}><Icon name={name as 'sun'} size={230} t={t} /></div>);
  });
  // সমাপ্তি: আট বিভাগে আইকন
  T.endIcons.forEach((e, i) => { const v = clamp((t - e.at) / 0.3) * vis(t, e.at, 1e9, 0.01) * (1 - prog(t, T.fade.a - 0.4, T.fade.a)); if (v <= 0) return;
    const s = P.screen(DIV_CENTER[e.div]); const k = easeOutBack(clamp((t - e.at) / 0.4));
    out.push(<div key={'ei' + i} style={{position: 'absolute', left: s.x, top: s.y, opacity: v, transform: `translate(-50%,-50%) scale(${lerp(0.6, 1, k)})`}}><Icon name={e.icon} size={STYLE.iconMapPx} t={t + i} /></div>); });
  return <>{out}</>;
};

// ---------- স্ক্রিন-লকড পপআপ ----------
const fit = (s: string, size: number, maxW: number) => { const est = Array.from(s).length * size * 0.5; return est > maxW ? size * (maxW / est) : size; };
const lineText = (l: Line, t: number) => {
  let s = (l.prefix ?? '') + (l.text ?? '');
  if (l.num) { const n = l.num; const v = n.from + (n.to - n.from) * easeOutExpo(prog(t, n.t0, n.t1)); s += fmtNum(v, n.group); }
  return s + (l.suffix ?? '');
};
const LineEl: React.FC<{l: Line; t: number; maxW: number}> = ({l, t, maxW}) => {
  const full = (l.prefix ?? '') + (l.text ?? '') + (l.num ? fmtNum(l.num.to, l.num.group) : '') + (l.suffix ?? '');
  const size = fit(full, l.size ?? 100, maxW);
  return <div style={{fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.18, color: l.color ?? (l.num ? C.hi : C.text), whiteSpace: 'nowrap', textAlign: 'center', fontVariantNumeric: 'tabular-nums'}}>{lineText(l, t)}</div>;
};
const Chip: React.FC<{l: Line; t: number; scale: number; opacity: number}> = ({l, t, scale, opacity}) => (
  <div style={{transform: `scale(${scale})`, opacity, background: 'rgba(6,30,38,.95)', border: `4px solid ${C.hi}`, borderRadius: 999, padding: '2px 32px 8px', color: C.text, fontFamily: FONT, fontWeight: 700, fontSize: l.size ?? STYLE.tagFont, whiteSpace: 'nowrap'}}>{lineText(l, t)}</div>
);

export const Popups: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  let idx = -1;
  for (let i = 0; i < POPUPS.length; i++) if (POPUPS[i].at <= t) idx = i;
  const els: React.ReactNode[] = [];
  const render = (p: Popup, i: number) => {
    const next = POPUPS[i + 1]; const end = Math.min(p.at + p.dur, next ? Math.max(next.at, p.at + 0.9) : 1e9);
    if (t > end + 0.01) return null;
    const local = Math.round((t - p.at) * FPS);
    const s = lerp(0.6, 1, sp(local, 11, 150)); const enter = clamp((t - p.at) / 0.12);
    const ex = prog(t, end - 0.15, end);
    const iconW = p.icon ? 190 : 0; const maxW = LAYOUT.POPUP_MAX_W - STYLE.popupPad[1] * 2 - iconW;
    return (
      <div key={'pp' + i} style={{position: 'absolute', left: 0, top: LAYOUT.POPUP_Y, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: 'translateY(-50%)', opacity: enter * (1 - ex), pointerEvents: 'none'}}>
        <div style={{transform: `scale(${s * (1 - 0.12 * ex)})`, display: 'flex', alignItems: 'center', gap: 22, background: C.card, borderRadius: STYLE.popupRadius, padding: `${STYLE.popupPad[0]}px ${STYLE.popupPad[1]}px`, borderLeft: `14px solid ${C.hi}`, boxShadow: '0 14px 40px rgba(0,0,0,.5)', maxWidth: LAYOUT.POPUP_MAX_W}}>
          {p.icon && <div style={{width: 168, height: 168, flex: 'none'}}><Icon name={p.icon} size={168} t={t} prog={p.icon === 'donut' ? easeOutExpo(prog(t, p.iconT0 ?? p.at, (p.iconT0 ?? p.at) + 1.1)) : p.icon === 'cup' ? prog(t, p.iconT0 ?? p.at, (p.iconT0 ?? p.at) + 1.4) : p.icon === 'book' ? prog(t, p.iconT0 ?? p.at, (p.iconT0 ?? p.at) + 0.8) : 1} /></div>}
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>{p.lines.map((l, k) => <LineEl key={k} l={l} t={t} maxW={maxW} />)}</div>
        </div>
        {p.tag && t >= p.tag.at && <div style={{marginTop: LAYOUT.TAG_GAP}}><Chip l={p.tag.line} t={t} scale={lerp(0.6, 1, sp(Math.round((t - p.tag.at) * FPS), 12, 160))} opacity={clamp((t - p.tag.at) / 0.1)} /></div>}
      </div>
    );
  };
  if (idx >= 0) { els.push(render(POPUPS[idx], idx)); if (idx > 0) els.push(render(POPUPS[idx - 1], idx - 1)); }
  TAGS.forEach((g, i) => { const e = g.at + g.dur; if (t < g.at || t > e) return; const ex = prog(t, e - 0.2, e);
    els.push(<div key={'tg' + i} style={{position: 'absolute', left: 0, top: LAYOUT.POPUP_Y + 200, width: 1080, display: 'flex', justifyContent: 'center', opacity: clamp((t - g.at) / 0.1) * (1 - ex)}}><Chip l={g.line} t={t} scale={lerp(0.6, 1, sp(Math.round((t - g.at) * FPS), 12, 160))} opacity={1} /></div>); });
  return <>{els}</>;
};
