// Between halls: the harbour atlas of 12 halls with stamps, and the dawn
// finish where the night ledger is read back. Progression you can see.
import { TWELVE_HALLS, mmss } from './twelve-halls.js';
import { endingForLedgers } from './save-and-endings.js';
import { VIEW_W, VIEW_H, PALETTE, roundRect } from './painted-renderer.js';
export function drawHarbourAtlas(ctx, progress, currentHall, time) {
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#10383B'); bg.addColorStop(1, '#071E20');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // harbour water around the archive island
  ctx.fillStyle = 'rgba(46,127,168,0.35)';
  for (let i = 0; i < 26; i++) {
    const y = 96 + i * 27, wob = Math.sin(time * 1.6 + i) * 14;
    ctx.fillRect(0, y, 54 + wob, 5); ctx.fillRect(VIEW_W - 54 - wob, y + 12, 54 + wob, 5);
  }
  ctx.fillStyle = PALETTE.paper; ctx.font = '700 34px Georgia, serif'; ctx.textBaseline = 'middle';
  ctx.fillText('ATLAS PELABUHAN — 12 flooded halls', 34, 38);
  ctx.font = '600 18px Georgia, serif'; ctx.fillStyle = '#BFD9C9';
  ctx.fillText('One monsoon night · 48 tide gates · 24 sluice levers · 36 ledgers · highest tide 04:40', 34, 68);
  TWELVE_HALLS.forEach((hall, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 78 + col * 198, y = 118 + row * 196, w = 176, h = 168;
    const done = progress.results[hall.n], isCurrent = hall.n === currentHall;
    ctx.fillStyle = done ? '#1E5B57' : isCurrent ? '#6B4A1F' : '#14383B';
    roundRect(ctx, x, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = isCurrent ? PALETTE.exitYellow : 'rgba(232,217,176,0.45)';
    ctx.lineWidth = isCurrent ? 4 : 2; roundRect(ctx, x, y, w, h, 12); ctx.stroke();
    // roof + door glyph
    ctx.fillStyle = PALETTE.wood; ctx.beginPath();
    ctx.moveTo(x + 14, y + 52); ctx.lineTo(x + w / 2, y + 16); ctx.lineTo(x + w - 14, y + 52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = done ? PALETTE.gateGreen : isCurrent ? PALETTE.exitYellow : '#2E7FA8';
    ctx.fillRect(x + w / 2 - 17, y + 78, 34, 52);
    ctx.fillStyle = PALETTE.paper; ctx.textAlign = 'center';
    ctx.font = `700 ${hall.name.length > 16 ? 15.5 : 19}px Georgia, serif`;
    ctx.fillText(`${hall.n}. ${hall.name}`, x + w / 2, y + 66);
    ctx.font = '600 15px Georgia, serif'; ctx.fillStyle = '#CFE4D8';
    if (done) {
      ctx.fillText(`${'★'.repeat(done.stamps)}${'☆'.repeat(3 - done.stamps)}  ${mmss(done.time)} · 📖 ${done.ledgers}/3`, x + w / 2, y + 146);
    } else if (isCurrent) {
      ctx.fillStyle = PALETTE.exitYellow; ctx.fillText('▶ SARI IS HERE', x + w / 2, y + 146);
    } else {
      ctx.fillText(`${hall.cols}×${hall.rows} · G${hall.gates} L${hall.levers} · par ${mmss(hall.par)}`, x + w / 2, y + 146);
    }
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = PALETTE.paper; ctx.font = '600 18px Georgia, serif';
  ctx.fillText('Tab / Enter — back to the maze        Yellow boat waits at every hall exit ⛵', 78, VIEW_H - 26);
}
export function drawDawnFinish(ctx, progress, time) {
  const ending = endingForLedgers(progress.ledgers);
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#2B4A6B'); sky.addColorStop(0.45, '#C97B4A'); sky.addColorStop(0.72, '#F2C063'); sky.addColorStop(1, '#1D5A5C');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#FFE9A8'; ctx.beginPath(); ctx.arc(VIEW_W * 0.72, 300, 58, 0, 7); ctx.fill();
  // harbour silhouettes + the yellow boat rowing out
  ctx.fillStyle = '#123B3C';
  for (let i = 0; i < 7; i++) { const x = 30 + i * 128, h = 90 + (i % 3) * 42; ctx.fillRect(x, 470 - h, 96, h); }
  ctx.fillRect(0, 470, VIEW_W, 330);
  ctx.fillStyle = 'rgba(46,127,168,0.65)'; ctx.fillRect(0, 520, VIEW_W, 280);
  ctx.strokeStyle = 'rgba(255,233,168,0.7)'; ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const y = 545 + i * 20, wob = Math.sin(time * 2 + i * 1.4) * 18;
    ctx.beginPath(); ctx.moveTo(VIEW_W * 0.55 + wob, y); ctx.lineTo(VIEW_W * 0.88 + wob, y); ctx.stroke();
  }
  const bx = VIEW_W * 0.62 + Math.sin(time * 0.8) * 8, by = 585 + Math.sin(time * 1.7) * 5;
  ctx.fillStyle = PALETTE.exitYellow; ctx.beginPath();
  ctx.moveTo(bx - 95, by); ctx.lineTo(bx + 95, by); ctx.lineTo(bx + 58, by + 42); ctx.lineTo(bx - 58, by + 42); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5A3A22'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - 105); ctx.stroke();
  ctx.fillStyle = '#FFF7D6'; ctx.beginPath();
  ctx.moveTo(bx, by - 105); ctx.lineTo(bx + 72, by - 8); ctx.lineTo(bx, by - 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8E2F4F'; ctx.beginPath(); ctx.arc(bx - 34, by - 26, 17, 0, 7); ctx.fill();
  ctx.fillStyle = '#241611'; ctx.beginPath(); ctx.arc(bx - 34, by - 44, 12, 0, 7); ctx.fill();
  // ledger card
  ctx.fillStyle = 'rgba(232,217,176,0.96)'; roundRect(ctx, 36, 36, 520, 430, 14); ctx.fill();
  ctx.strokeStyle = PALETTE.wood; ctx.lineWidth = 3; roundRect(ctx, 36, 36, 520, 430, 14); ctx.stroke();
  ctx.fillStyle = '#3A2A12'; ctx.font = '700 30px Georgia, serif';
  ctx.fillText('FAJAR — DAWN, 04:40', 62, 78);
  ctx.font = '700 24px Georgia, serif'; ctx.fillStyle = '#8E2F4F';
  ctx.fillText(ending.title, 62, 118);
  ctx.font = '600 19px Georgia, serif'; ctx.fillStyle = '#3A2A12';
  wrapText(ctx, ending.text, 62, 152, 468, 27);
  ctx.font = '700 23px Georgia, serif';
  ctx.fillText(`📖 Ledgers rescued: ${progress.ledgers} / 36`, 62, 292);
  ctx.fillText(`👣 Steps: ${progress.totalSteps}    ⏱ Night: ${mmss(progress.totalTime)}`, 62, 330);
  ctx.fillText(`🔧 Levers pulled: ${progress.leversPulled} / 24    🏛 Halls: 12 / 12`, 62, 368);
  ctx.font = '600 18px Georgia, serif'; ctx.fillStyle = '#5A4632';
  const lines = progress.ledgerLines.slice(-3);
  lines.forEach((line, i) => ctx.fillText('“' + line.slice(0, 52) + '”', 62, 404 + i * 26));
  ctx.fillStyle = '#FFFFFF'; ctx.font = '700 20px Georgia, serif';
  ctx.fillText('Enter — sail again (new night)', 36, VIEW_H - 28);
}
export function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' '); let line = '', cy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) { ctx.fillText(line, x, cy); line = ''; cy += lineH; }
    line += word + ' ';
  }
  if (line) ctx.fillText(line, x, cy);
  return cy;
}
