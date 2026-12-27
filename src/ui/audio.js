// ---------------------------------------------------------------------------
// MANDALA 1100 — Procedural Indian Classical Soundscape & Royal SFX
// Zero external assets · Web Audio API · Tanpura drone + Raga Yaman/Bhairav
// ---------------------------------------------------------------------------

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.muted = false;
    this.musicOn = false;
    this.volume = 0.72;
    this._droneNodes = [];
    this._droneTimers = new Set();
    this._ragaTimer = null;
    this._atWar = false;
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.muted ? 0 : 1;
      this.sfxGain.connect(this.master);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.0001;
      this.musicGain.connect(this.master);
    }
    return this.ctx;
  }

  unlock() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, Number(v)));
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
    }
  }

  setWarMood(atWar) {
    this._atWar = !!atWar;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.02);
    }
    return this.muted;
  }

  toggleMusic() {
    this.musicOn = !this.musicOn;
    if (this.musicOn) this._startAmbience();
    else this._stopAmbience();
    return this.musicOn;
  }

  _startAmbience() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    this.unlock();
    const now = ctx.currentTime;
    this.musicGain.gain.setTargetAtTime(0.32, now, 0.8);

    if (this._droneNodes.length === 0) {
      // Warm Tanpura Sa (C3 130.81), Pa (G3 196.00), Sa (C4 261.63) with gentle detune & LP filter
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 540;
      lp.Q.value = 1.6;
      lp.connect(this.musicGain);
      const batch = [lp];

      const freqs = [130.81, 131.35, 196.0, 261.63];
      for (let i = 0; i < freqs.length; i++) {
        const osc = ctx.createOscillator();
        osc.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.value = freqs[i];
        const g = ctx.createGain();
        g.gain.value = i < 2 ? 0.045 : (i === 2 ? 0.032 : 0.022);
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.09 + i * 0.035;
        const lg = ctx.createGain();
        lg.gain.value = i < 2 ? 0.018 : 0.012;
        lfo.connect(lg);
        lg.connect(g.gain);
        osc.connect(g);
        g.connect(lp);
        osc.start();
        lfo.start();
        batch.push(osc, lfo, g, lg);
      }
      this._droneNodes = batch;
    }

    if (this._ragaTimer) return;
    // Gentle sparse Raga Yaman (peace) or Raga Bhairav (war) plucked tones
    const yaman = [261.63, 293.66, 329.63, 369.99, 392.0, 440.0, 493.88, 523.25];
    const bhairav = [261.63, 277.18, 329.63, 349.23, 392.0, 415.30, 493.88, 523.25];
    let step = 0;
    const pluckNext = () => {
      if (!this.musicOn || !this.ctx) { this._ragaTimer = null; return; }
      const scale = this._atWar ? bhairav : yaman;
      const idx = (Math.random() < 0.65)
        ? (step + (Math.random() > 0.5 ? 1 : -1) + scale.length) % scale.length
        : Math.floor(Math.random() * scale.length);
      step = idx;
      const freq = scale[idx] * (Math.random() < 0.2 ? 0.5 : 1);
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const harm = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();
      osc.type = 'triangle';
      harm.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      harm.frequency.setValueAtTime(freq * 2.003, t);
      // Subtle Indian meend pitch slide into note
      osc.frequency.exponentialRampToValueAtTime(freq * 1.008, t + 0.08);
      osc.frequency.exponentialRampToValueAtTime(freq, t + 0.24);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(1400, t);
      filt.frequency.exponentialRampToValueAtTime(420, t + 2.1);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.055, t + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
      osc.connect(filt); harm.connect(filt); filt.connect(env); env.connect(this.musicGain);
      osc.start(t); harm.start(t);
      osc.stop(t + 2.7); harm.stop(t + 2.7);
      const delay = this._atWar ? (2400 + Math.random() * 2200) : (2900 + Math.random() * 3200);
      this._ragaTimer = setTimeout(pluckNext, delay);
    };
    this._ragaTimer = setTimeout(pluckNext, 900);
  }

  _stopAmbience() {
    if (this._ragaTimer) { clearTimeout(this._ragaTimer); this._ragaTimer = null; }
    const nodes = this._droneNodes;
    this._droneNodes = [];
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
    }
    if (nodes.length > 0) {
      const stopBatch = () => {
        for (const node of nodes) {
          try { if (typeof node.stop === 'function') node.stop(); } catch {}
          try { if (typeof node.disconnect === 'function') node.disconnect(); } catch {}
        }
      };
      if (this.ctx) {
        const tid = setTimeout(() => {
          this._droneTimers.delete(tid);
          stopBatch();
        }, 450);
        this._droneTimers.add(tid);
      } else {
        stopBatch();
      }
    }
  }

  _tone(freq, dur, type = 'triangle', vol = 0.08, endFreq = null, delay = 0) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || !this.sfxGain) return;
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
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  _noise(dur, freq = 800, vol = 0.06, delay = 0, q = 1.2) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || !this.sfxGain) return;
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
    filter.Q.setValueAtTime(q, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
  }

  click() { this._tone(340, 0.042, 'triangle', 0.042, 220); }
  paper() { this._noise(0.065, 1900, 0.028, 0, 0.8); }
  paint() { this._tone(420, 0.04, 'sine', 0.035, 520); }
  spy() {
    this._tone(246.9, 0.14, 'sine', 0.038, 220);
    this._tone(369.9, 0.18, 'triangle', 0.028, 329.6, 0.06);
  }
  coin() {
    this._tone(1046, 0.09, 'sine', 0.05);
    this._tone(1318, 0.14, 'sine', 0.045, null, 0.055);
    this._tone(1568, 0.12, 'sine', 0.028, null, 0.1);
  }
  drum() {
    // Resonant mridangam / dholak double beat
    this._tone(128, 0.22, 'sine', 0.14, 52);
    this._tone(285, 0.09, 'triangle', 0.05, 165, 0.02);
    this._noise(0.08, 240, 0.055);
  }
  march() {
    this._tone(98, 0.13, 'sine', 0.09, 52);
    this._noise(0.07, 420, 0.03);
    this._tone(84, 0.14, 'sine', 0.08, 46, 0.13);
  }
  conch() {
    // Ceremonial Shankha blowing shell!
    this._tone(220, 0.72, 'sawtooth', 0.038, 261.63);
    this._tone(261.63, 0.85, 'triangle', 0.065, 258, 0.12);
    this._tone(523.25, 0.6, 'sine', 0.022, 518, 0.18);
    this._noise(0.45, 760, 0.022, 0.05, 3.0);
  }
  horn() {
    this._tone(196, 0.52, 'sawtooth', 0.038, 198);
    this._tone(294, 0.58, 'triangle', 0.05, 292, 0.05);
    this._tone(392, 0.42, 'sine', 0.026, 390, 0.1);
  }
  bell() {
    // Resonant bronze temple ghanta
    const base = 523.25;
    this._tone(base, 1.35, 'sine', 0.062);
    this._tone(base * 2.75, 0.62, 'sine', 0.024);
    this._tone(base * 1.5, 0.9, 'triangle', 0.026, null, 0.01);
  }
  peace() {
    const chord = [261.63, 329.63, 392.0, 523.25];
    chord.forEach((n, i) => this._tone(n, 0.75, 'triangle', 0.042, null, i * 0.09));
  }
  turn() {
    this._tone(329.63, 0.2, 'triangle', 0.042);
    this._tone(440, 0.32, 'triangle', 0.038, null, 0.085);
  }
  clash() {
    this._noise(0.13, 2500, 0.095, 0, 1.5);
    this._tone(610, 0.09, 'square', 0.022, 180);
    this._noise(0.08, 1200, 0.04, 0.04);
  }
  arrow() {
    for (let i = 0; i < 3; i++) {
      this._noise(0.075, 1650 + i * 240, 0.042, i * 0.045);
    }
    this._tone(740, 0.08, 'sine', 0.018, 280, 0.02);
  }
  elephant() {
    this._tone(175, 0.34, 'sawtooth', 0.052, 410);
    this._tone(355, 0.26, 'sawtooth', 0.04, 150, 0.19);
    this._tone(88, 0.32, 'sine', 0.09, 48, 0.08);
  }
  victory() {
    this.conch();
    const notes = [329.63, 392.0, 493.88, 659.25];
    notes.forEach((n, idx) => this._tone(n, 0.42, 'triangle', 0.055, null, idx * 0.11));
  }
  defeat() {
    const notes = [293.66, 261.63, 220.0, 174.61];
    notes.forEach((n, idx) => this._tone(n, 0.38, 'sawtooth', 0.028, null, idx * 0.12));
  }
  siege() {
    this._tone(90, 0.3, 'sine', 0.13, 38);
    this._noise(0.24, 340, 0.085, 0.02);
  }
  mission() {
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => this._tone(n, 0.38, 'triangle', 0.055, null, idx * 0.085));
    this.bell();
  }
  marriage() {
    const notes = [261.63, 329.63, 392.0, 493.88, 523.25];
    notes.forEach((n, idx) => this._tone(n, 0.48, 'sine', 0.04, n * 1.006, idx * 0.07));
  }
  seal() {
    this._tone(160, 0.09, 'sine', 0.11, 70);
    this._noise(0.05, 650, 0.035);
  }
}

export const sfx = new SoundEngine();
