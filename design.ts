import {loadFont} from '@remotion/google-fonts/HindSiliguri';
const {fontFamily} = loadFont('normal', {weights: ['700'], subsets: ['bengali', 'latin']});
export const FONT = `${fontFamily}, 'Noto Sans Bengali', sans-serif`;
// রঙ (মাস্টার প্রম্পট)
export const C = {
  land: '#F4EBD8', sea: '#0E4D5C', river: '#2FB8FF', hi: '#F28C28', text: '#FFF8EC',
  card: 'rgba(6,30,38,0.94)', neighbor: '#CFC4A6', border: '#A99A74', shadow: 'rgba(0,0,0,0.35)',
  green: '#3FA35B', gold: '#FFD43B',
};
