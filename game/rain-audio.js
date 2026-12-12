// Procedural WebAudio: monsoon rain, wading ripples, creaking tide gates,
// the ledger stamp. No audio files, nothing loaded, M mutes.
export class RainAudio {
  constructor() { this.ctx = null; this.muted = false; this.rainGain = null; }
  ensureStarted() {
    if (this.ctx || this.muted) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      const len = this.ctx.sampleRate * 2, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0); let last = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; data[i] = last * 3.2; }
      const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 1400;
      this.rainGain = this.ctx.createGain(); this.rainGain.gain.value = 0.05;
      src.connect(filter).connect(this.rainGain).connect(this.ctx.destination); src.start();
    } catch (e) { this.ctx = null; }
  }
  tone(freq, dur, type, gain, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime, osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.ctx.destination); osc.start(t); osc.stop(t + dur);
  }
  ripple(deep) { this.tone(deep ? 240 : 420, 0.14, 'sine', 0.05, deep ? 120 : 220); }
  gateCreak() { this.tone(90, 0.5, 'sawtooth', 0.025, 55); }
  leverClank() { this.tone(180, 0.18, 'square', 0.06, 90); this.tone(720, 0.1, 'triangle', 0.04); }
  ledgerStamp() { this.tone(140, 0.22, 'sine', 0.16, 60); this.tone(880, 0.3, 'triangle', 0.05); }
  flareWhoosh() { this.tone(300, 0.45, 'sawtooth', 0.03, 900); }
  boatBell() { this.tone(1175, 0.9, 'sine', 0.09); this.tone(1568, 1.2, 'sine', 0.06); }
  drownAlarm() { this.tone(520, 0.4, 'triangle', 0.08, 340); }
  setRainLevel(tide) { if (this.rainGain) this.rainGain.gain.value = 0.035 + tide * 0.06; }
  toggleMute() { this.muted = !this.muted; if (this.ctx) this.muted ? this.ctx.suspend() : this.ctx.resume(); return this.muted; }
}
