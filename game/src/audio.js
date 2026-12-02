// Pasar Malam Rush — synthesised audio: gamelan-ish pentatonic plucks, coin
// chimes, crowd murmur. No audio files: everything is built with Web Audio.

// A slendro-flavoured pentatonic ladder (Hz), one octave plus the tonic above.
const PENTATONIC = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25];

export class MarketAudio {
  constructor() {
    this.ctx = null;
    this.murmurGain = null;
    this.muted = false;
    this.murmurStarted = false;
  }

  // The first user gesture unlocks audio; call from any input handler.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.startMurmur();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ctx) void this.ctx.resume();
    if (this.murmurGain) this.murmurGain.gain.value = this.muted ? 0 : 0.035;
    return this.muted;
  }

  // A plucked string: triangle wave with a fast decay, plus a soft overtone.
  pluck(freq, when = 0, dur = 0.5, vol = 0.16) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    osc2.type = 'sine';
    osc2.frequency.value = freq * 2.01;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const g2 = this.ctx.createGain();
    g2.gain.value = 0.35;
    osc.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc2.start(t);
    osc.stop(t + dur + 0.05);
    osc2.stop(t + dur + 0.05);
  }

  // A short pentatonic run: the "someone just got served" jingle.
  serveJingle(combo) {
    if (!this.ctx || this.muted) return;
    const step = Math.min(combo, 5);
    const base = PENTATONIC[step % PENTATONIC.length];
    this.pluck(base, 0, 0.35, 0.18);
    this.pluck(PENTATONIC[(step + 2) % PENTATONIC.length], 0.07, 0.35, 0.15);
    this.pluck(PENTATONIC[(step + 4) % PENTATONIC.length], 0.14, 0.5, 0.16);
  }

  // A low gong-ish thud for the boss and for losing a life.
  gong() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(98, t);
    osc.frequency.exponentialRampToValueAtTime(49, t + 0.9);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.28, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 1.05);
  }

  // A bright two-note coin chime for a power-up.
  chime() {
    this.pluck(659.25, 0, 0.4, 0.15);
    this.pluck(987.77, 0.09, 0.5, 0.15);
  }

  // A soft descending blip when a customer storms off angry.
  angryBlip() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.25);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.07, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.35);
  }

  // The crowd murmur: looped filtered noise, kept very quiet under the music.
  startMurmur() {
    if (!this.ctx || this.murmurStarted) return;
    this.murmurStarted = true;
    const len = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.6;
    this.murmurGain = this.ctx.createGain();
    this.murmurGain.gain.value = this.muted ? 0 : 0.035;
    noise.connect(filter);
    filter.connect(this.murmurGain);
    this.murmurGain.connect(this.ctx.destination);
    noise.start();
  }

  // A tiny market tune: a pentatonic phrase that loops while playing.
  playPhrase(phraseIndex) {
    if (!this.ctx || this.muted) return;
    const phrases = [
      [0, 2, 4, 5, 4, 2, 0],
      [4, 5, 6, 5, 4, 2, 4],
      [2, 4, 5, 6, 5, 4, 2],
      [6, 5, 4, 2, 0, 2, 0],
    ];
    const phrase = phrases[phraseIndex % phrases.length];
    phrase.forEach((note, i) => {
      this.pluck(PENTATONIC[note], i * 0.16, 0.4, 0.09);
    });
  }
}
