// npm run srt  -> public/audio/voice.srt থেকে src/srt.ts বানায় (শুধু টাইমিংয়ের জন্য, স্ক্রিনে দেখানোর জন্য নয়)
import fs from 'node:fs';
const raw = fs.readFileSync(new URL('../public/audio/voice.srt', import.meta.url), 'utf8').replace(/\r/g, '');
const ts = (s) => { const m = s.match(/(\d+):(\d+):(\d+),(\d+)/); return +m[1]*3600 + +m[2]*60 + +m[3] + +m[4]/1000; };
const cues = raw.split(/\n\n+/).map((b) => b.trim()).filter(Boolean).map((b) => {
  const l = b.split('\n'); const [a, z] = l[1].split(' --> ');
  return [+l[0], ts(a), ts(z), l.slice(2).join(' ')];
});
const out = `// স্বয়ংক্রিয়ভাবে তৈরি (npm run srt)। হাতে বদলাবে না।\nexport const SRT: Array<[number, number, number, string]> = ${JSON.stringify(cues)};\n`;
fs.writeFileSync(new URL('../src/srt.ts', import.meta.url), out);
console.log(cues.length + ' cues');
