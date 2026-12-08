// ঐচ্ছিক: npm run data — geoBoundaries (CC BY 4.0) থেকে নির্ভুল বিভাগ-সীমানা নামিয়ে src/data/real.ts লেখে।
// ব্যর্থ হলে কিছু বদলায় না, হাতে-আঁকা আনুমানিক সীমানাই চলে। (এই স্ক্রিপ্ট নেটওয়ার্ক-সংযোগে এখনও পরীক্ষা করা হয়নি।)
import fs from 'node:fs';
const MAP = {barisal: 'barishal', barishal: 'barishal', chittagong: 'chattogram', chattogram: 'chattogram', dhaka: 'dhaka', dacca: 'dhaka', khulna: 'khulna', mymensingh: 'mymensingh', rajshahi: 'rajshahi', rangpur: 'rangpur', sylhet: 'sylhet'};
try {
  const meta = await (await fetch('https://www.geoboundaries.org/api/current/gbOpen/BGD/ADM1/')).json();
  const gj = await (await fetch(meta.simplifiedGeometryGeoJSON || meta.gjDownloadURL)).json();
  const out = {};
  for (const f of gj.features) {
    const id = MAP[String(f.properties.shapeName).toLowerCase().replace(/\s*division/, '').trim()];
    if (!id) continue;
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    const ring = polys.map((p) => p[0]).sort((a, b) => b.length - a.length)[0];
    out[id] = ring.map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]);
  }
  if (Object.keys(out).length !== 8) throw new Error('৮টি বিভাগ পাওয়া যায়নি: ' + Object.keys(out).join(','));
  fs.writeFileSync(new URL('../src/data/real.ts', import.meta.url), `import type {LL} from '../math';\nexport const REAL_DIVISIONS: Record<string, LL[]> | null = ${JSON.stringify(out)} as Record<string, LL[]>;\n`);
  console.log('সফল: geoBoundaries (CC BY 4.0) — বিভাগ-সীমানা বসানো হয়েছে');
} catch (e) { console.error('ব্যর্থ, আনুমানিক সীমানাই থাকছে:', e.message); }
