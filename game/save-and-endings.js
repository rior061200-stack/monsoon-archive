// Progress, stamps and the 3 endings: how many of the 36 ledgers Sari
// carries out decides whether the city remembers its own name.
const KEY = 'monsoon-archive-v1';
export function endingForLedgers(ledgers) {
  if (ledgers >= 30) return { id: 1, title: 'ENDING 1/3 — Kota Ingat Namanya',
    en: 'The city remembers its name',
    text: ledgers + ' ledgers dry on the boat bench. At dawn the clerks read the harbour back into itself, street by street, name by name — and Sari signs the last page.' };
  if (ledgers >= 18) return { id: 2, title: 'ENDING 2/3 — Arsip Separuh',
    en: 'Half an archive',
    text: 'Half the ledgers made it. The city keeps its harbour and loses its grandmothers. Every monsoon, someone rows out to look for the rest.' };
  return { id: 3, title: 'ENDING 3/3 — Hanya Sari yang Ingat',
    en: 'Only Sari remembers',
    text: 'The boat is light and the water is patient. Sari memorises the drowned streets on the row home, so one person still knows where everything was.' };
}
export function stampsForHall(hall, elapsedSec, ledgersFound) {
  let stamps = 1;
  if (elapsedSec <= hall.par) stamps++;
  if (ledgersFound >= 3) stamps++;
  return Math.min(3, stamps);
}
export function freshProgress() {
  return { hall: 1, ledgers: 0, totalSteps: 0, totalTime: 0, leversPulled: 0,
    results: {}, ledgerLines: [], finished: false };
}
export function loadProgress() {
  try { const raw = localStorage.getItem(KEY); if (raw) return { ...freshProgress(), ...JSON.parse(raw) }; }
  catch (e) { /* private mode: play unsaved */ }
  return freshProgress();
}
export function saveProgress(progress) {
  try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch (e) { /* unsaved */ }
}
export function clearProgress() { try { localStorage.removeItem(KEY); } catch (e) {} }
