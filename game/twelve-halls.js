// THE MONSOON ARCHIVE — the twelve flooded halls Sari must cross in one night.
// Totals are real and checked from this table: 12 halls, 48 tide gates,
// 24 sluice levers, 36 ledgers (3 per hall), 3 endings. Lower halls flood
// faster, so the tide clock tightens for a reason the player can read.
export const TWELVE_HALLS = [
  { n: 1,  name: 'Balai Garam',          en: 'Salt Hall',        cols: 15, rows: 11, seed: 1207, par: 75,  gates: 2, levers: 1, tideRate: 0.55, depth: 0.30 },
  { n: 2,  name: 'Balai Peta',           en: 'Chart Hall',       cols: 17, rows: 11, seed: 2213, par: 85,  gates: 3, levers: 1, tideRate: 0.60, depth: 0.34 },
  { n: 3,  name: 'Balai Surat Kapal',    en: 'Ships Letters',    cols: 17, rows: 13, seed: 3311, par: 95,  gates: 3, levers: 1, tideRate: 0.66, depth: 0.38 },
  { n: 4,  name: 'Balai Rempah',         en: 'Spice Hall',       cols: 19, rows: 13, seed: 4421, par: 105, gates: 3, levers: 2, tideRate: 0.72, depth: 0.42 },
  { n: 5,  name: 'Balai Jangkar',        en: 'Anchor Hall',      cols: 21, rows: 13, seed: 5527, par: 115, gates: 4, levers: 2, tideRate: 0.78, depth: 0.46 },
  { n: 6,  name: 'Balai Layar',          en: 'Sail Hall',        cols: 21, rows: 15, seed: 6637, par: 125, gates: 4, levers: 2, tideRate: 0.84, depth: 0.50 },
  { n: 7,  name: 'Balai Pasang',         en: 'Tide Hall',        cols: 23, rows: 15, seed: 7741, par: 135, gates: 4, levers: 2, tideRate: 0.92, depth: 0.55 },
  { n: 8,  name: 'Balai Karang',         en: 'Reef Hall',        cols: 23, rows: 17, seed: 8849, par: 145, gates: 4, levers: 2, tideRate: 0.98, depth: 0.58 },
  { n: 9,  name: 'Balai Hujan',          en: 'Rain Hall',        cols: 25, rows: 17, seed: 9951, par: 155, gates: 5, levers: 2, tideRate: 1.05, depth: 0.62 },
  { n: 10, name: 'Balai Arus',           en: 'Current Hall',     cols: 27, rows: 19, seed: 10657, par: 170, gates: 5, levers: 3, tideRate: 1.12, depth: 0.66 },
  { n: 11, name: 'Balai Badai',          en: 'Storm Hall',       cols: 29, rows: 19, seed: 11771, par: 185, gates: 5, levers: 3, tideRate: 1.20, depth: 0.70 },
  { n: 12, name: 'Balai Pasang Tertinggi', en: 'Highest Tide',   cols: 31, rows: 21, seed: 12889, par: 210, gates: 6, levers: 3, tideRate: 1.30, depth: 0.76 },
];
export const LEDGERS_PER_HALL = 3;
export const TOTAL_GATES = TWELVE_HALLS.reduce((s, h) => s + h.gates, 0);   // 48
export const TOTAL_LEVERS = TWELVE_HALLS.reduce((s, h) => s + h.levers, 0); // 24
export const TOTAL_LEDGERS = TWELVE_HALLS.length * LEDGERS_PER_HALL;       // 36
export const NIGHT_START_MIN = 22 * 60 + 4;   // 22:04, first hall
export const HIGHEST_TIDE_MIN = 28 * 60 + 40; // 04:40 next morning
export function hallByNumber(n) { return TWELVE_HALLS[Math.min(12, Math.max(1, n)) - 1]; }
export function nightClockText(totalElapsedSec) {
  const mins = NIGHT_START_MIN + totalElapsedSec / 6; // 1 real sec = 10 night sec
  const hh = Math.floor(mins / 60) % 24, mm = Math.floor(mins % 60);
  return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
}
export function mmss(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
}
