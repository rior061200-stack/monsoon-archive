// The map that fills as you go: blank ledger paper until Sari walks near,
// then corridors ink themselves in — exit, gates, levers and ledgers marked.
import { WALL } from './maze-generator.js';
export function revealAround(revealed, maze, cx, cy, radius) {
  let newly = 0;
  for (let y = Math.max(0, cy - radius); y <= Math.min(maze.rows - 1, cy + radius); y++)
    for (let x = Math.max(0, cx - radius); x <= Math.min(maze.cols - 1, cx + radius); x++) {
      if (Math.hypot(x - cx, y - cy) <= radius + 0.4 && !revealed.has(x + ',' + y)) {
        revealed.add(x + ',' + y); newly++;
      }
    }
  return newly;
}
export function revealedPercent(revealed, maze) {
  let floors = 0;
  for (const row of maze.grid) for (const c of row) if (c !== WALL) floors++;
  let seen = 0;
  for (const key of revealed) { const [x, y] = key.split(',').map(Number); if (maze.grid[y][x] !== WALL) seen++; }
  return Math.round(seen / Math.max(1, floors) * 100);
}
export function drawLedgerMap(ctx, s, w, h) {
  ctx.fillStyle = '#E8D9B0'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#8A6D2F'; ctx.lineWidth = 2; ctx.strokeRect(1, 1, w - 2, h - 2);
  const cell = Math.min((w - 16) / s.maze.cols, (h - 16) / s.maze.rows);
  const ox = (w - cell * s.maze.cols) / 2, oy = (h - cell * s.maze.rows) / 2;
  for (let y = 0; y < s.maze.rows; y++) for (let x = 0; x < s.maze.cols; x++) {
    if (!s.revealed.has(x + ',' + y)) continue;
    ctx.fillStyle = s.maze.grid[y][x] === WALL ? '#5A3A22' : '#2E7F7C';
    ctx.fillRect(ox + x * cell, oy + y * cell, Math.ceil(cell), Math.ceil(cell));
  }
  const mark = (p, color, ch) => {
    ctx.fillStyle = color; ctx.beginPath();
    ctx.arc(ox + (p.x + 0.5) * cell, oy + (p.y + 0.5) * cell, Math.max(4, cell * 0.55), 0, 7); ctx.fill();
    if (ch) { ctx.fillStyle = '#FFF'; ctx.font = `700 ${Math.max(9, cell)}px Georgia, serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ch, ox + (p.x + 0.5) * cell, oy + (p.y + 0.5) * cell); ctx.textAlign = 'left'; }
  };
  for (const g of s.maze.gates) if (s.revealed.has(g.x + ',' + g.y))
    mark(g, s.gateOpen.get(g.id) ? '#2FA36B' : '#C0392B', '');
  for (const l of s.maze.levers) if (s.revealed.has(l.x + ',' + l.y)) mark(l, '#E4572E', 'L');
  for (const l of s.maze.ledgers) if (!l.taken && s.revealed.has(l.x + ',' + l.y)) mark(l, '#B8860B', '📖');
  mark(s.maze.exit, '#FFC400', '⛵');
  // Sari, ringed white so she is never lost on her own map
  const px = ox + s.player.x * cell, py = oy + s.player.y * cell;
  ctx.fillStyle = '#8E2F4F'; ctx.beginPath(); ctx.arc(px, py, Math.max(5, cell * 0.62), 0, 7); ctx.fill();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = 'rgba(232,217,176,0.92)'; ctx.fillRect(4, h - 24, w - 8, 20);
  ctx.fillStyle = '#3A2A12'; ctx.font = '700 13px Georgia, serif';
  ctx.fillText(`peta terisi — map ${revealedPercent(s.revealed, s.maze)}% filled · click = chalk ✕`, 10, h - 9);
  return { cell, ox, oy };
}
export function mapCellFromPoint(point, geom, maze) {
  const x = Math.floor((point.x - geom.ox) / geom.cell), y = Math.floor((point.y - geom.oy) / geom.cell);
  return (x >= 0 && y >= 0 && x < maze.cols && y < maze.rows) ? { x, y } : null;
}
