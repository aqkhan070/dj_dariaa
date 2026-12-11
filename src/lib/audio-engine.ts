/**
 * A tiny, fully synthesized ambient-electronic intro (Web Audio API).
 * No samples, no third-party audio → no licensing concerns.
 * Only ever created inside a user gesture (click/keypress).
 */

const BPM = 120;
const BEAT = 60 / BPM;

// A minor — slow, dark chord cycle (Am – F – C – G), voiced low.
const CHORDS = [
  [57, 60, 64],
  [53, 57, 60],
  [48, 52, 55],
  [55, 59, 62],
];
const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

export class AmbientEngine {
  ctx: AudioContext;
  master: GainNode;
  analyser: AnalyserNode;
  private bus: GainNode;
  private filter: BiquadFilterNode;
  private pad: OscillatorNode[] = [];
  private padGain: GainNode;
  private timer: number | null = null;
  private nextBeat = 0;
  private beatIndex = 0;
  private noise: AudioBuffer;
  private stopTimer: number | null = null;
  private chordIdx = 0;

  constructor() {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new Ctx();
    const ctx = this.ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.82;
    this.master.connect(this.analyser).connect(ctx.destination);

    // Simple feedback delay for space
    this.bus = ctx.createGain();
    const delay = ctx.createDelay(1);
    delay.delayTime.value = BEAT * 0.75;
    const fb = ctx.createGain();
    fb.gain.value = 0.32;
    const wet = ctx.createGain();
    wet.gain.value = 0.28;
    this.bus.connect(this.master);
    this.bus.connect(delay);
    delay.connect(fb).connect(delay);
    delay.connect(wet).connect(this.master);

    // Pad
    this.filter = ctx.createBiquadFilter();
    this.filter.type = "lowpass";
    this.filter.frequency.value = 1100;
    this.filter.Q.value = 3;
    this.padGain = ctx.createGain();
    this.padGain.gain.value = 0.13;
    this.filter.connect(this.padGain).connect(this.bus);

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoAmt = ctx.createGain();
    lfoAmt.gain.value = 500;
    lfo.connect(lfoAmt).connect(this.filter.frequency);
    lfo.start();

    for (let i = 0; i < 6; i++) {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.detune.value = i % 2 ? 9 : -9;
      o.connect(this.filter);
      o.start();
      this.pad.push(o);
    }
    this.setChord(0, ctx.currentTime);

    // Noise buffer for hats
    const len = ctx.sampleRate * 0.5;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  private setChord(i: number, t: number) {
    this.chordIdx = i % CHORDS.length;
    const chord = CHORDS[this.chordIdx];
    this.pad.forEach((o, idx) => {
      o.frequency.setTargetAtTime(midi(chord[idx % 3] - 12 * (idx > 2 ? 0 : 1)), t, 0.6);
    });
  }

  private kick(t: number) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.13);
    g.gain.setValueAtTime(0.75, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.45);
  }

  /** Off-beat bass stab — audible on laptop/phone speakers via harmonics. */
  private bass(t: number) {
    const o = this.ctx.createOscillator();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = "sawtooth";
    o.frequency.value = midi(CHORDS[this.chordIdx][0] - 12);
    f.type = "lowpass";
    f.frequency.setValueAtTime(1400, t);
    f.frequency.exponentialRampToValueAtTime(260, t + 0.2);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    o.connect(f).connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.26);
  }

  private hat(t: number, vol = 0.06) {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 8000;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    s.connect(hp).connect(g).connect(this.bus);
    s.start(t);
    s.stop(t + 0.08);
  }

  private schedule = () => {
    const ahead = this.ctx.currentTime + 0.15;
    while (this.nextBeat < ahead) {
      const t = this.nextBeat;
      const bar = Math.floor(this.beatIndex / 4);
      // Groove starts immediately so it is audible from the first second.
      if (this.beatIndex % 16 === 0) this.setChord(this.beatIndex / 16, t);
      this.kick(t);
      this.bass(t + BEAT / 2);
      if (bar >= 1) this.hat(t + BEAT / 2);
      if (bar >= 4 && this.beatIndex % 2) this.hat(t + BEAT * 0.75, 0.03);
      this.nextBeat += BEAT;
      this.beatIndex++;
    }
  };

  start() {
    if (this.stopTimer != null) {
      clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }
    // Called synchronously inside the user gesture; scheduling below works
    // on the context clock whether or not resume() has settled yet.
    this.resume();
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setValueAtTime(this.master.gain.value, t);
    this.master.gain.linearRampToValueAtTime(0.8, t + 1.2);
    if (this.timer == null) {
      this.nextBeat = t + 0.1;
      this.timer = window.setInterval(this.schedule, 40);
    }
  }

  /** Resume the context (must be called inside a user gesture if blocked). */
  resume() {
    if (this.ctx.state === "suspended") void this.ctx.resume().catch(() => {});
  }

  get running() {
    return this.ctx.state === "running";
  }

  stop() {
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setValueAtTime(this.master.gain.value, t);
    this.master.gain.linearRampToValueAtTime(0, t + 0.8);
    this.stopTimer = window.setTimeout(() => {
      this.stopTimer = null;
      if (this.timer != null) {
        clearInterval(this.timer);
        this.timer = null;
      }
      this.ctx.suspend();
    }, 900);
  }

  /** Very short, quiet UI tick. */
  blip(freq = 880) {
    if (this.ctx.state !== "running") return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 1.5, t + 0.05);
    g.gain.setValueAtTime(0.035, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g).connect(this.ctx.destination);
    o.start(t);
    o.stop(t + 0.13);
  }
}
