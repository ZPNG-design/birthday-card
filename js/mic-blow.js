/**
 * Real Microphone Breath Detector + Graceful Hold-to-Blow Fallback
 * Detects gentle blowing air energy on microphone to extinguish the 3D birthday candles!
 */

export class MicBlowDetector {
  constructor(onBlowEnergy, onStatusChange) {
    this.onBlowEnergy = onBlowEnergy || (() => {});
    this.onStatusChange = onStatusChange || (() => {});
    this.active = false;
    this.stream = null;
    this.audioCtx = null;
    this.analyser = null;
    this.data = null;
    this.rafId = null;
  }

  async start() {
    if (this.active) return true;
    if (!navigator.mediaDevices?.getUserMedia) {
      this.onStatusChange('unsupported');
      return false;
    }
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AC = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AC();
      const source = this.audioCtx.createMediaStreamSource(this.stream);
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.72;
      source.connect(this.analyser);
      this.data = new Uint8Array(this.analyser.frequencyBinCount);

      this.active = true;
      this.onStatusChange('listening');
      this._poll();
      return true;
    } catch {
      this.onStatusChange('denied');
      return false;
    }
  }

  _poll() {
    if (!this.active || !this.analyser) return;
    this.analyser.getByteFrequencyData(this.data);
    // Breath blowing concentrates strong broadband low-mid air turbulence energy
    let sum = 0;
    const end = Math.min(48, this.data.length);
    for (let i = 2; i < end; i++) sum += this.data[i];
    const avg = sum / Math.max(1, end - 2);
    // Normalize above background noise floor (~38)
    const energy = Math.max(0, Math.min(1, (avg - 36) / 68));
    this.onBlowEnergy(energy);
    this.rafId = requestAnimationFrame(() => this._poll());
  }

  stop() {
    this.active = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
    this.onStatusChange('stopped');
  }
}
