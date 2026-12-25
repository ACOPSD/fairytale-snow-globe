// Zero-dependency Web Audio API Fairy Music Box & Tactile SFX Engine

const NOTE_FREQ = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, A4: 440.00, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.00, Bb5: 932.33, B5: 987.77,
  C6: 1046.50, D6: 1174.66, E6: 1318.51, G6: 1567.98
};

// Warm music-box arrangement: "We Wish You a Merry Christmas" + gentle "Jingle Bells" tag (in C major)
// Each entry: [melodyNote | null, bassNote | null, durationBeats]
const MELODY_SEQUENCE = [
  ['G4', null, 1],
  ['C5', 'C4', 1], ['C5', null, 0.5], ['D5', null, 0.5], ['C5', null, 0.5], ['B4', null, 0.5],
  ['A4', 'F4', 1], ['A4', null, 1], ['A4', null, 1],
  ['D5', 'G4', 1], ['D5', null, 0.5], ['E5', null, 0.5], ['D5', null, 0.5], ['C5', null, 0.5],
  ['B4', 'G4', 1], ['G4', null, 1], ['G4', null, 1],
  ['E5', 'E4', 1], ['E5', null, 0.5], ['F5', null, 0.5], ['E5', null, 0.5], ['D5', null, 0.5],
  ['C5', 'A4', 1], ['A4', null, 1], ['G4', null, 0.5], ['G4', null, 0.5],
  ['A4', 'F4', 1], ['D5', 'G4', 1], ['B4', 'G4', 1],
  ['C5', 'C4', 2], [null, 'G4', 1],

  // Second warm verse ("Good tidings we bring...")
  ['G4', null, 1],
  ['C5', 'C4', 1], ['C5', null, 1], ['C5', null, 1],
  ['B4', 'G4', 2], ['B4', null, 1],
  ['C5', 'A4', 1], ['B4', null, 1], ['A4', null, 1],
  ['G4', 'E4', 2], ['D5', null, 1],
  ['E5', 'C4', 1], ['D5', null, 0.5], ['C5', null, 0.5], ['G5', 'G4', 1],
  ['G4', 'E4', 1], ['G4', null, 0.5], ['G4', null, 0.5],
  ['A4', 'F4', 1], ['D5', 'G4', 1], ['B4', 'G4', 1],
  ['C5', 'C4', 2.5], [null, null, 1.5],

  // Playful "Jingle Bells" music box chorus
  ['E5', 'C4', 1], ['E5', null, 1], ['E5', 'G4', 2],
  ['E5', 'C4', 1], ['E5', null, 1], ['E5', 'G4', 2],
  ['E5', 'C4', 1], ['G5', null, 1], ['C5', 'E4', 1.5], ['D5', null, 0.5],
  ['E5', 'C4', 3], [null, 'G4', 1],
  ['F5', 'F4', 1], ['F5', null, 1], ['F5', 'C4', 1.5], ['F5', null, 0.5],
  ['F5', 'C4', 1], ['E5', null, 1], ['E5', 'G4', 1], ['E5', null, 0.5], ['E5', null, 0.5],
  ['G5', 'G4', 1], ['G5', null, 1], ['F5', 'G4', 1], ['D5', null, 1],
  ['C5', 'C4', 3], [null, null, 1.5]
];

export class FairytaleAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.delayNode = null;
    this.muted = false;
    this.playing = false;
    this.stepIndex = 0;
    this.nextNoteTime = 0;
    this.schedulerId = null;
    this.speedMultiplier = 1.0;
    this.onBeatCallback = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.42;
      this.master.connect(this.ctx.destination);

      // Gentle fairy music-box room echo
      this.delayNode = this.ctx.createDelay(0.6);
      this.delayNode.delayTime.value = 0.24;
      const fb = this.ctx.createGain();
      fb.gain.value = 0.24;
      const lpf = this.ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = 2800;

      this.delayNode.connect(lpf);
      lpf.connect(fb);
      fb.connect(this.delayNode);
      lpf.connect(this.master);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return true;
  }

  setMuted(flag) {
    this.muted = flag;
    if (this.master && this.ctx) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(flag ? 0 : 0.42, now, 0.05);
    }
  }

  toggleMute() {
    this.ensureContext();
    this.setMuted(!this.muted);
    return this.muted;
  }

  setSpeed(mult) {
    this.speedMultiplier = Math.max(0.72, Math.min(1.35, mult));
  }

  startMusicBox() {
    if (!this.ensureContext()) return;
    if (this.playing) return;
    this.playing = true;
    this.nextNoteTime = this.ctx.currentTime + 0.06;
    this.schedulerId = window.setInterval(() => this._schedule(), 40);
  }

  stopMusicBox() {
    this.playing = false;
    if (this.schedulerId) {
      clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  _schedule() {
    if (!this.playing || !this.ctx) return;
    const lookAhead = 0.16;
    while (this.nextNoteTime < this.ctx.currentTime + lookAhead) {
      const [mel, bass, beats] = MELODY_SEQUENCE[this.stepIndex];
      const beatSec = 0.36 / this.speedMultiplier;

      if (mel && NOTE_FREQ[mel]) {
        this._playMusicBoxTine(NOTE_FREQ[mel], this.nextNoteTime, 0.22, 1.45);
        if (this.onBeatCallback) {
          const delayMs = Math.max(0, (this.nextNoteTime - this.ctx.currentTime) * 1000);
          window.setTimeout(() => this.onBeatCallback && this.onBeatCallback(), delayMs);
        }
      }
      if (bass && NOTE_FREQ[bass]) {
        this._playMusicBoxTine(NOTE_FREQ[bass], this.nextNoteTime, 0.11, 1.65, true);
      }

      this.nextNoteTime += beats * beatSec;
      this.stepIndex = (this.stepIndex + 1) % MELODY_SEQUENCE.length;
    }
  }

  // Synthesize crisp antique music-box steel tine + glassy overtone
  _playMusicBoxTine(freq, startTime, vol = 0.2, decay = 1.4, soft = false) {
    if (!this.ctx || !this.master) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    // Metallic bell shimmer harmonic
    osc2.type = soft ? 'triangle' : 'sine';
    osc2.frequency.setValueAtTime(freq * (soft ? 2 : 3.01), startTime);

    overtoneGain.gain.setValueAtTime(soft ? 0.12 : 0.16, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0008, startTime + decay * 0.35);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0005, startTime + decay);

    osc1.connect(gain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(gain);

    gain.connect(this.master);
    if (this.delayNode) gain.connect(this.delayNode);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + decay + 0.05);
    osc2.stop(startTime + decay + 0.05);
  }

  // Mechanical brass wind-up ratchet clicks
  playWindClick() {
    if (!this.ensureContext() || this.muted) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.068;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1150 + i * 110, t);
      osc.frequency.exponentialRampToValueAtTime(340, t + 0.025);

      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.032);

      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.04);
    }
  }

  // Shimmering glass snow globe swirl chime
  playShake() {
    if (!this.ensureContext() || this.muted) return;
    const now = this.ctx.currentTime;
    const shimmerNotes = ['C6', 'E6', 'G6', 'D6', 'A5', 'C6'];
    shimmerNotes.forEach((n, idx) => {
      this._playMusicBoxTine(NOTE_FREQ[n], now + idx * 0.055, 0.12, 0.9);
    });
  }

  // Cute bubbly double-chime for bunnies
  playBunnyChime() {
    if (!this.ensureContext() || this.muted) return;
    const now = this.ctx.currentTime;
    this._playMusicBoxTine(NOTE_FREQ.G5, now, 0.22, 0.7);
    this._playMusicBoxTine(NOTE_FREQ.C6, now + 0.085, 0.24, 0.95);
    this._playMusicBoxTine(NOTE_FREQ.E6, now + 0.16, 0.16, 0.85);
  }

  // Warm cozy marimba chord for teddy bear
  playBearChime() {
    if (!this.ensureContext() || this.muted) return;
    const now = this.ctx.currentTime;
    ['C4', 'E4', 'G4', 'C5'].forEach((n, idx) => {
      this._playMusicBoxTine(NOTE_FREQ[n], now + idx * 0.045, 0.18, 0.9, true);
    });
  }

  // Charming toy steam train two-tone whistle
  playTrainWhistle() {
    if (!this.ensureContext() || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.22].forEach((offset, i) => {
      const dur = i === 0 ? 0.16 : 0.34;
      [659.25, 880.0].forEach((f) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f * 0.96, now + offset);
        osc.frequency.linearRampToValueAtTime(f, now + offset + 0.04);
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.linearRampToValueAtTime(0.11, now + offset + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
        osc.connect(g);
        g.connect(this.master);
        if (this.delayNode) g.connect(this.delayNode);
        osc.start(now + offset);
        osc.stop(now + offset + dur + 0.03);
      });
    });
  }

  // Cozy chimney puff pop
  playChimneyPuff() {
    if (!this.ensureContext() || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.11);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.18);
    this._playMusicBoxTine(NOTE_FREQ.E5, now + 0.06, 0.11, 0.7);
  }

  // Magical harp arpeggio for opening the fairy door / letter
  playDoorLetter() {
    if (!this.ensureContext() || this.muted) return;
    const now = this.ctx.currentTime;
    ['C5', 'E5', 'G5', 'B5', 'C6', 'E6'].forEach((n, i) => {
      this._playMusicBoxTine(NOTE_FREQ[n], now + i * 0.055, 0.16, 1.3);
    });
  }

  // Bedside lamp pull cord click
  playCordSwitch(toDusk) {
    if (!this.ensureContext() || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(toDusk ? 520 : 410, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.025);
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.04);
    this._playMusicBoxTine(toDusk ? NOTE_FREQ.A5 : NOTE_FREQ.E5, now + 0.04, 0.14, 0.9);
  }
}
