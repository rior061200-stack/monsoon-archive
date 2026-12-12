// Painted top-down 2.5D renderer, all drawn in code: dark bookshelf walls
// with lit tops and book spines, teal tiles, flood water, chalk trail, red /
// green tide gates, and one saturated yellow in the whole game — the boat.
import { WALL } from './maze-generator.js';
import { waterDepthAt } from './tide-and-gates.js';
export const VIEW_W = 920, VIEW_H = 800;
export const PALETTE = { teal: '#123B3C', deep: '#0A2729', wood: '#5A3A22', woodLit: '#8A5A30',
  paper: '#E8D9B0', water: '#2E7FA8', exitYellow: '#FFC400', gateRed: '#C0392B', gateGreen: '#2FA36B' };
const BOOK_COLORS = ['#7A3B2E', '#2E5E6B', '#8A6D2F', '#4A5D23', '#5B3A6E', '#94502E', '#33526B', '#7A2E3B'];
export function mazeGeometry(maze) {
  const top = 78, availW = VIEW_W - 32, availH = VIEW_H - top - 18;
  const cell = Math.floor(Math.min(availW / maze.cols, availH / maze.rows));
  return { cell, ox: Math.floor((VIEW_W - cell * maze.cols) / 2), oy: top + Math.floor((availH - cell * maze.rows) / 2) };
}
function hash2(x, y) { let h = (x * 374761393 + y * 668265263) ^ 0x5bf03635; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967296; }
export function drawScene(ctx, s) {
  const g = mazeGeometry(s.maze), { cell, ox, oy } = g;
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#0E3336'); bg.addColorStop(1, '#071E20');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawBanner(ctx, s);
  // floor + water + zone letters
  for (let y = 0; y < s.maze.rows; y++) for (let x = 0; x < s.maze.cols; x++) {
    if (s.maze.grid[y][x] === WALL) continue;
    const px = ox + x * cell, py = oy + y * cell;
    ctx.fillStyle = (x + y) % 2 ? '#1D5A5C' : '#22686A';
    ctx.fillRect(px, py, cell, cell);
    ctx.strokeStyle = 'rgba(232,217,176,0.10)'; ctx.strokeRect(px + 0.5, py + 0.5, cell - 1, cell - 1);
    const depth = waterDepthAt(s.maze, s.hall, x, y, s.tide, s.leverZones);
    if (depth > 0.05) drawFloodWater(ctx, px, py, cell, depth, s.time, x, y);
  }
  drawZoneLetters(ctx, s, g);
  drawChalkTrail(ctx, s, g);
  drawBookshelfWalls(ctx, s, g);
  drawExitBoat(ctx, s, g);
  for (const l of s.maze.ledgers) if (!l.taken) drawLedgerBook(ctx, ox + l.x * cell, oy + l.y * cell, cell, s.time);
  for (const l of s.maze.levers) drawSluiceLever(ctx, ox + l.x * cell, oy + l.y * cell, cell, l);
  for (const gate of s.maze.gates) drawTideGate(ctx, ox + gate.x * cell, oy + gate.y * cell, cell, gate, s.gateOpen.get(gate.id), s.time);
  drawChalkMarks(ctx, s, g);
  drawSari(ctx, ox + s.player.x * cell, oy + s.player.y * cell, cell, s);
  drawLanternLight(ctx, ox + s.player.x * cell, oy + s.player.y * cell, cell, s);
  drawRain(ctx, s.time);
  if (s.banner) drawCenterBanner(ctx, s.banner);
}
function drawBanner(ctx, s) {
  ctx.fillStyle = 'rgba(7,30,32,0.92)'; ctx.fillRect(0, 0, VIEW_W, 66);
  ctx.fillStyle = PALETTE.paper; ctx.font = '700 30px Georgia, serif'; ctx.textBaseline = 'middle';
  ctx.fillText('THE MONSOON ARCHIVE', 18, 24);
  ctx.font = '600 17px Georgia, serif'; ctx.fillStyle = '#BFD9C9';
  ctx.fillText(`${s.hall.name} · ${s.hall.en} — Hall ${s.hall.n} of 12 · rescue 3 ledgers, reach the yellow boat`, 18, 50);
  ctx.textAlign = 'right'; ctx.fillStyle = PALETTE.exitYellow; ctx.font = '700 19px Georgia, serif';
  ctx.fillText('PERAHU / EXIT →', VIEW_W - 18, 24); ctx.textAlign = 'left';
}
export function drawFloodWater(ctx, px, py, cell, depth, time, x, y) {
  ctx.fillStyle = `rgba(46,127,168,${0.25 + depth * 0.55})`;
  ctx.fillRect(px, py, cell, cell);
  ctx.strokeStyle = `rgba(190,230,245,${0.35 + depth * 0.4})`; ctx.lineWidth = 1.4;
  const wob = Math.sin(time * 2.4 + x * 1.7 + y * 2.3) * cell * 0.06;
  ctx.beginPath();
  ctx.moveTo(px + 3, py + cell * 0.38 + wob);
  ctx.quadraticCurveTo(px + cell / 2, py + cell * 0.28 - wob, px + cell - 3, py + cell * 0.38 + wob);
  ctx.moveTo(px + 3, py + cell * 0.68 - wob);
  ctx.quadraticCurveTo(px + cell / 2, py + cell * 0.58 + wob, px + cell - 3, py + cell * 0.68 - wob);
  ctx.stroke();
}
export function drawBookshelfWalls(ctx, s, g) {
  const { cell, ox, oy } = g;
  for (let y = 0; y < s.maze.rows; y++) for (let x = 0; x < s.maze.cols; x++) {
    if (s.maze.grid[y][x] !== WALL) continue;
    const px = ox + x * cell, py = oy + y * cell, face = Math.max(7, cell * 0.44);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(px + 2, py + cell - face + 3, cell, face);
    ctx.fillStyle = '#3E2716'; ctx.fillRect(px, py, cell, cell);
    ctx.fillStyle = '#6E4525'; ctx.fillRect(px, py, cell, cell - face);
    ctx.fillStyle = 'rgba(232,217,176,0.20)'; ctx.fillRect(px, py, cell, 3);
    // book spines on the lit top edge + south face
    const books = Math.max(3, Math.floor(cell / 7));
    for (let i = 0; i < books; i++) {
      const bw = cell / books, r = hash2(x * 10 + i, y);
      ctx.fillStyle = BOOK_COLORS[Math.floor(r * BOOK_COLORS.length)];
      ctx.fillRect(px + i * bw + 1, py + cell - face + 2, bw - 2, face - 4);
      ctx.fillStyle = 'rgba(232,217,176,0.55)';
      ctx.fillRect(px + i * bw + 2, py + cell - face + 4, bw - 4, 2);
    }
    ctx.strokeStyle = 'rgba(20,10,4,0.55)'; ctx.lineWidth = 1; ctx.strokeRect(px + 0.5, py + 0.5, cell - 1, cell - 1);
  }
}
function drawTideGate(ctx, px, py, cell, gate, open, time) {
  const c = open ? PALETTE.gateGreen : PALETTE.gateRed;
  ctx.fillStyle = open ? 'rgba(47,163,107,0.20)' : 'rgba(192,57,43,0.42)';
  ctx.fillRect(px + 1, py + 1, cell - 2, cell - 2);
  ctx.strokeStyle = c; ctx.lineWidth = Math.max(3, cell * 0.10);
  ctx.strokeRect(px + 3, py + 3, cell - 6, cell - 6);
  ctx.lineWidth = Math.max(2, cell * 0.07);
  const bars = open ? 2 : 4;
  for (let i = 0; i < bars; i++) {
    const bx = px + cell * (0.22 + i * (0.56 / Math.max(1, bars - 1 || 1)));
    ctx.beginPath(); ctx.moveTo(bx, py + 4); ctx.lineTo(bx, py + cell - 4); ctx.stroke();
  }
  ctx.fillStyle = '#FFFFFF'; ctx.font = `700 ${Math.max(11, cell * 0.34)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(open ? '✓' : '✕', px + cell / 2, py + cell / 2);
  ctx.font = `700 ${Math.max(9, cell * 0.26)}px Georgia, serif`;
  ctx.fillText('G' + gate.id, px + cell / 2, py + cell - Math.max(6, cell * 0.16));
  ctx.textAlign = 'left';
  if (!open && Math.sin(time * 5) > 0.4) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(px + cell / 2 - 1, py + 2, 2, 5); }
}
function drawSluiceLever(ctx, px, py, cell, lever) {
  const cx = px + cell / 2, cy = py + cell / 2;
  ctx.fillStyle = '#2B1B0E'; ctx.beginPath(); ctx.arc(cx, cy + cell * 0.18, cell * 0.30, 0, 7); ctx.fill();
  ctx.strokeStyle = lever.pulled ? '#7FD4A8' : PALETTE.paper; ctx.lineWidth = Math.max(3, cell * 0.11);
  ctx.beginPath(); ctx.moveTo(cx, cy + cell * 0.18);
  ctx.lineTo(cx + (lever.pulled ? cell * 0.30 : -cell * 0.30), cy - cell * 0.30); ctx.stroke();
  ctx.fillStyle = lever.pulled ? '#7FD4A8' : '#E4572E';
  ctx.beginPath(); ctx.arc(cx + (lever.pulled ? cell * 0.30 : -cell * 0.30), cy - cell * 0.30, cell * 0.14, 0, 7); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.font = `700 ${Math.max(10, cell * 0.30)}px Georgia, serif`; ctx.textAlign = 'center';
  ctx.fillText('L' + lever.id, cx, py + cell - Math.max(6, cell * 0.14)); ctx.textAlign = 'left';
}
function drawLedgerBook(ctx, px, py, cell, time) {
  const bob = Math.sin(time * 3 + px) * 2, cx = px + cell / 2, cy = py + cell / 2 + bob;
  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, cell * 0.85);
  glow.addColorStop(0, 'rgba(255,196,0,0.55)'); glow.addColorStop(1, 'rgba(255,196,0,0)');
  ctx.fillStyle = glow; ctx.fillRect(px - cell / 2, py - cell / 2, cell * 2, cell * 2);
  ctx.fillStyle = PALETTE.exitYellow; ctx.fillRect(cx - cell * 0.26, cy - cell * 0.32, cell * 0.52, cell * 0.64);
  ctx.fillStyle = '#8A5A00'; ctx.fillRect(cx - cell * 0.26, cy - cell * 0.32, cell * 0.10, cell * 0.64);
  ctx.fillStyle = '#FFF3C4'; ctx.fillRect(cx - cell * 0.08, cy - cell * 0.20, cell * 0.26, 3);
  ctx.fillRect(cx - cell * 0.08, cy - cell * 0.05, cell * 0.26, 3);
  ctx.fillStyle = '#5A3A00'; ctx.font = `700 ${Math.max(10, cell * 0.30)}px Georgia, serif`; ctx.textAlign = 'center';
  ctx.fillText('📖', cx, py + cell - 4); ctx.textAlign = 'left';
}
function drawExitBoat(ctx, s, g) {
  const { cell, ox, oy } = g, px = ox + s.maze.exit.x * cell, py = oy + s.maze.exit.y * cell;
  const cx = px + cell / 2, cy = py + cell / 2, pulse = 0.75 + Math.sin(s.time * 4) * 0.25;
  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, cell * 2.1);
  glow.addColorStop(0, `rgba(255,196,0,${0.75 * pulse})`); glow.addColorStop(1, 'rgba(255,196,0,0)');
  ctx.fillStyle = glow; ctx.fillRect(px - cell * 1.6, py - cell * 1.6, cell * 4.2, cell * 4.2);
  ctx.fillStyle = PALETTE.exitYellow; ctx.fillRect(px + 1, py + 1, cell - 2, cell - 2);
  ctx.strokeStyle = '#7A5200'; ctx.lineWidth = 3; ctx.strokeRect(px + 2, py + 2, cell - 4, cell - 4);
  // little boat glyph
  ctx.fillStyle = '#5A3A22'; ctx.beginPath();
  ctx.moveTo(cx - cell * 0.34, cy + cell * 0.10); ctx.lineTo(cx + cell * 0.34, cy + cell * 0.10);
  ctx.lineTo(cx + cell * 0.20, cy + cell * 0.30); ctx.lineTo(cx - cell * 0.20, cy + cell * 0.30); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5A3A22'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy + cell * 0.10); ctx.lineTo(cx, cy - cell * 0.34); ctx.stroke();
  ctx.fillStyle = '#FFF7D6'; ctx.beginPath();
  ctx.moveTo(cx, cy - cell * 0.34); ctx.lineTo(cx + cell * 0.28, cy + cell * 0.06); ctx.lineTo(cx, cy + cell * 0.06); ctx.closePath(); ctx.fill();
  // label plate, kept inside the maze so the cover always names the exit
  const label = 'PERAHU / EXIT ⛵';
  ctx.font = '700 17px Georgia, serif';
  const w = ctx.measureText(label).width + 18;
  const lx = Math.min(px - w + cell, VIEW_W - w - 8), ly = Math.max(72, py - 30);
  ctx.fillStyle = PALETTE.exitYellow; roundRect(ctx, lx, ly, w, 26, 6); ctx.fill();
  ctx.fillStyle = '#3A2A00'; ctx.textBaseline = 'middle'; ctx.fillText(label, lx + 9, ly + 14);
}
function drawChalkTrail(ctx, s, g) {
  ctx.fillStyle = 'rgba(255,252,240,0.85)';
  for (const p of s.trail) {
    ctx.beginPath(); ctx.arc(g.ox + p.x * g.cell, g.oy + p.y * g.cell, Math.max(2, g.cell * 0.09), 0, 7); ctx.fill();
  }
}
function drawChalkMarks(ctx, s, g) {
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
  for (const m of s.chalkMarks) {
    const cx = g.ox + (m.x + 0.5) * g.cell, cy = g.oy + (m.y + 0.5) * g.cell, r = g.cell * 0.28;
    ctx.beginPath(); ctx.moveTo(cx - r, cy - r); ctx.lineTo(cx + r, cy + r);
    ctx.moveTo(cx + r, cy - r); ctx.lineTo(cx - r, cy + r); ctx.stroke();
  }
}
function drawZoneLetters(ctx, s, g) {
  ctx.font = '700 15px Georgia, serif'; ctx.fillStyle = 'rgba(232,217,176,0.5)';
  const zones = [['A', 0.16, 0.25], ['B', 0.5, 0.25], ['C', 0.84, 0.25], ['D', 0.16, 0.75], ['E', 0.5, 0.75], ['F', 0.84, 0.75]];
  for (const [z, fx, fy] of zones) {
    const label = z + (s.leverZones.flooded.has(z) ? ' 🌊' : s.leverZones.drained.has(z) ? ' dry' : '');
    ctx.fillText(label, g.ox + fx * s.maze.cols * g.cell - 8, g.oy + fy * s.maze.rows * g.cell);
  }
}
function drawSari(ctx, cx, cy, cell, s) {
  const bob = s.moving ? Math.sin(s.time * 11) * cell * 0.045 : 0;
  const r = cell * 0.34;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.95, r * 0.85, r * 0.34, 0, 0, 7); ctx.fill();
  // batik sarong skirt + cream blouse + red scarf: Sari reads at a glance
  ctx.fillStyle = '#8E2F4F'; ctx.beginPath();
  ctx.moveTo(cx - r * 0.75, cy + r * 0.95 + bob); ctx.lineTo(cx + r * 0.75, cy + r * 0.95 + bob);
  ctx.lineTo(cx + r * 0.42, cy - r * 0.05 + bob); ctx.lineTo(cx - r * 0.42, cy - r * 0.05 + bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#E8D9B0'; ctx.fillRect(cx - r * 0.48, cy - r * 0.62 + bob, r * 0.96, r * 0.62);
  ctx.fillStyle = '#C0392B'; ctx.fillRect(cx - r * 0.52, cy - r * 0.78 + bob, r * 1.04, r * 0.24);
  ctx.fillStyle = '#C98A5E'; ctx.beginPath(); ctx.arc(cx, cy - r * 0.95 + bob, r * 0.46, 0, 7); ctx.fill();
  ctx.fillStyle = '#241611'; ctx.beginPath(); ctx.arc(cx, cy - r * 1.12 + bob, r * 0.48, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + r * 0.42, cy - r * 1.28 + bob, r * 0.22, 0, 7); ctx.fill(); // hair bun
  // lantern in her right hand
  const lx = cx + r * 1.05, ly = cy - r * 0.1 + bob;
  ctx.strokeStyle = '#3A2A00'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx + r * 0.45, cy - r * 0.4 + bob); ctx.lineTo(lx, ly - r * 0.3); ctx.stroke();
  ctx.fillStyle = '#FFD75E'; roundRect(ctx, lx - r * 0.26, ly - r * 0.3, r * 0.52, r * 0.66, 4); ctx.fill();
  ctx.strokeStyle = '#7A5200'; ctx.strokeRect(lx - r * 0.26, ly - r * 0.3, r * 0.52, r * 0.66);
  ctx.fillStyle = '#FFFFFF'; ctx.font = `700 ${Math.max(12, cell * 0.36)}px Georgia, serif`; ctx.textAlign = 'center';
  ctx.fillText('SARI', cx, cy - r * 1.75 + bob); ctx.textAlign = 'left';
}
export function drawLanternLight(ctx, cx, cy, cell, s) {
  const radius = cell * (s.flare > 0 ? 9 : 5.2);
  const glow = ctx.createRadialGradient(cx, cy, cell * 0.4, cx, cy, radius);
  glow.addColorStop(0, 'rgba(255,196,90,0.30)'); glow.addColorStop(0.55, 'rgba(255,170,60,0.12)');
  glow.addColorStop(1, 'rgba(255,170,60,0)');
  ctx.fillStyle = glow; ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  const vig = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.42, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.86);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(2,14,16,0.42)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}
function drawRain(ctx, time) {
  ctx.strokeStyle = 'rgba(190,225,240,0.20)'; ctx.lineWidth = 1.4; ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = (hash2(i, 7) * VIEW_W + time * 130) % VIEW_W;
    const y = (hash2(i, 13) * VIEW_H + time * 520) % VIEW_H;
    ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 15);
  }
  ctx.stroke();
}
function drawCenterBanner(ctx, banner) {
  ctx.fillStyle = 'rgba(7,30,32,0.88)'; roundRect(ctx, VIEW_W / 2 - 330, VIEW_H / 2 - 92, 660, 184, 16); ctx.fill();
  ctx.strokeStyle = PALETTE.paper; ctx.lineWidth = 2; roundRect(ctx, VIEW_W / 2 - 330, VIEW_H / 2 - 92, 660, 184, 16); ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.exitYellow; ctx.font = '700 34px Georgia, serif';
  ctx.fillText(banner.title, VIEW_W / 2, VIEW_H / 2 - 42);
  ctx.fillStyle = PALETTE.paper; ctx.font = '600 20px Georgia, serif';
  banner.lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, VIEW_H / 2 + 2 + i * 30));
  ctx.textAlign = 'left';
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
