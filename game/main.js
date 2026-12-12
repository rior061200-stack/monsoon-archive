// THE MONSOON ARCHIVE — Sari has one monsoon night to rescue 36 ledgers
// from 12 flooded halls before the highest tide at 04:40. The tide rises
// every second, gates open and close with it, and every lever drains one
// corridor while drowning another: the way out is never the way in.
import { TWELVE_HALLS, hallByNumber, mmss } from './twelve-halls.js';
import { generateBraidedMaze, solutionPath, WALL } from './maze-generator.js';
import { tideHeightAt, gateOpenAtTide, floodedZonesFromLevers, pullSluiceLever,
  waterDepthAt, wadingSpeedFactor } from './tide-and-gates.js';
import { drawScene, VIEW_W, VIEW_H } from './painted-renderer.js';
import { drawHarbourAtlas, drawDawnFinish } from './atlas-and-finish.js';
import { revealAround, drawLedgerMap, mapCellFromPoint } from './filling-map.js';
import { grabHud, updateNightLedger, nightLedgerLine } from './hud-night-ledger.js';
import { RainAudio } from './rain-audio.js';
import { Input, canvasPoint } from './input.js';
import { loadProgress, saveProgress, clearProgress, freshProgress, stampsForHall } from './save-and-endings.js';

const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
const mapCanvas = document.getElementById('map'), mapCtx = mapCanvas.getContext('2d');
const hud = grabHud(), audio = new RainAudio();
const shot = new URLSearchParams(location.search).get('shot');
const s = {
  mode: 'play', hall: null, maze: null, player: { x: 1.5, y: 1.5 }, facing: 1, moving: false,
  time: 0, hallElapsed: 0, steps: 0, stepAcc: 0, tide: 0.12, oil: 100, flares: 2, flare: 0,
  revealed: new Set(), trail: [], chalkMarks: [], gateOpen: new Map(), leverZones: { flooded: new Set(), drained: new Set() },
  note: '', objective: 'Rescue 3 ledgers 📖, then reach the yellow boat ⛵ PERAHU / EXIT',
  banner: null, bannerUntil: 0, progress: loadProgress(), mapGeom: null, lastGateState: new Map(),
};
function startHall(n, keepNote) {
  s.hall = hallByNumber(n);
  s.maze = generateBraidedMaze(s.hall);
  s.player = { x: s.maze.start.x + 0.5, y: s.maze.start.y + 0.5 };
  s.hallElapsed = 0; s.steps = 0; s.stepAcc = 0; s.tide = tideHeightAt(s.hall, 0);
  s.oil = 100; s.flares = 2; s.flare = 0; s.revealed = new Set(); s.trail = []; s.chalkMarks = [];
  s.mode = 'play'; s.banner = null;
  if (!keepNote) s.note = nightLedgerLine('start', s.hall.n);
  refreshGates(true);
  revealAround(s.revealed, s.maze, s.maze.start.x, s.maze.start.y, 3);
}
function refreshGates(silent) {
  s.leverZones = floodedZonesFromLevers(s.maze.levers);
  for (const gate of s.maze.gates) {
    const open = gateOpenAtTide(gate, s.hallElapsed, s.tide);
    const playerInside = Math.floor(s.player.x) === gate.x && Math.floor(s.player.y) === gate.y;
    s.gateOpen.set(gate.id, open || playerInside);
    if (!silent && s.lastGateState.get(gate.id) === true && !open) audio.gateCreak();
    s.lastGateState.set(gate.id, open);
  }
}
function solidAt(cx, cy) {
  if (cx < 0 || cy < 0 || cx >= s.maze.cols || cy >= s.maze.rows) return true;
  if (s.maze.grid[cy][cx] === WALL) return true;
  const gate = s.maze.gates.find(g => g.x === cx && g.y === cy);
  return !!(gate && !s.gateOpen.get(gate.id));
}
function tryMove(dx, dy, dt) {
  const depth = waterDepthAt(s.maze, s.hall, Math.floor(s.player.x), Math.floor(s.player.y), s.tide, s.leverZones);
  let speed = 4.6 * wadingSpeedFactor(depth, s.hall.n >= 5);
  if (input.sprinting && s.oil > 0) { speed *= 1.45; s.oil = Math.max(0, s.oil - dt * 7); }
  const r = 0.30;
  const nx = s.player.x + dx * speed * dt, ny = s.player.y + dy * speed * dt;
  if (!solidAt(Math.floor(nx + Math.sign(dx) * r), Math.floor(s.player.y - r + 0.08)) &&
      !solidAt(Math.floor(nx + Math.sign(dx) * r), Math.floor(s.player.y + r - 0.08))) s.player.x = nx;
  if (!solidAt(Math.floor(s.player.x - r + 0.08), Math.floor(ny + Math.sign(dy) * r)) &&
      !solidAt(Math.floor(s.player.x + r - 0.08), Math.floor(ny + Math.sign(dy) * r))) s.player.y = ny;
  const moved = Math.hypot(dx, dy) * speed * dt;
  s.stepAcc += moved;
  if (s.stepAcc >= 0.5) { s.stepAcc = 0; s.steps++; audio.ripple(depth > 0.3); }
  if (dx) s.facing = Math.sign(dx);
}
function nearestInteractable() {
  const px = Math.floor(s.player.x), py = Math.floor(s.player.y);
  const near = (p) => Math.abs(p.x - px) + Math.abs(p.y - py) <= 1;
  return { lever: s.maze.levers.find(near), ledger: s.maze.ledgers.find(l => !l.taken && near(l)) };
}
function interact() {
  if (s.mode !== 'play') return confirm();
  const { lever, ledger } = nearestInteractable();
  if (ledger) collectLedger(ledger);
  else if (lever) {
    s.note = pullSluiceLever(lever);
    if (lever.pulled) s.progress.leversPulled++;
    audio.leverClank(); refreshGates(true);
    s.progress.ledgerLines.push(s.note); saveProgress(s.progress);
  } else {
    const gate = s.maze.gates.find(g => Math.abs(g.x - Math.floor(s.player.x)) + Math.abs(g.y - Math.floor(s.player.y)) <= 1);
    if (gate) s.note = s.gateOpen.get(gate.id)
      ? `Gate G${gate.id} stands open — the tide will take it back soon.`
      : nightLedgerLine('gateClosed', 'G' + gate.id);
  }
}
function collectLedger(ledger) {
  ledger.taken = true; s.progress.ledgers++;
  const found = s.maze.ledgers.filter(l => l.taken).length;
  s.note = nightLedgerLine('ledger', found);
  audio.ledgerStamp(); saveProgress(s.progress);
  if (found === 3) s.objective = 'All 3 ledgers dry 📖📖📖 — run for the yellow boat ⛵ PERAHU / EXIT';
}
function useFlare() {
  if (s.mode !== 'play' || s.flares <= 0) return;
  s.flares--; s.flare = 6; s.oil = Math.max(0, s.oil - 12);
  revealAround(s.revealed, s.maze, Math.floor(s.player.x), Math.floor(s.player.y), 8);
  s.note = nightLedgerLine('flare'); audio.flareWhoosh();
}
function completeHall() {
  const found = s.maze.ledgers.filter(l => l.taken).length;
  const stamps = stampsForHall(s.hall, s.hallElapsed, found);
  s.progress.results[s.hall.n] = { time: Math.round(s.hallElapsed), ledgers: found, stamps, steps: s.steps };
  s.progress.totalSteps += s.steps; s.progress.totalTime += Math.round(s.hallElapsed);
  s.note = nightLedgerLine('hallDone', s.hall.n);
  s.progress.ledgerLines.push(s.note);
  audio.boatBell();
  if (s.hall.n >= 12) { s.progress.finished = true; s.mode = 'finish'; }
  else {
    s.progress.hall = s.hall.n + 1; s.mode = 'atlas';
    s.banner = null;
  }
  saveProgress(s.progress);
}
function drownHall() {
  audio.drownAlarm();
  s.progress.ledgers -= s.maze.ledgers.filter(l => l.taken).length;
  s.note = nightLedgerLine('drowned');
  startHall(s.hall.n, true);
  s.banner = { title: '🌊 BALAI TENGGELAM — the hall drowned',
    lines: ['Highest tide took the light. Ledgers in hand are lost.', 'Again from the door — wrong turns cost seconds.'] };
  s.bannerUntil = s.time + 3.2;
}
function confirm() {
  if (s.mode === 'atlas') startHall(s.progress.hall);
  else if (s.mode === 'finish') { clearProgress(); s.progress = freshProgress(); startHall(1); }
}
const input = new Input(canvas, mapCanvas, {
  onInteract: interact, onFlare: useFlare,
  onMute: () => { s.note = audio.toggleMute() ? 'Rain muted. The water still rises.' : 'Rain back. So is the tide.'; },
  onRestart: () => { if (s.mode === 'play') { s.progress.ledgers -= s.maze.ledgers.filter(l => l.taken).length; startHall(s.hall.n); } },
  onAtlas: () => { s.mode = s.mode === 'atlas' ? 'play' : 'atlas'; },
  onConfirm: confirm,
  onNumber: (n) => { if (s.mode === 'atlas' && n <= 12) { s.progress.hall = n; startHall(n); } },
  onCanvasClick: (e) => {
    const p = canvasPoint(e, canvas, VIEW_W, VIEW_H);
    if (s.mode !== 'play') return confirm();
    interact();
    void p;
  },
  onMapClick: (e) => {
    const p = canvasPoint(e, mapCanvas, 324, 188);
    if (!s.mapGeom) return;
    const cell = mapCellFromPoint(p, s.mapGeom, s.maze);
    if (cell && s.maze.grid[cell.y][cell.x] !== WALL) {
      const i = s.chalkMarks.findIndex(m => m.x === cell.x && m.y === cell.y);
      if (i >= 0) s.chalkMarks.splice(i, 1); else s.chalkMarks.push(cell);
      s.note = 'Chalk ✕ on the map. Future Sari says thanks.';
    }
  },
  onAnyInput: () => audio.ensureStarted(),
});
function update(dt) {
  s.time += dt;
  if (s.banner && s.time > s.bannerUntil) s.banner = null;
  if (s.mode !== 'play' || shot) return; // staged screenshot states hold their numbers
  s.hallElapsed += dt;
  s.tide = tideHeightAt(s.hall, s.hallElapsed);
  refreshGates(false);
  audio.setRainLevel(s.tide);
  if (s.flare > 0) s.flare -= dt;
  const v = input.moveVector();
  s.moving = v.moving;
  if (v.moving) tryMove(v.x, v.y, dt);
  const cx = Math.floor(s.player.x), cy = Math.floor(s.player.y);
  revealAround(s.revealed, s.maze, cx, cy, s.flare > 0 ? 6 : 3);
  const last = s.trail[s.trail.length - 1];
  if (!last || Math.hypot(last.x - s.player.x, last.y - s.player.y) > 0.45) {
    s.trail.push({ x: s.player.x, y: s.player.y });
    if (s.trail.length > 420) s.trail.shift();
  }
  const { ledger } = nearestInteractable();
  if (ledger && cx === ledger.x && cy === ledger.y) collectLedger(ledger);
  if (s.oil > 0 && s.oil < 18 && Math.random() < dt * 0.2) s.note = nightLedgerLine('lowOil');
  if (cx === s.maze.exit.x && cy === s.maze.exit.y) completeHall();
  else if (s.hallElapsed >= s.hall.par * 1.9) drownHall();
}
function render() {
  if (s.mode === 'atlas') drawHarbourAtlas(ctx, s.progress, s.progress.hall, s.time);
  else if (s.mode === 'finish') drawDawnFinish(ctx, s.progress, s.time);
  else drawScene(ctx, s);
  s.mapGeom = drawLedgerMap(mapCtx, s, 324, 188);
  updateNightLedger(hud, s);
}
let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
  update(dt); render();
  requestAnimationFrame(frame);
}
// Deterministic staged states for screenshots: real renders of this code in
// states a player reaches (mid-run hall 7, atlas after 6 halls, a lever pull
// in hall 10, dawn finish). ?shot=cover|atlas|lever|finish
function stageShot(name) {
  s.progress = freshProgress();
  if (name === 'atlas') {
    startHall(7);
    const times = [68, 81, 90, 112, 108, 131], books = [3, 2, 3, 3, 2, 3];
    for (let i = 1; i <= 6; i++) s.progress.results[i] = { time: times[i - 1], ledgers: books[i - 1], stamps: books[i - 1] === 3 ? 3 : 2, steps: 140 + i * 22 };
    s.progress.ledgers = 17; s.progress.hall = 7; s.progress.totalSteps = 1214;
    // atlas opened mid-hall-7 (Tab): panel keeps the live run's numbers
    const path = solutionPath(s.maze), upto = Math.floor(path.length * 0.4);
    for (let i = 0; i <= upto; i++) { revealAround(s.revealed, s.maze, path[i].x, path[i].y, 4); s.trail.push({ x: path[i].x + 0.5, y: path[i].y + 0.5 }); }
    s.player = { x: path[upto].x + 0.5, y: path[upto].y + 0.5 };
    s.maze.ledgers[0].taken = true; s.steps = 168; s.hallElapsed = 74; s.tide = 0.48; s.oil = 78;
    s.progress.totalTime = 1248 - s.hallElapsed; // clock 01:32, before the cover's 02:17
    refreshGates(true);
    s.mode = 'atlas'; s.note = 'Six halls stamped. Hall 7, Balai Pasang, is already wet.';
    return;
  }
  if (name === 'finish') {
    startHall(12);
    const path = solutionPath(s.maze);
    for (const p of path) revealAround(s.revealed, s.maze, p.x, p.y, 4);
    s.player = { x: s.maze.exit.x + 0.5, y: s.maze.exit.y + 0.5 };
    s.maze.ledgers.forEach(l => { l.taken = true; });
    s.maze.levers[0].pulled = true; s.maze.levers[1].pulled = true;
    s.steps = 312; s.hallElapsed = 196; s.tide = 0.96; s.oil = 31; s.flares = 0;
    s.objective = 'Dawn ⛵ — 31/36 ledgers dry, highest tide behind us';
    s.progress.ledgers = 31; s.progress.totalSteps = 2874; s.progress.totalTime = 2376 - s.hallElapsed;
    s.progress.leversPulled = 19; s.progress.finished = true;
    s.progress.ledgerLines = ['Lever 2 pulled — corridor B drains, corridor E drowns.',
      'Ledger 3/3 lifted dry. The dead end paid for itself.',
      'Hall 12 stamped. 12 of 12 — the tide keeps the rest honest.'];
    s.mode = 'finish'; s.note = 'Dawn. 31 of 36 ledgers dry on the bench.';
    return;
  }
  const hallNo = name === 'lever' ? 10 : 7;
  startHall(hallNo);
  const path = solutionPath(s.maze);
  const upto = Math.floor(path.length * (name === 'lever' ? 0.58 : 0.52));
  for (let i = 0; i <= upto; i++) {
    revealAround(s.revealed, s.maze, path[i].x, path[i].y, 4);
    s.trail.push({ x: path[i].x + 0.5, y: path[i].y + 0.5 });
  }
  const at = name === 'lever' ? s.maze.levers[1] : path[upto];
  s.player = { x: at.x + 0.5, y: at.y + 0.5 };
  revealAround(s.revealed, s.maze, at.x, at.y, name === 'lever' ? 8 : 4);
  s.maze.ledgers[0].taken = true; s.maze.ledgers[1].taken = true;
  s.progress.ledgers = name === 'lever' ? 24 : 16;
  s.hallElapsed = name === 'lever' ? 118 : 96;
  s.progress.totalTime = (name === 'lever' ? 1830 : 1518) - s.hallElapsed; // cover clock reads 02:17
  s.tide = name === 'lever' ? 0.71 : 0.63;
  s.steps = name === 'lever' ? 263 : 214;
  s.oil = name === 'lever' ? 54 : 67;
  s.chalkMarks = [path[Math.floor(path.length * 0.3)], path[Math.floor(path.length * 0.75)]];
  if (name === 'lever') {
    const lever = s.maze.levers[1]; lever.pulled = true; s.flare = 5; s.flares = 1;
    s.note = `Lever ${lever.id} pulled — corridor ${lever.drains} drains, corridor ${lever.floods} drowns. Flare lit.`;
  } else {
    s.maze.levers[0].pulled = true;
    s.note = 'Gate G2 shut behind me. Chalk trail home, ledger 2/3 dry, boat still yellow.';
  }
  refreshGates(true);
  // guarantee the cover shows mixed gates: nudge phases until both colours show
  let guard = 0;
  while (guard++ < 40) {
    const open = [...s.gateOpen.values()].filter(Boolean).length;
    if (open >= 1 && open <= s.maze.gates.length - 1) break;
    s.hallElapsed += 3; refreshGates(true);
  }
  s.mode = 'play';
}
startHall(Math.min(12, Math.max(1, s.progress.hall || 1)));
if (shot) stageShot(shot);
window.__monsoon = { state: s, startHall, stageShot, halls: TWELVE_HALLS };
requestAnimationFrame(frame);
