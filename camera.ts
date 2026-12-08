import {LL, lerp, easeInOutCubic, XY} from './math';
import {CAMERA, LAYOUT} from './config';

export type Cam = {lng: number; lat: number; z: number; b: number; p: number};

export const camAt = (t: number): Cam => {
  const k = CAMERA;
  if (t <= k[0].t) return k[0];
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1];
    if (t <= b.t) {
      const u0 = (t - a.t) / (b.t - a.t);
      const u = a.e === 'io' ? easeInOutCubic(u0) : u0;
      return {lng: lerp(a.lng, b.lng, u), lat: lerp(a.lat, b.lat, u), z: lerp(a.z, b.z, u), b: lerp(a.b, b.b, u), p: lerp(a.p, b.p, u)};
    }
  }
  return k[k.length - 1];
};

const mx = (lng: number, z: number) => ((lng + 180) / 360) * 256 * Math.pow(2, z);
const my = (lat: number, z: number) => {
  const s = Math.sin((lat * Math.PI) / 180);
  return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * 256 * Math.pow(2, z);
};

export type Projector = {
  cam: Cam;
  plane: (ll: LL) => XY; // টিল্টের আগের সমতল (ঘোরানো ম্যাপ) — টিল্ট-করা SVG স্তরের ভেতরে ব্যবহার
  screen: (ll: LL) => {x: number; y: number; s: number}; // টিল্ট প্রয়োগের পর চূড়ান্ত স্ক্রিন-অবস্থান (সোজা ওভারলে)
  pxPerDeg: number;
  bearing: number;
};

export const makeProjector = (cam: Cam): Projector => {
  const cx = mx(cam.lng, cam.z), cy = my(cam.lat, cam.z);
  const br = (cam.b * Math.PI) / 180, cb = Math.cos(br), sb = Math.sin(br);
  const th = (cam.p * Math.PI) / 180, ct = Math.cos(th), st = Math.sin(th);
  const {CX, CY, PERSPECTIVE: D} = LAYOUT;
  const rel = (ll: LL): XY => {
    const dx = mx(ll[0], cam.z) - cx, dy = my(ll[1], cam.z) - cy;
    return [dx * cb - dy * sb, dx * sb + dy * cb];
  };
  return {
    cam, bearing: cam.b, pxPerDeg: (256 * Math.pow(2, cam.z)) / 360,
    plane: (ll) => { const r = rel(ll); return [CX + r[0], CY + r[1]]; },
    screen: (ll) => {
      const [x, y] = rel(ll); const zz = y * st; const s = D / (D - zz);
      return {x: CX + x * s, y: CY + y * ct * s, s};
    },
  };
};
