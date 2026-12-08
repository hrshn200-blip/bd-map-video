export type LL = [number, number]; // [lng, lat]
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (x: number, a: number, b: number) => clamp((x - a) / (b - a));

// ইজিং: শুধু তিনটি (ক্যামেরা/লাইন = easeInOutCubic, আইকন/পিন = easeOutBack, পপ-ইন = spring), সঙ্গে কাউন্টারের easeOutExpo
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutBack = (t: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const easeInCubic = (t: number) => t * t * t;

const BN = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
export const bn = (s: string | number) => String(s).replace(/\d/g, (d) => BN[+d]);
export const fmtNum = (n: number, group = false) => {
  const r = Math.round(n); const s = String(r);
  return bn(group && s.length > 3 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : s);
};

// Chaikin: কোণ নরম করে, প্রান্ত বিন্দু অপরিবর্তিত (যাতে সীমানা মিলে থাকে)
export const chaikin = (pts: LL[], iter = 2): LL[] => {
  let p = pts;
  for (let k = 0; k < iter; k++) {
    const n: LL[] = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i], b = p[i + 1];
      n.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      n.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    n.push(p[p.length - 1]); p = n;
  }
  return p;
};

export const pointInPoly = (pt: LL, poly: LL[]) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

export const centroid = (poly: LL[]): LL => {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x0, y0] = poly[i], [x1, y1] = poly[(i + 1) % poly.length];
    const f = x0 * y1 - x1 * y0; a += f; cx += (x0 + x1) * f; cy += (y0 + y1) * f;
  }
  a *= 0.5; return [cx / (6 * a), cy / (6 * a)];
};

// স্ক্রিন-পিক্সেল পলিলাইন: দৈর্ঘ্য ও t-অবস্থান
export type XY = [number, number];
export const polyLen = (p: XY[]) => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
export const pointAt = (p: XY[], t: number): {x: number; y: number; ang: number} => {
  const total = polyLen(p); let d = clamp(t) * total;
  for (let i = 1; i < p.length; i++) {
    const seg = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (d <= seg || i === p.length - 1) {
      const u = seg === 0 ? 0 : clamp(d / seg);
      return {x: lerp(p[i - 1][0], p[i][0], u), y: lerp(p[i - 1][1], p[i][1], u), ang: Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0])};
    }
    d -= seg;
  }
  return {x: p[0][0], y: p[0][1], ang: 0};
};
export const toPath = (p: XY[], close = false) => p.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('') + (close ? 'Z' : '');
// নির্ধারিত (deterministic) ছদ্ম-র‍্যান্ডম
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
