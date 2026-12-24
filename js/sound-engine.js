/**
 * Crystalline Luxury Birthday Audio Engine (Web Audio API — 100% Zero External Audio Files)
 * Synthesizes:
 * - Authentic Swiss Celesta Music Box "Happy Birthday to You" (full 4-phrase arrangement)
 * - Tactile wax-seal crack + heavy cotton cardstock unfold swoosh
 * - Breath wind + candle flame extinguish sizzle
 * - Champagne celebration pop + sparkling harp arpeggio
 * - Foil voucher stamp impression thud
 */

export class BirthdaySoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.songPlaying = false;
    this.songTimer = null;
    this.songIndex = 0;
    this.onSongState = null;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.72;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.05);
    }
    if (muted) this.stopHappyBirthday();
  }

  playCelesta(freq, dur = 1.6, vol = 0.24, delay = 0) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime + delay;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2.001, now);

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3.998, now);

    const g1 = ctx.createGain();
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(vol, now + 0.008);
    g1.gain.exponentialRampToValueAtTime(0.0006, now + dur);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(vol * 0.26, now + 0.005);
    g2.gain.exponentialRampToValueAtTime(0.0004, now + dur * 0.48);

    const g3 = ctx.createGain();
    g3.gain.setValueAtTime(0.0001, now);
    g3.gain.linearRampToValueAtTime(vol * 0.12, now + 0.003);
    g3.gain.exponentialRampToValueAtTime(0.0002, now + 0.14);

    osc1.connect(g1).connect(this.master);
    osc2.connect(g2).connect(this.master);
    osc3.connect(g3).connect(this.master);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + dur + 0.05);
    osc2.stop(now + dur * 0.55);
    osc3.stop(now + 0.18);
  }

  playWaxUnseal() {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Tactile crisp wax snap + warm low paper unfold whoosh
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(88, now + 0.14);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.18);

    // Ascending champagne chime chord
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
      this.playCelesta(f, 1.4, 0.15, 0.08 + i * 0.055);
    });
  }

  playBlowExtinguish() {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Soft airy breath swoosh
    const dur = 0.55;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      const env = Math.sin((i / ch.length) * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env * 0.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(920, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + dur);
    filter.Q.value = 1.4;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter).connect(g).connect(this.master);
    src.start(now);
  }

  playCelebrationBurst() {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Champagne cork pop
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.04);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.14);
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.18);

    // Radiant harp glissando
    [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98, 2093.0].forEach((f, i) => {
      this.playCelesta(f, 1.8, 0.16, 0.06 + i * 0.048);
    });
  }

  playStampThud() {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.18);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.22);

    this.playCelesta(1046.5, 0.9, 0.14, 0.05);
    this.playCelesta(1318.51, 1.1, 0.14, 0.11);
  }

  playHappyBirthday() {
    if (this.muted) this.setMuted(false);
    this.ensure();
    if (this.songPlaying) return;
    this.songPlaying = true;
    if (this.onSongState) this.onSongState(true);

    // Full warm celesta arrangement of "Happy Birthday to You" in C major (with subtle bass accompaniment)
    const melody = [
      { f: 392.0, b: 261.63, ms: 300 }, { f: 392.0, ms: 180 },
      { f: 440.0, b: 261.63, ms: 460 }, { f: 392.0, ms: 460 },
      { f: 523.25, b: 329.63, ms: 460 }, { f: 493.88, b: 246.94, ms: 900 },

      { f: 392.0, b: 246.94, ms: 300 }, { f: 392.0, ms: 180 },
      { f: 440.0, b: 246.94, ms: 460 }, { f: 392.0, ms: 460 },
      { f: 587.33, b: 293.66, ms: 460 }, { f: 523.25, b: 261.63, ms: 900 },

      { f: 392.0, b: 261.63, ms: 300 }, { f: 392.0, ms: 180 },
      { f: 783.99, b: 329.63, ms: 460 }, { f: 659.25, ms: 460 },
      { f: 523.25, b: 349.23, ms: 460 }, { f: 493.88, ms: 460 },
      { f: 440.0, b: 293.66, ms: 840 },

      { f: 698.46, b: 349.23, ms: 300 }, { f: 698.46, ms: 180 },
      { f: 659.25, b: 329.63, ms: 460 }, { f: 523.25, b: 261.63, ms: 460 },
      { f: 587.33, b: 246.94, ms: 460 }, { f: 523.25, b: 261.63, ms: 1200 },
    ];

    const step = () => {
      if (!this.songPlaying || this.muted) return;
      const item = melody[this.songIndex % melody.length];
      this.playCelesta(item.f * 2, 1.5, 0.2);
      if (item.b) this.playCelesta(item.b, 1.8, 0.11);
      this.songIndex++;
      this.songTimer = setTimeout(step, item.ms);
    };
    step();
  }

  stopHappyBirthday() {
    this.songPlaying = false;
    if (this.songTimer) {
      clearTimeout(this.songTimer);
      this.songTimer = null;
    }
    if (this.onSongState) this.onSongState(false);
  }

  toggleHappyBirthday() {
    if (this.songPlaying) this.stopHappyBirthday();
    else this.playHappyBirthday();
    return this.songPlaying;
  }
}

export const birthdaySound = new BirthdaySoundEngine();
