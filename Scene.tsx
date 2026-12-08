import React from 'react';
import {Projector} from './camera';
import {C} from './design';
import {DIVS, DIV_IDS, MAINLAND, SRILANKA, RIVERS, COUNTRY, HAS_REAL, SUNDARBANS, COAST_COXS, SHIP_ROUTES, RICKSHAW_ROUTE, POI, DivId} from './geo';
import {ALL_LIT, COUNTRY_GLOW, DIV_COLOR, FOCUS, STYLE, T} from './config';
import {LL, XY, clamp, easeInOutCubic, hash, pointInPoly, polyLen, prog, toPath, lerp} from './math';

export const vis = (t: number, a: number, b: number, fade = 0.5) => clamp((t - a) / fade) * clamp((b - t) / fade);

const SYL_DOTS: {ll: LL; d: number}[] = (() => {
  const o: {ll: LL; d: number}[] = []; let n = 0;
  for (let lat = 24.0; lat < 25.3; lat += 0.05) for (let lng = 90.95; lng < 92.3; lng += 0.05) {
    const j: LL = [lng + (hash(n++) - 0.5) * 0.04 + ((Math.round(lat * 20) % 2) * 0.025), lat + (hash(n++) - 0.5) * 0.03];
    if (pointInPoly(j, DIVS.sylhet) && hash(n++) > 0.35) o.push({ll: j, d: hash(n++)});
  }
  return o;
})();
const WAVES: LL[] = Array.from({length: 22}, (_, i) => [POI.ratargul[0] + (hash(i * 3 + 1) - 0.5) * 0.17, POI.ratargul[1] + (hash(i * 3 + 2) - 0.5) * 0.11] as LL);

export const MapScene: React.FC<{t: number; P: Projector}> = ({t, P}) => {
  const pl = (pts: LL[]): XY[] => pts.map(P.plane);
  const f = (d: DivId) => { const e = FOCUS.find((x) => x.div === d)!; return vis(t, e.a, e.b, 0.6); };
  const focusVals = DIV_IDS.map(f);
  const anyFocus = Math.max(...focusVals);
  const allLit = vis(t, ALL_LIT.a, ALL_LIT.b, 0.8);
  const glow = Math.max(...COUNTRY_GLOW.map((g) => vis(t, g.a, g.b, 0.7)));
  const draw = (pts: XY[], p: number, color: string, w: number, extra?: React.CSSProperties) => {
    const len = polyLen(pts); if (p <= 0) return null;
    return <path d={toPath(pts)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} style={extra} />;
  };

  // নদী-রেখা: বরিশালে উজ্জ্বল
  const barishalBoost = vis(t, T.barishalRivers.a, T.barishalRivers.b, 0.6);
  const sund = vis(t, T.mangrove.a, T.mangrove.b, 0.8);
  const sundPoly = pl(SUNDARBANS);
  const hatch: React.ReactNode[] = [];
  if (sund > 0) {
    const xs = sundPoly.map((p) => p[0]), ys = sundPoly.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const gap = Math.max(10, P.pxPerDeg * 0.018); const h = y1 - y0;
    for (let x = x0 - h; x < x1; x += gap) hatch.push(<line key={x} x1={x} y1={y1} x2={x + h} y2={y0} stroke="#2E8B57" strokeWidth={3.5} />);
  }
  const tea = vis(t, T.teaDots.a, T.teaDots.b, 0.8);
  const teaGrow = prog(t, T.teaDots.a, T.teaDots.a + 1.8);
  const rat = vis(t, T.ratargul.a, T.ratargul.b, 0.6);
  const cox = T.coxLine; const coxP = easeInOutCubic(prog(t, cox.a, cox.b));
  const coxOut = 1 - prog(t, T.ships.a - 1.0, T.ships.a);
  const shipsV = vis(t, T.ships.a, T.ships.b, 0.6);
  const rickV = vis(t, T.rickshaw.a - 0.4, T.rickshaw.b + 0.2, 0.4);
  const linkP = easeInOutCubic(prog(t, T.link.a, T.link.b)); const linkV = 1 - prog(t, T.link.show, T.link.show + 0.6);

  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs>
        <clipPath id="sundClip"><path d={toPath(sundPoly, true)} /></clipPath>
        <clipPath id="sylClip"><path d={toPath(pl(DIVS.sylhet), true)} /></clipPath>
      </defs>
      {/* প্রতিবেশী স্থলভাগ (সরল) */}
      <path d={toPath(pl(MAINLAND), true)} fill={C.neighbor} stroke="#E9DFC4" strokeWidth={3} strokeLinejoin="round" opacity={lerp(1, 0.75, anyFocus)} />
      <path d={toPath(pl(SRILANKA), true)} fill={C.neighbor} stroke="#E9DFC4" strokeWidth={3} />
      {/* বিভাগসমূহ */}
      {DIV_IDS.map((d, i) => {
        const fo = focusVals[i];
        const dim = anyFocus * (1 - fo) * (1 - allLit);
        const col = DIV_COLOR[d];
        const path = toPath(pl(DIVS[d]), true);
        return (
          <g key={d} style={{opacity: lerp(1, STYLE.dimOpacity, dim), filter: dim > 0.05 ? `blur(${(STYLE.blurPx * dim).toFixed(2)}px)` : undefined}}>
            <path d={path} fill={C.land} stroke={C.border} strokeWidth={STYLE.borderPx} strokeLinejoin="round" />
            <path d={path} fill={col} fillOpacity={0.5 * Math.max(fo, allLit * 0.9)} stroke="none" />
            <path d={path} fill="none" stroke={col} strokeWidth={STYLE.activeBorderPx} strokeLinejoin="round" strokeOpacity={Math.max(fo, allLit)} style={{filter: `drop-shadow(0 0 ${STYLE.glow * Math.max(fo, allLit)}px ${col})`}} />
          </g>
        );
      })}
      {/* দেশের সীমানা-জ্বলন (হুক ও সমাপ্তি) */}
      {glow > 0.01 && (HAS_REAL ? DIV_IDS : ['country' as const]).map((d) => <path key={d} d={toPath(pl(d === 'country' ? COUNTRY : DIVS[d]), true)} fill="none" stroke={C.hi} strokeWidth={8} strokeLinejoin="round" strokeOpacity={glow} style={{filter: `drop-shadow(0 0 ${STYLE.glow}px ${C.hi})`}} />)}
      {/* নদী */}
      {RIVERS.map((r) => {
        const barishal = r.name.startsWith('barishal') || r.name === 'arial' || r.name === 'kirtankhola';
        const w = r.w * (barishal ? lerp(1, 1.9, barishalBoost) : 1);
        return <path key={r.name} d={toPath(pl(r.pts))} fill="none" stroke={C.river} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={0.95} style={barishal && barishalBoost > 0.05 ? {filter: `drop-shadow(0 0 ${8 * barishalBoost}px ${C.river})`} : undefined} />;
      })}
      {/* সুন্দরবন হ্যাচ */}
      {sund > 0 && <g clipPath="url(#sundClip)" opacity={sund * 0.9}><path d={toPath(sundPoly, true)} fill="#2E8B57" fillOpacity={0.35} />{hatch}</g>}
      {sund > 0 && <path d={toPath(sundPoly, true)} fill="none" stroke="#2E8B57" strokeWidth={4} opacity={sund} />}
      {/* সিলেটের চা-বাগান ডট */}
      {tea > 0 && (
        <g clipPath="url(#sylClip)" opacity={tea}>
          {SYL_DOTS.map((s, i) => { const p = P.plane(s.ll); const g = clamp((teaGrow - s.d * 0.7) / 0.3); return g > 0 ? <circle key={i} cx={p[0]} cy={p[1]} r={Math.max(3, P.pxPerDeg * 0.006) * g} fill="#2E8B3A" /> : null; })}
        </g>
      )}
      {/* রাতারগুল জলাভূমির ঢেউ */}
      {rat > 0 && WAVES.map((w, i) => { const p = P.plane(w); const k = clamp((t - T.ratargul.a - i * 0.04) / 0.4) * rat; return k > 0 ? <path key={i} d={`M${p[0] - 16} ${p[1]} q8 -9 16 0 t16 0`} fill="none" stroke="#1E88B5" strokeWidth={4} strokeLinecap="round" opacity={k} /> : null; })}
      {/* কক্সবাজার সৈকত-রেখা */}
      {coxP > 0 && coxOut > 0 && <g opacity={coxOut}>{draw(pl(COAST_COXS), coxP, '#FFFFFF', 17)}{draw(pl(COAST_COXS), coxP, C.hi, 10, {filter: `drop-shadow(0 0 10px ${C.hi})`})}</g>}
      {/* জাহাজের ডটেড রুট */}
      {shipsV > 0 && SHIP_ROUTES.map((r, i) => { const pts = pl(r); return <g key={i} opacity={shipsV}><path d={toPath(pts)} fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth={14} strokeDasharray="0.1 20" strokeLinecap="round" /><path d={toPath(pts)} fill="none" stroke="#FFFFFF" strokeWidth={9} strokeDasharray="0.1 20" strokeLinecap="round" /></g>; })}
      {/* ঢাকার রিকশা-পথ */}
      {rickV > 0 && <g opacity={rickV}><path d={toPath(pl(RICKSHAW_ROUTE))} fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth={12} strokeLinecap="round" /><path d={toPath(pl(RICKSHAW_ROUTE))} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" /></g>}
      {/* পাহাড়পুর ↔ বাগেরহাট সংযোগ */}
      {linkP > 0 && linkV > 0 && <g opacity={linkV}>{draw(pl([POI.paharpur, [89.35, 23.85], POI.bagerhat]), linkP, '#FFFFFF', 12)}{draw(pl([POI.paharpur, [89.35, 23.85], POI.bagerhat]), linkP, C.hi, 7, {filter: `drop-shadow(0 0 8px ${C.hi})`})}</g>}
    </svg>
  );
};
