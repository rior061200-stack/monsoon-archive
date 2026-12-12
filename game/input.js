// Keyboard + mouse: WASD/arrows move smoothly, Shift sprints on lantern oil,
// E pulls levers and lifts ledgers, Q burns a flare, click the map for chalk.
export class Input {
  constructor(canvas, mapCanvas, hooks) {
    this.keys = new Set(); this.hooks = hooks;
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      if (!e.repeat) {
        if (k === 'e') hooks.onInteract();
        if (k === 'q') hooks.onFlare();
        if (k === 'm') hooks.onMute();
        if (k === 'r') hooks.onRestart();
        if (k === 'tab') { e.preventDefault(); hooks.onAtlas(); }
        if (k === 'enter' || k === ' ') hooks.onConfirm();
        if (k >= '1' && k <= '9') hooks.onNumber(Number(k));
      }
      this.keys.add(k); hooks.onAnyInput();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    canvas.addEventListener('pointerdown', (e) => { hooks.onCanvasClick(e); hooks.onAnyInput(); });
    if (mapCanvas) mapCanvas.addEventListener('pointerdown', (e) => { hooks.onMapClick(e); hooks.onAnyInput(); });
  }
  moveVector() {
    let x = 0, y = 0;
    if (this.keys.has('a') || this.keys.has('arrowleft')) x -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) x += 1;
    if (this.keys.has('w') || this.keys.has('arrowup')) y -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) y += 1;
    const len = Math.hypot(x, y) || 1;
    return { x: x / len, y: y / len, moving: x !== 0 || y !== 0 };
  }
  get sprinting() { return this.keys.has('shift'); }
}
export function canvasPoint(event, canvas, logicalW, logicalH) {
  const r = canvas.getBoundingClientRect();
  return { x: (event.clientX - r.left) / r.width * logicalW, y: (event.clientY - r.top) / r.height * logicalH };
}
