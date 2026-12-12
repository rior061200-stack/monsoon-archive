// The chained system in one file: the tide rises every second, the tide
// opens and closes the 48 gates, and every sluice lever drains one corridor
// zone while flooding its pair — so the way out is never the way in.
import { zoneOf } from './maze-generator.js';
export function tideHeightAt(hall, hallElapsedSec) {
  return Math.min(1, (hallElapsedSec / (hall.par * 1.9)) * hall.tideRate + 0.12);
}
export function gateOpenAtTide(gate, hallElapsedSec, tide) {
  const cycle = ((hallElapsedSec / gate.period) + gate.phase + tide * 0.35) % 1;
  return cycle < 0.55;
}
export function gateSecondsToFlip(gate, hallElapsedSec, tide) {
  const cycle = ((hallElapsedSec / gate.period) + gate.phase + tide * 0.35) % 1;
  return Math.max(0, ((cycle < 0.55 ? 0.55 : 1) - cycle) * gate.period);
}
export function floodedZonesFromLevers(levers) {
  const flooded = new Set(), drained = new Set();
  for (const l of levers) if (l.pulled) { flooded.add(l.floods); drained.add(l.drains); }
  for (const z of drained) flooded.delete(z);
  return { flooded, drained };
}
export function pullSluiceLever(lever) {
  lever.pulled = !lever.pulled;
  return lever.pulled
    ? `Lever ${lever.id} pulled — corridor ${lever.drains} drains, corridor ${lever.floods} drowns.`
    : `Lever ${lever.id} pushed back — corridor ${lever.floods} drains, corridor ${lever.drains} drowns.`;
}
export function waterDepthAt(maze, hall, x, y, tide, leverZones) {
  if (maze.grid[y][x] !== 0) return 0;
  const zone = zoneOf(x, y, maze.cols, maze.rows);
  let depth = Math.max(0, tide * hall.depth + 0.18 - maze.elev[y][x] * 0.85);
  if (leverZones.flooded.has(zone)) depth += 0.34;
  if (leverZones.drained.has(zone)) depth = Math.max(0, depth - 0.4);
  return Math.min(1, depth);
}
export function wadingSpeedFactor(depth, hasBoots) {
  if (depth < 0.18) return 1;
  if (hasBoots && depth < 0.5) return 0.92;      // wading boots, hall 5 onward
  return Math.max(0.42, 1 - depth * 0.85);        // a wrong turn costs seconds
}
export function tideStageName(tide) {
  if (tide < 0.3) return 'air naik — tide rising';
  if (tide < 0.55) return 'lorong rendah banjir — low corridors flood';
  if (tide < 0.8) return 'gerbang berbalik cepat — gates flip fast';
  return 'PASANG TERTINGGI — highest tide, run for the boat';
}
