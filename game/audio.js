// All sound in Gobble's Great Escape, synthesized live with WebAudio.
// No audio files are loaded: every effect is a few oscillators and a noise
// buffer built in code, so the game stays silent on the network.

// SoundBank owns one AudioContext (created lazily on the first user gesture,
// so browsers never complain) and one method per game event.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.master = null;
  }

  // unlock creates the AudioContext. Call it from a key or click handler.
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume();
      return;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    this.context = new AudioContextClass();
    this.master = this.context.createGain();
    this.master.gain.value = 0.35;
    this.master.connect(this.context.destination);
  }

  // toggleMute flips the mute flag and reports the new state.
  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  // tone plays a short oscillator note: frequency slides from `from` to `to`.
  tone(from, to, seconds, type, volume, when = 0) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + when;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.02);
  }

  // noiseBurst plays filtered white noise, for thuds, sizzles and whooshes.
  noiseBurst(seconds, filterFrequency, volume, when = 0) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + when;
    const length = Math.max(1, Math.floor(this.context.sampleRate * seconds));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFrequency;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(start);
  }

  // playJump is the turkey's hop: a quick rising whoosh.
  playJump() {
    this.noiseBurst(0.16, 900, 0.25);
    this.tone(280, 620, 0.14, 'sine', 0.18);
  }

  // playGobble is the turkey's happy two-note gobble after a corn pickup.
  playGobble() {
    this.tone(520, 380, 0.09, 'square', 0.12);
    this.tone(640, 420, 0.09, 'square', 0.12, 0.09);
  }

  // playCornPickup is the bright ding when the turkey grabs a corn cob.
  playCornPickup() {
    this.tone(880, 880, 0.07, 'triangle', 0.2);
    this.tone(1320, 1320, 0.1, 'triangle', 0.18, 0.07);
  }

  // playSpotted is the alarm sting when the farmer spots the turkey.
  playSpotted() {
    this.tone(220, 220, 0.12, 'sawtooth', 0.2);
    this.tone(330, 330, 0.12, 'sawtooth', 0.2, 0.12);
    this.tone(440, 440, 0.18, 'sawtooth', 0.2, 0.24);
  }

  // playThud is the bump when the turkey smacks into an obstacle.
  playThud() {
    this.noiseBurst(0.2, 220, 0.4);
    this.tone(140, 60, 0.18, 'sine', 0.35);
  }

  // playKnifeWhizz is the whistle of a carving knife slicing past.
  playKnifeWhizz() {
    this.noiseBurst(0.25, 2400, 0.2);
    this.tone(1800, 500, 0.22, 'sine', 0.1);
  }

  // playOvenSizzle is the hiss of the oven's open door.
  playOvenSizzle() {
    this.noiseBurst(0.5, 5200, 0.1);
  }

  // playCaught is the sad slide-whistle sting of the farmer's grab.
  playCaught() {
    this.tone(392, 392, 0.16, 'triangle', 0.22);
    this.tone(370, 370, 0.16, 'triangle', 0.22, 0.16);
    this.tone(349, 349, 0.16, 'triangle', 0.22, 0.32);
    this.tone(330, 165, 0.5, 'triangle', 0.22, 0.48);
  }

  // playEscapeFanfare is the cheerful arpeggio of a turkey that got away.
  playEscapeFanfare() {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((note, i) => this.tone(note, note, 0.16, 'triangle', 0.2, i * 0.11));
  }

  // playStageUp is the little jingle when the turkey reaches a new stage.
  playStageUp() {
    this.tone(523, 523, 0.1, 'triangle', 0.18);
    this.tone(659, 659, 0.1, 'triangle', 0.18, 0.1);
    this.tone(784, 784, 0.18, 'triangle', 0.2, 0.2);
  }
}
