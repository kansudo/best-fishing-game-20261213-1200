// WebAudio sound, all synthesized: water, cast, nibble, strike, reel clicks,
// splash and a soft plucked melody that follows the time of day. Mute with M.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
    this.musicTimer = 0;
    this.step = 0;
  }
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
    this.startWater();
  }
  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }
  tone(freq, dur, type = 'sine', vol = 0.18, slideTo = null, delay = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  noise(dur, vol = 0.15, freq = 900, delay = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }
  startWater() {
    // Looping filtered noise, slowly breathing: the lake under everything.
    const len = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { last = last * 0.97 + (Math.random() * 2 - 1) * 0.03; data[i] = last * 3; }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer; src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 420;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.16;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.11;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.05;
    lfo.connect(lfoGain).connect(gain.gain);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(); lfo.start();
  }
  cast() { this.noise(0.35, 0.1, 2400); this.tone(620, 0.3, 'sine', 0.05, 180); }
  plip() { this.tone(840, 0.14, 'sine', 0.14, 320); this.noise(0.12, 0.08, 1400); }
  nibble() { this.tone(520, 0.09, 'triangle', 0.1, 380); }
  bite() { this.tone(980, 0.16, 'square', 0.07, 660); this.noise(0.2, 0.14, 1800); }
  strike(perfect) {
    this.noise(0.25, 0.16, 2000);
    if (perfect) { this.tone(880, 0.22, 'triangle', 0.16); this.tone(1318, 0.3, 'triangle', 0.14, null, 0.08); }
    else this.tone(660, 0.18, 'triangle', 0.12);
  }
  reelClick() { this.tone(1900, 0.03, 'square', 0.025); }
  surge() { this.tone(220, 0.4, 'sawtooth', 0.05, 340); }
  splash(big) { this.noise(big ? 0.7 : 0.4, big ? 0.26 : 0.16, 1100); }
  snap() { this.tone(1400, 0.12, 'square', 0.1, 200); }
  coin() { this.tone(1320, 0.12, 'triangle', 0.12); this.tone(1760, 0.2, 'triangle', 0.1, null, 0.07); }
  fanfare(rare) {
    const base = rare >= 4 ? [523, 659, 784, 1046, 1318] : [523, 659, 784];
    base.forEach((f, i) => this.tone(f, 0.34, 'triangle', 0.14, null, i * 0.11));
  }
  ui() { this.tone(740, 0.07, 'triangle', 0.06); }
  // A slow pentatonic pluck line; the scale darkens at night.
  music(dt, timeOfDay) {
    if (!this.ctx || this.muted) return;
    this.musicTimer -= dt;
    if (this.musicTimer > 0) return;
    this.musicTimer = 1.6 + Math.random() * 1.8;
    const dayScale = [392, 440, 523, 587, 659, 784];
    const nightScale = [330, 392, 440, 523, 587];
    const scale = (timeOfDay === 'night' || timeOfDay === 'dusk') ? nightScale : dayScale;
    const note = scale[(this.step * 2 + Math.floor(Math.random() * 3)) % scale.length];
    this.step++;
    this.tone(note, 1.4, 'triangle', 0.045);
    if (Math.random() < 0.3) this.tone(note / 2, 1.8, 'sine', 0.04, null, 0.02);
  }
}
