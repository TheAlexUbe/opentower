// OpenTower - radio ambience generated with the Web Audio API.
//
// No audio files and no dependencies: the static bed, the push-to-talk
// squelch and the transmit click are synthesised from a noise buffer and an
// oscillator. Every method is a no-op (never a throw) when audio is
// unavailable, denied or not unlocked yet, because sound is decoration and the
// simulation must never depend on it.

/** Seconds of white noise kept in memory as the source for every radio sound. */
const NOISE_SECONDS = 2;
/** Ambient bed level while nobody is transmitting. */
const AMBIENT_LEVEL = 0.032;
/** Ambient bed level under a transmission (ducked so speech stays legible). */
const AMBIENT_DUCKED = 0.008;

export class RadioAudio {
  /**
   * @param {{AudioContextClass?: Function|null, volume?: number}} [options]
   */
  constructor({ AudioContextClass = globalThis.AudioContext || globalThis.webkitAudioContext || null, volume = 0.9 } = {}) {
    this.AudioContextClass = AudioContextClass;
    this.volume = volume;
    this.enabled = true;
    this.ambientOn = true;
    this.ctx = null;
    this.master = null;
    this.ambientGain = null;
    this.ambientSource = null;
    this.noise = null;
  }

  /** True once an AudioContext exists and is running. */
  get ready() {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  /**
   * Create or resume the audio context. Browsers require this to happen inside
   * a user gesture (the start button), so callers do it there.
   *
   * @returns {Promise<boolean>} Whether audio is running.
   */
  async unlock() {
    if (!this.AudioContextClass) return false;
    try {
      if (!this.ctx) this.build();
      if (this.ctx.state === 'suspended') await this.ctx.resume();
      if (this.enabled && this.ambientOn) this.startAmbient();
      return this.ready;
    } catch {
      return false;
    }
  }

  build() {
    const Ctx = this.AudioContextClass;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.enabled ? this.volume : 0;
    this.master.connect(this.ctx.destination);
    const frames = Math.floor(this.ctx.sampleRate * NOISE_SECONDS);
    const buffer = this.ctx.createBuffer(1, frames, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
    this.noise = buffer;
  }

  /** Start the continuous static bed (idempotent). */
  startAmbient() {
    if (!this.ctx || !this.ambientOn || this.ambientSource) return;
    try {
      const source = this.ctx.createBufferSource();
      source.buffer = this.noise;
      source.loop = true;
      const band = this.ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 2400;
      band.Q.value = 0.6;
      const gain = this.ctx.createGain();
      gain.gain.value = AMBIENT_LEVEL;
      source.connect(band).connect(gain).connect(this.master);
      source.start();
      this.ambientSource = source;
      this.ambientGain = gain;
    } catch {
      this.ambientSource = null;
      this.ambientGain = null;
    }
  }

  stopAmbient() {
    try {
      this.ambientSource?.stop();
    } catch {
      // already stopped
    }
    this.ambientSource = null;
    this.ambientGain = null;
  }

  /** Master switch for every generated sound. */
  setEnabled(on) {
    this.enabled = Boolean(on);
    try {
      if (this.master) this.master.gain.value = this.enabled ? this.volume : 0;
    } catch {
      // ignore
    }
    if (!this.enabled) this.stopAmbient();
    else if (this.ctx) this.startAmbient();
  }

  /** Ambient bed on/off without touching the squelch and click. */
  setAmbient(on) {
    this.ambientOn = Boolean(on);
    if (!this.ambientOn) this.stopAmbient();
    else if (this.ready) this.startAmbient();
  }

  /**
   * Duck the static bed while a pilot is talking.
   *
   * @param {boolean} active
   */
  duck(active) {
    if (!this.ambientGain || !this.ctx) return;
    try {
      const target = active ? AMBIENT_DUCKED : AMBIENT_LEVEL;
      this.ambientGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    } catch {
      // ignore
    }
  }

  /**
   * Push-to-talk noise burst: short and bright when the mic opens, softer when
   * it closes, with a little jitter so every keying sounds made by hand and
   * not by a loop. This is what makes text-to-speech read as a radio.
   *
   * @param {'open'|'close'} kind
   */
  squelch(kind = 'open') {
    if (!this.enabled || !this.ready) return;
    try {
      const open = kind === 'open';
      const jitter = 0.85 + Math.random() * 0.3;
      const duration = (open ? 0.085 : 0.06) * jitter;
      const peak = (open ? 0.16 : 0.1) * jitter;
      const now = this.ctx.currentTime;
      const source = this.ctx.createBufferSource();
      source.buffer = this.noise;
      const offset = Math.random() * (NOISE_SECONDS - 0.3);
      const high = this.ctx.createBiquadFilter();
      high.type = 'highpass';
      high.frequency.value = open ? 1100 + Math.random() * 300 : 1700 + Math.random() * 300;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      source.connect(high).connect(gain).connect(this.master);
      source.start(now, offset, duration + 0.03);
      if (open) this.click(now + 0.004);
      else this.tail(now + duration);
    } catch {
      // ignore
    }
  }

  /** Carrier drop after the mic closes: a short banded hiss, slightly random. */
  tail(at = 0) {
    if (!this.enabled || !this.ready) return;
    try {
      const now = at || this.ctx.currentTime;
      const source = this.ctx.createBufferSource();
      source.buffer = this.noise;
      const offset = Math.random() * (NOISE_SECONDS - 0.3);
      const band = this.ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 1900 + Math.random() * 500;
      band.Q.value = 0.7;
      const gain = this.ctx.createGain();
      const length = 0.05 + Math.random() * 0.05;
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
      source.connect(band).connect(gain).connect(this.master);
      source.start(now, offset, length + 0.02);
    } catch {
      // ignore
    }
  }

  /** Short transmit click layered under the squelch. */
  click(at = 0) {
    try {
      const now = at || this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = 1500;
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);
      osc.connect(gain).connect(this.master);
      osc.start(now);
      osc.stop(now + 0.02);
    } catch {
      // ignore
    }
  }

  /** Frees the audio graph (used when leaving a shift). */
  dispose() {
    this.stopAmbient();
    try {
      this.ctx?.close();
    } catch {
      // ignore
    }
    this.ctx = null;
    this.master = null;
    this.noise = null;
  }
}
