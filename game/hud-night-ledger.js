// The right-hand "BUKU JAGA MALAM" (night ledger) panel: tide clock, water
// bar, steps, ledgers, tools with stock, and one handwritten line that
// remembers what Sari just did. Every number here is a real game counter.
import { mmss, nightClockText, TOTAL_GATES, TOTAL_LEVERS, TOTAL_LEDGERS } from './twelve-halls.js';
import { tideStageName } from './tide-and-gates.js';
export function grabHud() {
  const id = (n) => document.getElementById(n);
  return { clock: id('tide-clock'), hallLine: id('hall-line'), waterBar: id('water-bar'),
    waterPct: id('water-pct'), stage: id('tide-stage'), steps: id('steps'), hallTime: id('hall-time'),
    ledgers: id('ledgers'), gates: id('gates-line'), tools: id('tools-line'),
    note: id('ledger-note'), objective: id('objective'), totals: id('totals-line') };
}
export function drawTideClock(hud, s) {
  hud.clock.textContent = nightClockText(s.progress.totalTime + s.hallElapsed);
}
export function updateNightLedger(hud, s) {
  drawTideClock(hud, s);
  hud.hallLine.textContent = `Balai ${s.hall.n} dari 12 — ${s.hall.name}`;
  const pct = Math.round(s.tide * 100);
  hud.waterBar.style.width = pct + '%';
  hud.waterPct.textContent = pct + '%';
  hud.stage.textContent = tideStageName(s.tide);
  hud.steps.textContent = String(s.steps);
  hud.hallTime.textContent = mmss(Math.max(0, s.hall.par * 1.9 - s.hallElapsed));
  const found = s.maze.ledgers.filter(l => l.taken).length;
  hud.ledgers.textContent = '📖'.repeat(found) + '▢'.repeat(3 - found) + ` ${found}/3 · total ${s.progress.ledgers}/${TOTAL_LEDGERS}`;
  const open = [...s.gateOpen.values()].filter(Boolean).length;
  hud.gates.textContent = `🚪 gates open ${open}/${s.maze.gates.length} · 🔧 levers ${s.maze.levers.filter(l => l.pulled).length}/${s.maze.levers.length} pulled`;
  hud.tools.textContent =
    `🪔 oil ${Math.round(s.oil)}% · 🔥 flare Q ×${s.flares} · ✕ chalk click map` +
    (s.hall.n >= 5 ? ' · 🥾 wading boots on' : ' · 🥾 boots from hall 5');
  hud.note.textContent = '“' + s.note + '”';
  hud.objective.textContent = s.objective;
  hud.totals.textContent = `12 halls · ${TOTAL_GATES} gates · ${TOTAL_LEVERS} levers · ${TOTAL_LEDGERS} ledgers · 3 endings`;
}
export function nightLedgerLine(event, detail) {
  const lines = {
    start: `Hall ${detail} — rain on the roof, water at the door. Three ledgers, then the boat.`,
    ledger: `Ledger ${detail}/3 lifted dry. The dead end paid for itself.`,
    gateClosed: `Gate ${detail} shut in my face. The long way round, then — chalk knows.`,
    drowned: 'The hall took the light. Again, from the door, faster this time.',
    hallDone: `Hall ${detail} stamped. ${detail} of 12 — the tide keeps the rest honest.`,
    flare: 'Flare burned. Half the hall inked itself onto the map at once.',
    lowOil: 'Lantern oil low. Sprint less, wade smarter.',
  };
  return lines[event] || detail;
}
