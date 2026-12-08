// সব সময়, ক্যামেরা, টেক্সট ও রং এখানে। সময় আসে SRT থেকে: A(n) = n-নম্বর SRT-লাইনের শুরু − ০.২ সেকেন্ড।
import {SRT} from './srt';
import {DivId, POI} from './geo';
import type {LL} from './math';

export const FPS = 30, W = 1080, H = 1920;
export const LEAD = 0.2;
export const VOICE_END = SRT[SRT.length - 1][2];
export const TAIL = 2.4; // শেষ কথার পর: ফেড-আউট + নীরব স্থির ফ্রেম
export const DURATION = Math.ceil((VOICE_END + TAIL) * FPS);
export const st = (n: number) => SRT[n - 1][1];
export const A = (n: number, off = 0) => st(n) - LEAD + off;
export const frames = (sec: number) => Math.round(sec * FPS);

export const LAYOUT = {
  CX: 540, CY: 1120, PERSPECTIVE: 1600,
  SAFE_TOP: 250, SAFE_BOTTOM: 400, SAFE_SIDE: 60,
  POPUP_Y: 440, POPUP_MAX_W: 940, TAG_GAP: 26,
};

// ---------- ক্যামেরা: e='io' মানে এই কীফ্রেম থেকে পরেরটি পর্যন্ত easeInOutCubic (fly-to); না থাকলে ধীর রৈখিক ড্রিফট ----------
export type KF = {t: number; lng: number; lat: number; z: number; b: number; p: number; e?: 'io'};
const k = (t: number, lng: number, lat: number, z: number, b = 0, p = 10, e?: 'io'): KF => ({t, lng, lat, z, b, p, e});
export const CAMERA: KF[] = [
  k(0, 84, 22, 4.6, 0, 0, 'io'),
  k(3.8, 90.3, 23.7, 7.6, -4, 8),
  k(14.8, 90.3, 23.65, 8.0, 2, 10, 'io'),
  // ঢাকা
  k(A(19), 90.3, 23.7, 7.8, 0, 10, 'io'),
  k(A(21), 90.25, 23.75, 9.2, -6, 14),
  k(A(34), 90.3, 23.8, 9.5, -4, 14, 'io'),
  k(A(43), 90.41, 23.82, 10.3, 2, 16, 'io'),
  // ময়মনসিংহ (দূরে সরে, তারপর ঢোকা)
  k(A(44, 0.9), 90.4, 24.3, 8.6, 3, 12, 'io'),
  k(A(46), 90.35, 24.92, 9.6, 6, 14),
  k(A(74), 90.4, 24.95, 10.0, 2, 16, 'io'),
  // সিলেট
  k(A(75, 0.8), 91.0, 24.9, 8.6, -3, 12, 'io'),
  k(A(77), 91.7, 24.85, 9.6, -8, 16),
  k(A(89), 91.72, 24.5, 10.0, -6, 16, 'io'),
  k(A(92, 0.4), 91.73, 24.4, 10.4, -4, 18),
  k(A(99), 91.8, 24.45, 10.4, -4, 18, 'io'),
  k(A(101, 0.4), 91.9, 24.8, 9.0, 0, 14, 'io'),
  k(A(103), 91.93, 25.0, 10.8, 4, 22),
  k(A(109), 91.93, 25.0, 11.0, 6, 22, 'io'),
  // চট্টগ্রাম
  k(A(110, 0.6), 91.5, 23.3, 8.2, 0, 14, 'io'),
  k(A(113), 92.1, 21.15, 9.5, -8, 20),
  k(A(121), 92.0, 21.3, 9.2, -6, 20, 'io'),
  k(A(123, 0.4), 91.8, 21.9, 8.6, 0, 24, 'io'),
  k(A(125, 0.4), 91.62, 21.85, 9.5, 6, 32),
  k(A(150), 91.58, 21.75, 9.3, 10, 34, 'io'),
  // বরিশাল
  k(A(151, 0.6), 91.0, 22.3, 8.0, 0, 12, 'io'),
  k(A(153), 90.3, 22.55, 9.2, -6, 14),
  k(A(158), 90.1, 22.6, 9.8, -4, 16, 'io'),
  k(A(159, 0.2), 90.05, 22.66, 11.0, -2, 18),
  k(A(166), 90.05, 22.62, 11.1, -2, 18, 'io'),
  k(A(167, 0.3), 90.1, 22.2, 9.2, 0, 16, 'io'),
  k(A(169, 0.4), 90.12, 21.9, 10.6, 4, 18),
  k(A(176), 90.12, 21.88, 10.9, 8, 16, 'io'),
  // খুলনা
  k(A(177, 0.4), 89.9, 22.2, 8.0, 0, 12, 'io'),
  k(A(179), 89.4, 22.3, 9.4, 6, 20),
  k(A(197), 89.45, 22.2, 9.7, 4, 22, 'io'),
  k(A(198, 0.1), 89.45, 22.15, 10.0, 2, 24),
  k(A(219), 89.5, 22.3, 9.8, 4, 22, 'io'),
  k(A(221), 89.77, 22.66, 11.0, -6, 22),
  k(A(234), 89.77, 22.66, 11.1, -6, 22, 'io'),
  // রাজশাহী
  k(A(235, 0.5), 89.3, 24.2, 8.2, 0, 14, 'io'),
  k(A(237), 88.98, 25.0, 10.0, -8, 16),
  k(A(250), 88.97, 25.05, 10.6, -6, 18, 'io'),
  k(A(254, -0.2), 89.4, 23.85, 8.4, 0, 12),
  k(A(257, 0.6), 89.4, 23.85, 8.5, 2, 12, 'io'),
  // রংপুর
  k(A(259, 0.0), 89.2, 24.8, 8.0, 0, 12, 'io'),
  k(A(262), 88.9, 25.8, 9.4, -6, 14, 'io'),
  k(A(264, 0.2), 88.65, 25.82, 11.0, -6, 20),
  k(A(285), 88.65, 25.84, 11.4, -4, 22),
  k(A(293), 88.65, 25.84, 11.5, 0, 22, 'io'),
  // সমাপ্তি
  k(A(296), 90.3, 23.65, 7.85, 0, 10),
  k(A(306), 90.2, 23.5, 7.7, 2, 10, 'io'),
  k(A(309, 0.2), 90.12, 21.95, 10.3, 0, 14),
  k(VOICE_END + TAIL, 90.12, 21.9, 10.5, 0, 12),
];

// ---------- বিভাগ ফোকাস: [বিভাগ, শুরু, শেষ] (বাকিরা ঝাপসা হয়) ----------
export const FOCUS: {div: DivId; a: number; b: number}[] = [
  {div: 'dhaka', a: A(20), b: A(44)},
  {div: 'mymensingh', a: A(44, 0.7), b: A(75)},
  {div: 'sylhet', a: A(75, 0.7), b: A(110)},
  {div: 'chattogram', a: A(110, 0.8), b: A(151)},
  {div: 'barishal', a: A(151, 0.6), b: A(177)},
  {div: 'khulna', a: A(177, 0.6), b: A(235)},
  {div: 'rajshahi', a: A(235, 0.6), b: A(258)},
  {div: 'rangpur', a: A(258, 0.6), b: A(293)},
];
export const DIV_COLOR: Record<DivId, string> = {
  dhaka: '#F28C28', mymensingh: '#F2789F', sylhet: '#6BBF59', chattogram: '#3FA7D6',
  barishal: '#2EC4B6', khulna: '#2F9E6A', rajshahi: '#9B7BE0', rangpur: '#E5B73B',
};
export const COUNTRY_GLOW = [{a: 0.3, b: A(21)}, {a: A(293), b: VOICE_END + 0.8}];
export const ALL_LIT = {a: A(293, 0.3), b: VOICE_END + 0.8};

// বিভাগের নামের পিন + লেবেল (ম্যাপ-লকড)
export const DIV_LABELS: {div: DivId; text: string; ll: LL; a: number; b: number}[] = [
  {div: 'dhaka', text: 'ঢাকা', ll: POI.dhaka, a: A(22), b: A(44)},
  {div: 'mymensingh', text: 'ময়মনসিংহ', ll: POI.mymensingh, a: A(45), b: A(75)},
  {div: 'sylhet', text: 'সিলেট', ll: POI.sylhet, a: A(76), b: A(110)},
  {div: 'chattogram', text: 'চট্টগ্রাম', ll: POI.ctgPort, a: A(111), b: A(151)},
  {div: 'barishal', text: 'বরিশাল', ll: POI.barishal, a: A(152), b: A(177)},
  {div: 'khulna', text: 'খুলনা', ll: POI.khulna, a: A(179), b: A(235)},
  {div: 'rajshahi', text: 'রাজশাহী', ll: POI.rajshahi, a: A(236), b: A(258)},
  {div: 'rangpur', text: 'রংপুর', ll: POI.rangpur, a: A(261), b: A(293)},
];
// স্থান-পিন (শুধু পিন + রাডার, লেখা নয়)
export const PINS: {ll: LL; a: number; b: number}[] = [
  {ll: POI.muktagachha, a: A(62), b: A(74)},
  {ll: POI.srimangal, a: A(92), b: A(101)},
  {ll: POI.ratargul, a: A(101), b: A(110)},
  {ll: POI.coxs, a: A(113), b: A(122)},
  {ll: POI.ctgPort, a: A(125, 0.2), b: A(150)},
  {ll: POI.bhimruli, a: A(157), b: A(167)},
  {ll: POI.kuakata, a: A(169), b: A(178)},
  {ll: POI.bagerhat, a: A(221), b: A(260)},
  {ll: POI.paharpur, a: A(238), b: A(260)},
  {ll: POI.kantajew, a: A(263), b: A(293)},
];

// ---------- পপআপ ----------
export type Num = {from: number; to: number; t0: number; t1: number; group?: boolean};
export type Line = {prefix?: string; text?: string; num?: Num; suffix?: string; size?: number; color?: string};
export type Icon = 'sun' | 'boat' | 'tiger' | 'rickshaw' | 'book' | 'sweet' | 'cup' | 'ship' | 'donut' | 'vihara' | 'temple' | 'qmark';
export type Popup = {at: number; dur: number; lines: Line[]; icon?: Icon; iconT0?: number; tag?: {line: Line; at: number}; hook?: boolean};
const L = (text: string, size = 104): Line => ({text, size});
export const POPUPS: Popup[] = [
  {at: 0.0, dur: 3.1, lines: [L('বাংলাদেশ', 170)], hook: true},
  {at: A(16), dur: 2.6, lines: [{num: {from: 0, to: 8, t0: A(16), t1: A(16) + 0.8}, suffix: 'টি বিভাগ', size: 140}], hook: true},
  // ঢাকা
  {at: A(21), dur: 1.9, lines: [L('ঢাকা', 140)]},
  {at: A(25), dur: 3.0, lines: [{num: {from: 0, to: 1, t0: A(25), t1: A(25) + 0.9}, suffix: ' কোটির বেশি', size: 104}], tag: {line: L('আদমশুমারি ২০২২', 44), at: A(27)}},
  {at: A(35), dur: 2.6, lines: [L('রিকশার রাজধানী', 100)], icon: 'rickshaw'},
  {at: A(41), dur: 2.5, lines: [L('সঠিক হিসাব নেই?', 100)], icon: 'qmark'},
  // ময়মনসিংহ
  {at: A(45), dur: 1.9, lines: [L('ময়মনসিংহ', 128)]},
  {at: A(49), dur: 2.9, lines: [{prefix: 'বিভাগ: ', num: {from: 1975, to: 2015, t0: A(49), t1: A(49) + 1.1}, size: 112}]},
  {at: A(57), dur: 2.9, lines: [L('মৈমনসিংহ গীতিকা', 96)], icon: 'book', iconT0: A(57), tag: {line: {num: {from: 1890, to: 1923, t0: A(60), t1: A(60) + 0.9}, size: 56}, at: A(60)}},
  {at: A(62), dur: 2.9, lines: [L('মুক্তাগাছার মণ্ডা', 96)], icon: 'sweet', tag: {line: {num: {from: 1790, to: 1824, t0: A(65, 0.3), t1: A(65, 1.2)}, size: 56}, at: A(65, 0.3)}},
  // সিলেট
  {at: A(76), dur: 1.3, lines: [L('সিলেট', 140)]},
  {at: A(77, 0.45), dur: 2.4, lines: [L('চা বাগান', 120)]},
  {at: A(90), dur: 1.6, lines: [L('সাত রঙের চা', 100)], icon: 'cup', iconT0: A(90)},
  {at: A(92), dur: 2.2, lines: [L('নীলকণ্ঠ টি কেবিন', 92)]},
  {at: A(101), dur: 1.2, lines: [L('রাতারগুল', 128)]},
  {at: A(103), dur: 3.0, lines: [L('একমাত্র মিঠাপানির জলাবন', 84)]},
  // চট্টগ্রাম
  {at: A(113), dur: 2.0, lines: [L('কক্সবাজার', 128)]},
  {at: A(120), dur: 3.0, lines: [{num: {from: 0, to: 120, t0: A(120), t1: A(120) + 1.2}, suffix: ' কিমি', size: 130}], tag: {line: L('দাবি করা হয়', 44), at: A(120, 0.3)}},
  {at: A(125, -0.4), dur: 1.4, lines: [L('চট্টগ্রাম বন্দর', 100)]},
  {at: A(126), dur: 2.6, lines: [{num: {from: 0, to: 92, t0: A(126), t1: A(126) + 1.1}, suffix: '%', size: 140}], icon: 'donut', iconT0: A(126), tag: {line: L('সমুদ্রপথের বাণিজ্য, ২০২৫', 40), at: A(128)}},
  {at: A(135), dur: 2.1, lines: [{num: {from: 0, to: 4273, t0: A(135), t1: A(135) + 1.3, group: true}, suffix: ' জাহাজ', size: 108}], icon: 'ship'},
  {at: A(138), dur: 3.0, lines: [{prefix: 'প্রতিদিন ', num: {from: 0, to: 11, t0: A(138), t1: A(138) + 0.9}, suffix: 'টির বেশি', size: 92}]},
  // বরিশাল
  {at: A(152), dur: 1.8, lines: [L('বরিশাল', 140)]},
  {at: A(157), dur: 1.8, lines: [L('ভীমরুলী', 128)]},
  {at: A(159), dur: 3.0, lines: [L('ভাসমান পেয়ারার বাজার', 84)], icon: 'boat'},
  {at: A(169), dur: 1.5, lines: [L('কুয়াকাটা', 128)]},
  {at: A(171), dur: 3.0, lines: [L('সূর্যোদয় + সূর্যাস্ত', 92)], icon: 'sun'},
  // খুলনা
  {at: A(179), dur: 1.2, lines: [L('খুলনা', 140)]},
  {at: A(181), dur: 1.1, lines: [L('সুন্দরবন', 128)]},
  {at: A(182), dur: 2.7, lines: [L('পৃথিবীর বৃহত্তম ম্যানগ্রোভ', 80)]},
  {at: A(186), dur: 3.0, lines: [L('ইউনেস্কো', 72), {num: {from: 1900, to: 1997, t0: A(188, 0.3), t1: A(190, 0.3)}, size: 120}]},
  {at: A(201), dur: 3.0, lines: [L('একমাত্র বাঘের ম্যানগ্রোভ', 80)], icon: 'tiger'},
  {at: A(213), dur: 3.0, lines: [{prefix: 'বাঘ: ', num: {from: 0, to: 100, t0: A(213), t1: A(213) + 1.1}, suffix: '+', size: 130}]},
  {at: A(221), dur: 1.5, lines: [L('বাগেরহাট', 128)]},
  {at: A(223), dur: 3.0, lines: [L('ষাট গম্বুজ?', 120)]},
  {at: A(230), dur: 2.6, lines: [{prefix: 'আসলে ', num: {from: 60, to: 81, t0: A(230), t1: A(231, 0.5)}, suffix: 'টি', size: 120}]},
  // রাজশাহী
  {at: A(236), dur: 1.6, lines: [L('রাজশাহী', 140)]},
  {at: A(239), dur: 3.0, lines: [L('পাহাড়পুর বৌদ্ধ বিহার', 84)], icon: 'vihara'},
  {at: A(242), dur: 2.6, lines: [{num: {from: 0, to: 1200, t0: A(242), t1: A(242) + 1.2}, size: 130}, L('বছরের বেশি পুরোনো', 64)]},
  {at: A(249), dur: 3.0, lines: [L('ইউনেস্কো', 72), {num: {from: 1900, to: 1985, t0: A(251, 0.2), t1: A(253, 0.2)}, size: 120}]},
  {at: A(256), dur: 2.8, lines: [{prefix: 'বাগেরহাটও ', num: {from: 1940, to: 1985, t0: A(256), t1: A(256) + 0.9}, size: 100}]},
  // রংপুর
  {at: A(261), dur: 1.6, lines: [L('রংপুর', 140)]},
  {at: A(264), dur: 2.0, lines: [L('কান্তজীউ মন্দির', 100)], icon: 'temple'},
  {at: A(266, 0.0), dur: 2.0, lines: [{num: {from: 1700, to: 1752, t0: A(266), t1: A(266) + 1.1}, size: 140}]},
  {at: A(270), dur: 2.6, lines: [L('পোড়ামাটির কারুকাজ', 92)]},
  {at: A(280), dur: 3.0, lines: [{num: {from: 1752, to: 1897, t0: A(280), t1: A(282)}, size: 130}, L('ভূমিকম্প', 90)]},
  {at: A(289, -0.2), dur: 3.0, lines: [L('পাথরের অভাব, তাই মাটি', 84)]},
  // সমাপ্তি
  {at: A(293), dur: 2.6, lines: [{num: {from: 0, to: 8, t0: A(293), t1: A(293) + 0.7}, suffix: ' বিভাগ', size: 140}], hook: true},
  {at: A(305), dur: 3.0, lines: [{num: {from: 0, to: 1, t0: A(305), t1: A(305) + 0.6}, suffix: ' দেশ', size: 150}], hook: true},
];
// আলাদা ট্যাগ-পিল
export const TAGS: {line: Line; at: number; dur: number}[] = [
  {line: L('নতুন', 56), at: A(47), dur: 3.0},
  {line: L('লোককথা', 56), at: A(69), dur: 3.0},
];

// ---------- অন্যান্য দৃশ্য-সময় ----------
export const T = {
  hookSun: {a: A(5), b: A(16) - 0.2},
  hookBoat: {a: A(8), b: A(16) - 0.2},
  hookTiger: {a: A(11), b: A(16) - 0.2},
  rickshaw: {a: A(34), b: A(34) + 3.4},
  qmarks: {a: A(41), b: A(41) + 2.0},
  teaDots: {a: A(77), b: A(110)},
  ratargul: {a: A(101), b: A(110)},
  coxLine: {a: A(116), b: A(116) + 3.6},
  ships: {a: A(125, 0.2), b: A(151)},
  barishalRivers: {a: A(153), b: A(177)},
  boats: {a: A(159), b: A(167)},
  kuakataSun: {a: A(171), b: A(176)},
  mangrove: {a: A(181), b: A(235)},
  tiger: {a: A(198), b: A(235)},
  domes60: {a: A(223), b: A(224, 0.9)},
  domes21: {a: A(230), b: A(231, 0.6)},
  domesGrid: {a: A(223), b: A(235)},
  paharpur: {a: A(239), b: A(257, 1.0), draw: 2.2},
  link: {a: A(254), b: A(257, 0.4), show: A(260)},
  temple: {a: A(264), b: A(293)},
  tiles: {a: A(270), b: A(293)},
  timeline: {a: A(280), b: A(287), yearA: 1752, yearB: 1897},
  shake: {a: A(282), b: A(282, 0.45)},
  crack: {a: A(282), b: A(284, 0.8)},
  endIcons: [
    {div: 'dhaka' as DivId, icon: 'rickshaw' as Icon, at: A(293, 0.3)},
    {div: 'mymensingh' as DivId, icon: 'book' as Icon, at: A(293, 0.6)},
    {div: 'rajshahi' as DivId, icon: 'vihara' as Icon, at: A(293, 0.9)},
    {div: 'rangpur' as DivId, icon: 'temple' as Icon, at: A(293, 1.2)},
    {div: 'khulna' as DivId, icon: 'tiger' as Icon, at: A(295)},
    {div: 'chattogram' as DivId, icon: 'ship' as Icon, at: A(297)},
    {div: 'sylhet' as DivId, icon: 'cup' as Icon, at: A(298)},
    {div: 'barishal' as DivId, icon: 'boat' as Icon, at: A(300)},
  ],
  endSun: {a: A(309), b: A(310, 0.9)},
  fade: {a: VOICE_END + 0.6, b: VOICE_END + 1.6},
};

// ---------- ডিজাইন সংখ্যা ----------
export const STYLE = {
  pinSize: 70, labelFont: 46, iconPx: 150, iconMapPx: 130, popupRadius: 52, popupPad: [34, 52] as [number, number],
  glow: 18, borderPx: 3, activeBorderPx: 7, blurPx: 3, dimOpacity: 0.55,
  tagFont: 44, ringPeriod: 1.2,
};
// ঐচ্ছিক সাউন্ড: ফাইল দিলে এখানে পাথ বসাও (public/ ফোল্ডারের ভেতরে)। না দিলে ভিডিও নীরব ইফেক্টে রেন্ডার হয়।
export const AUDIO = {voice: 'audio/voice.mp3', music: null as string | null, voiceVolume: 1, musicVolume: 0.12, sfx: {} as Record<string, string>};
