// ---------------------------------------------------------------------------
// MANDALA 1100 — Procedural Web Audio Synthesizer (Zero External Assets)
// ---------------------------------------------------------------------------

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (this.muted) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freq, dur, type = 'triangle', vol = 0.08, endFreq = null, delay = 0) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  _noise(dur, freq = 800, vol = 0.06, delay = 0) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const bufSize = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, now);
    filter.Q.setValueAtTime(1.2, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
  }

  click() { this._tone(320, 0.045, 'triangle', 0.04, 210); }
  paint() { this._tone(420, 0.04, 'sine', 0.035, 510); }
  coin() {
    this._tone(1040, 0.09, 'sine', 0.05);
    this._tone(1320, 0.14, 'sine', 0.045, null, 0.055);
  }
  drum() {
    this._tone(110, 0.18, 'sine', 0.14, 48);
    this._noise(0.08, 220, 0.05);
  }
  march() {
    this._tone(98, 0.12, 'sine', 0.09, 55);
    this._tone(86, 0.14, 'sine', 0.08, 48, 0.13);
  }
  horn() {
    this._tone(196, 0.52, 'sawtooth', 0.04, 198);
    this._tone(294, 0.58, 'triangle', 0.05, 292, 0.05);
  }
  turn() {
    this._tone(330, 0.18, 'triangle', 0.045);
    this._tone(440, 0.28, 'triangle', 0.04, null, 0.08);
  }
  clash() {
    this._noise(0.11, 2400, 0.09);
    this._tone(580, 0.09, 'square', 0.025, 190);
  }
  arrow() {
    this._noise(0.08, 1700, 0.06);
    this._tone(700, 0.06, 'sine', 0.02, 260, 0.02);
  }
  elephant() {
    this._tone(180, 0.32, 'sawtooth', 0.05, 380);
    this._tone(340, 0.22, 'sawtooth', 0.04, 140, 0.2);
  }
  victory() {
    const notes = [330, 392, 494, 659];
    notes.forEach((n, idx) => this._tone(n, 0.32, 'triangle', 0.06, null, idx * 0.1));
  }
  defeat() {
    const notes = [294, 262, 220, 175];
    notes.forEach((n, idx) => this._tone(n, 0.35, 'sawtooth', 0.03, null, idx * 0.12));
  }
  siege() {
    this._tone(90, 0.28, 'sine', 0.12, 40);
    this._noise(0.22, 340, 0.08, 0.02);
  }
}

export const sfx = new SoundEngine();
