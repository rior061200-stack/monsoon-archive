// Seeded braided-maze generator: every hall is the same for every player,
// loops are carved so a closed tide gate reroutes you instead of trapping
// you, and the 3 ledgers hide in real dead ends worth the detour.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const WALL = 1, FLOOR = 0;
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export function generateBraidedMaze(hall) {
  const { cols, rows } = hall, rnd = mulberry32(hall.seed);
  const grid = Array.from({ length: rows }, () => new Array(cols).fill(WALL));
  const stack = [[1, 1]]; grid[1][1] = FLOOR;
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const opts = DIRS.map(([dx, dy]) => [x + dx * 2, y + dy * 2])
      .filter(([nx, ny]) => nx > 0 && ny > 0 && nx < cols - 1 && ny < rows - 1 && grid[ny][nx] === WALL);
    if (!opts.length) { stack.pop(); continue; }
    const [nx, ny] = opts[Math.floor(rnd() * opts.length)];
    grid[(y + ny) / 2][(x + nx) / 2] = FLOOR; grid[ny][nx] = FLOOR; stack.push([nx, ny]);
  }
  carveLoopsForGates(grid, cols, rows, rnd, hall.gates * 3 + 6);
  const start = { x: 1, y: rows - 2 }, exit = { x: cols - 2, y: 1 };
  grid[start.y][start.x] = FLOOR; grid[exit.y][exit.x] = FLOOR;
  const dist = bfsDistances(grid, cols, rows, start);
  const elev = grid.map((row, y) => row.map((c, x) =>
    c === WALL ? 1 : Math.min(1, Math.max(0, (y / rows) * 0.75 + rnd() * 0.45 - 0.08))));
  const gates = placeTideGates(grid, cols, rows, rnd, hall.gates, start, exit, dist);
  const ledgers = placeLedgersInDeadEnds(grid, cols, rows, rnd, 3, start, exit, dist, gates);
  const levers = placeSluiceLevers(grid, cols, rows, rnd, hall.levers, start, exit, gates, ledgers);
  return { grid, cols, rows, start, exit, dist, elev, gates, ledgers, levers, seed: hall.seed };
}
export function carveLoopsForGates(grid, cols, rows, rnd, count) {
  let carved = 0, guard = 0;
  while (carved < count && guard++ < 4000) {
    const x = 1 + Math.floor(rnd() * (cols - 2)), y = 1 + Math.floor(rnd() * (rows - 2));
    if (grid[y][x] !== WALL) continue;
    const horiz = grid[y][x - 1] === FLOOR && grid[y][x + 1] === FLOOR;
    const vert = grid[y - 1][x] === FLOOR && grid[y + 1][x] === FLOOR;
    if (horiz !== vert) { grid[y][x] = FLOOR; carved++; }
  }
  return carved;
}
export function bfsDistances(grid, cols, rows, from, blocked) {
  const dist = Array.from({ length: rows }, () => new Array(cols).fill(-1));
  const q = [[from.x, from.y]]; dist[from.y][from.x] = 0;
  for (let i = 0; i < q.length; i++) {
    const [x, y] = q[i];
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      if (grid[ny][nx] === WALL || dist[ny][nx] >= 0) continue;
      if (blocked && blocked.has(nx + ',' + ny)) continue;
      dist[ny][nx] = dist[y][x] + 1; q.push([nx, ny]);
    }
  }
  return dist;
}
export function solutionPath(maze) {
  const dist = bfsDistances(maze.grid, maze.cols, maze.rows, maze.exit);
  const path = []; let { x, y } = maze.start, guard = 0;
  while ((x !== maze.exit.x || y !== maze.exit.y) && guard++ < 4000) {
    path.push({ x, y });
    const next = DIRS.map(([dx, dy]) => ({ x: x + dx, y: y + dy }))
      .filter(p => dist[p.y] && dist[p.y][p.x] >= 0 && dist[p.y][p.x] < dist[y][x])
      .sort((a, b) => dist[a.y][a.x] - dist[b.y][b.x])[0];
    if (!next) break; x = next.x; y = next.y;
  }
  path.push({ x: maze.exit.x, y: maze.exit.y });
  return path;
}
function degree(grid, x, y) { return DIRS.filter(([dx, dy]) => grid[y + dy] && grid[y + dy][x + dx] === FLOOR).length; }
function spreadPick(cands, count, rnd, minGap) {
  const pool = cands.slice();
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  pool.sort((a, b) => (b.score || 0) - (a.score || 0));
  const picked = [];
  for (const c of pool) {
    if (picked.length >= count) break;
    if (picked.every(p => Math.abs(p.x - c.x) + Math.abs(p.y - c.y) >= minGap)) picked.push(c);
  }
  for (const c of pool) { if (picked.length >= count) break; if (!picked.includes(c)) picked.push(c); }
  return picked.slice(0, count);
}
export function placeTideGates(grid, cols, rows, rnd, count, start, exit, dist) {
  const cands = [];
  for (let y = 1; y < rows - 1; y++) for (let x = 1; x < cols - 1; x++) {
    if (grid[y][x] !== FLOOR || degree(grid, x, y) < 2) continue;
    if (Math.abs(x - start.x) + Math.abs(y - start.y) < 4) continue;
    if (Math.abs(x - exit.x) + Math.abs(y - exit.y) < 3) continue;
    cands.push({ x, y, score: dist[y][x] });
  }
  return spreadPick(cands, count, rnd, 5).map((g, i) => ({
    x: g.x, y: g.y, id: i + 1, phase: (i * 0.37 + rnd() * 0.2) % 1,
    period: 15 + Math.floor(rnd() * 8), zone: zoneOf(g.x, g.y, cols, rows),
  }));
}
export function placeLedgersInDeadEnds(grid, cols, rows, rnd, count, start, exit, dist, gates) {
  const gateSet = new Set(gates.map(g => g.x + ',' + g.y));
  let cands = [];
  for (let y = 1; y < rows - 1; y++) for (let x = 1; x < cols - 1; x++) {
    if (grid[y][x] !== FLOOR || gateSet.has(x + ',' + y)) continue;
    if ((x === start.x && y === start.y) || (x === exit.x && y === exit.y)) continue;
    if (degree(grid, x, y) === 1) cands.push({ x, y, score: dist[y][x] });
  }
  if (cands.length < count) { // braiding ate the dead ends: farthest floors pay instead
    for (let y = 1; y < rows - 1; y++) for (let x = 1; x < cols - 1; x++)
      if (grid[y][x] === FLOOR && !gateSet.has(x + ',' + y)) cands.push({ x, y, score: dist[y][x] });
  }
  return spreadPick(cands, count, rnd, 6).map((l, i) => ({ x: l.x, y: l.y, id: i + 1, taken: false }));
}
export function placeSluiceLevers(grid, cols, rows, rnd, count, start, exit, gates, ledgers) {
  const taken = new Set([...gates, ...ledgers].map(p => p.x + ',' + p.y));
  const cands = [];
  for (let y = 1; y < rows - 1; y++) for (let x = 1; x < cols - 1; x++) {
    if (grid[y][x] !== FLOOR || taken.has(x + ',' + y)) continue;
    if (Math.abs(x - start.x) + Math.abs(y - start.y) < 3) continue;
    if (Math.abs(x - exit.x) + Math.abs(y - exit.y) < 2) continue;
    cands.push({ x, y, score: degree(grid, x, y) });
  }
  const zones = ['A', 'B', 'C', 'D', 'E', 'F'];
  return spreadPick(cands, count, rnd, 6).map((l, i) => ({
    x: l.x, y: l.y, id: i + 1, pulled: false,
    drains: zones[i % 6], floods: zones[(i + 3) % 6],
  }));
}
export function zoneOf(x, y, cols, rows) {
  const col = Math.min(2, Math.floor(x / cols * 3)), row = Math.min(1, Math.floor(y / rows * 2));
  return 'ABCDEF'[row * 3 + col];
}
export function verifyHallCounts(maze, hall) {
  return {
    gates: maze.gates.length, levers: maze.levers.length, ledgers: maze.ledgers.length,
    ok: maze.gates.length === hall.gates && maze.levers.length === hall.levers && maze.ledgers.length === 3,
    exitReachable: maze.dist[maze.exit.y][maze.exit.x] > 0,
  };
}
