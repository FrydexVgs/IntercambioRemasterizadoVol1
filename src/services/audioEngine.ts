/**
 * Motor de audio navideño 100% autocontenido con Web Audio API.
 * Sin archivos MP3 externos: sintetiza villancico instrumental cálido estilo
 * caja de música y efectos de sonido (cascabel, nieve, regalos, carbón, cartas).
 */

type NoteStep = {
  freq: number; // 0 = silencio
  bass?: number;
  beats: number;
};

// Melodía instrumental navideña (Jingle Bells + Deck the Halls en Sol Mayor)
const CAROL_MELODY: NoteStep[] = [
  // "Jingle bells, jingle bells, jingle all the way"
  { freq: 493.88, bass: 196.0, beats: 1 }, // B4
  { freq: 493.88, beats: 1 }, // B4
  { freq: 493.88, bass: 196.0, beats: 2 }, // B4
  { freq: 493.88, bass: 196.0, beats: 1 }, // B4
  { freq: 493.88, beats: 1 }, // B4
  { freq: 493.88, bass: 196.0, beats: 2 }, // B4
  { freq: 493.88, bass: 196.0, beats: 1 }, // B4
  { freq: 587.33, beats: 1 }, // D5
  { freq: 392.0, bass: 196.0, beats: 1.5 }, // G4
  { freq: 440.0, beats: 0.5 }, // A4
  { freq: 493.88, bass: 196.0, beats: 4 }, // B4
  // "Oh what fun it is to ride..."
  { freq: 523.25, bass: 261.63, beats: 1 }, // C5
  { freq: 523.25, beats: 1 }, // C5
  { freq: 523.25, bass: 261.63, beats: 1.5 }, // C5
  { freq: 523.25, beats: 0.5 }, // C5
  { freq: 523.25, bass: 196.0, beats: 1 }, // C5
  { freq: 493.88, beats: 1 }, // B4
  { freq: 493.88, bass: 196.0, beats: 1 }, // B4
  { freq: 493.88, beats: 1 }, // B4
  { freq: 493.88, bass: 220.0, beats: 1 }, // B4
  { freq: 440.0, beats: 1 }, // A4
  { freq: 440.0, bass: 146.83, beats: 1 }, // A4
  { freq: 493.88, beats: 1 }, // B4
  { freq: 440.0, bass: 146.83, beats: 2 }, // A4
  { freq: 587.33, bass: 146.83, beats: 2 }, // D5
  // Segunda frase con cierre cálido
  { freq: 493.88, bass: 196.0, beats: 1 }, // B4
  { freq: 493.88, beats: 1 }, // B4
  { freq: 493.88, bass: 196.0, beats: 2 }, // B4
  { freq: 493.88, bass: 196.0, beats: 1 }, // B4
  { freq: 493.88, beats: 1 }, // B4
  { freq: 493.88, bass: 196.0, beats: 2 }, // B4
  { freq: 493.88, bass: 196.0, beats: 1 }, // B4
  { freq: 587.33, beats: 1 }, // D5
  { freq: 392.0, bass: 196.0, beats: 1.5 }, // G4
  { freq: 440.0, beats: 0.5 }, // A4
  { freq: 493.88, bass: 196.0, beats: 4 }, // B4
  { freq: 523.25, bass: 261.63, beats: 1 }, // C5
  { freq: 523.25, beats: 1 }, // C5
  { freq: 523.25, bass: 261.63, beats: 1.5 }, // C5
  { freq: 523.25, beats: 0.5 }, // C5
  { freq: 523.25, bass: 196.0, beats: 1 }, // C5
  { freq: 493.88, beats: 1 }, // B4
  { freq: 493.88, bass: 196.0, beats: 1 }, // B4
  { freq: 493.88, beats: 1 }, // B4
  { freq: 587.33, bass: 146.83, beats: 1 }, // D5
  { freq: 587.33, beats: 1 }, // D5
  { freq: 523.25, bass: 146.83, beats: 1 }, // C5
  { freq: 440.0, beats: 1 }, // A4
  { freq: 392.0, bass: 196.0, beats: 4 }, // G4
];

class HolidayAudioEngine {
  private ctx: AudioContext | null = null;
  private isEnabled = false;
  private isMusicPlaying = false;
  private stepIndex = 0;
  private timerId: number | null = null;
  private beatMs = 265;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public getEnabled(): boolean {
    return this.isEnabled;
  }

  public toggle(): boolean {
    if (this.isEnabled) {
      this.isEnabled = false;
      this.stopMusic();
    } else {
      this.isEnabled = true;
      this.ensureContext();
      this.startMusic();
      this.playJingleBell();
    }
    return this.isEnabled;
  }

  private startMusic(): void {
    if (this.isMusicPlaying) return;
    this.isMusicPlaying = true;
    this.scheduleNextNote();
  }

  private stopMusic(): void {
    this.isMusicPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private scheduleNextNote(): void {
    if (!this.isMusicPlaying || !this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const note = CAROL_MELODY[this.stepIndex % CAROL_MELODY.length];
    this.stepIndex = (this.stepIndex + 1) % CAROL_MELODY.length;

    const now = ctx.currentTime;
    const durationSec = (note.beats * this.beatMs) / 1000;

    if (note.freq > 0) {
      // Celesta / caja de música cálida
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const gain = ctx.createGain();
      const harmGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, now);

      harmonic.type = 'triangle';
      harmonic.frequency.setValueAtTime(note.freq * 2, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.25, durationSec * 0.95));

      harmGain.gain.setValueAtTime(0.0001, now);
      harmGain.gain.exponentialRampToValueAtTime(0.014, now + 0.015);
      harmGain.gain.exponentialRampToValueAtTime(0.0005, now + Math.min(0.22, durationSec * 0.6));

      osc.connect(gain);
      harmonic.connect(harmGain);
      gain.connect(ctx.destination);
      harmGain.connect(ctx.destination);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + durationSec + 0.08);
      harmonic.stop(now + durationSec + 0.08);
    }

    if (note.bass) {
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(note.bass, now);

      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.exponentialRampToValueAtTime(0.032, now + 0.03);
      bassGain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.45, durationSec * 1.1));

      bassOsc.connect(bassGain);
      bassGain.connect(ctx.destination);
      bassOsc.start(now);
      bassOsc.stop(now + Math.max(0.5, durationSec * 1.15));
    }

    this.timerId = window.setTimeout(() => {
      this.scheduleNextNote();
    }, note.beats * this.beatMs);
  }

  /** Cascabel chispeante al tocar o pasar sobre un duende */
  public playJingleBell(): void {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = [2217.46, 2793.83, 3520.0];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.025);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.025);
      gain.gain.exponentialRampToValueAtTime(0.045 / (idx + 1), now + idx * 0.025 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + idx * 0.025 + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.025);
      osc.stop(now + idx * 0.025 + 0.25);
    });
  }

  /** Impacto suave de bola de nieve */
  public playSnowSplat(): void {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Ruido filtrado para el "paf" de nieve
    const bufferSize = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(950, now);
    filter.Q.setValueAtTime(1.1, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    // Pequeño "pop" tonal de acierto
    const pop = ctx.createOscillator();
    const popGain = ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(520, now);
    pop.frequency.exponentialRampToValueAtTime(880, now + 0.09);
    popGain.gain.setValueAtTime(0.06, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    pop.connect(popGain);
    popGain.connect(ctx.destination);
    pop.start(now);
    pop.stop(now + 0.11);
  }

  /** Golpe sordo cuando la bola de nieve falla en una ventana vacía */
  public playSnowMiss(): void {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(125, now + 0.11);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  /** Sonido alegre al atrapar un regalo */
  public playGiftCatch(): void {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [587.33, 880.0];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.055);
      gain.gain.setValueAtTime(0.07, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.2);
    });
  }

  /** Sonido cómico grave al tocar carbón */
  public playCoalHit(): void {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.22);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  /** Giro suave de carta en Memorama */
  public playCardFlip(): void {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.06);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Par encontrado en Memorama */
  public playMatchFound(): void {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.065, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.24);
    });
  }

  /** Arpegio cálido al guardar la carta de deseos */
  public playWishSaved(): void {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [392.0, 493.88, 587.33, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      gain.gain.setValueAtTime(0.07, now + i * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.38);
    });
  }

  /** Fanfarria festiva al terminar un minijuego */
  public playGameOver(): void {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const fanfare = [
      { f: 523.25, t: 0, d: 0.14 },
      { f: 659.25, t: 0.12, d: 0.14 },
      { f: 783.99, t: 0.24, d: 0.14 },
      { f: 1046.5, t: 0.36, d: 0.42 },
    ];
    fanfare.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(0.075, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.04);
    });
  }
}

export const audioEngine = new HolidayAudioEngine();
