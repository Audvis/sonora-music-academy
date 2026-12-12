import { NOTE_MAP } from '../data/musicTheory';
import { InstrumentId } from '../types/music';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private masterGain: GainNode | null = null;
  private activeTimeouts: number[] = [];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.02);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public clearScheduled() {
    this.activeTimeouts.forEach((id) => window.clearTimeout(id));
    this.activeTimeouts = [];
  }

  public playFrequency(
    freq: number,
    options?: {
      duration?: number;
      volume?: number;
      instrument?: InstrumentId;
      delay?: number;
    }
  ) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const duration = options?.duration ?? 0.9;
    const volume = options?.volume ?? 0.36;
    const instrument = options?.instrument ?? 'piano';
    const startTime = ctx.currentTime + (options?.delay ?? 0);

    const noteGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';

    if (instrument === 'piano') {
      // Warm layered acoustic/electric piano feel
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, startTime);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, startTime);

      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(freq * 3, startTime);

      const g1 = ctx.createGain();
      const g2 = ctx.createGain();
      const g3 = ctx.createGain();
      g1.gain.value = 0.75;
      g2.gain.value = 0.2;
      g3.gain.value = 0.06;

      filter.frequency.setValueAtTime(Math.min(4800, freq * 6), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(700, freq * 2), startTime + duration);

      osc1.connect(g1).connect(filter);
      osc2.connect(g2).connect(filter);
      osc3.connect(g3).connect(filter);

      noteGain.gain.setValueAtTime(0.0001, startTime);
      noteGain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
      noteGain.gain.exponentialRampToValueAtTime(volume * 0.42, startTime + 0.22);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      filter.connect(noteGain).connect(this.masterGain);

      osc1.start(startTime);
      osc2.start(startTime);
      osc3.start(startTime);
      osc1.stop(startTime + duration + 0.04);
      osc2.stop(startTime + duration + 0.04);
      osc3.stop(startTime + duration + 0.04);
    } else if (instrument === 'neon-synth') {
      // Lush detuned 80s synthwave sawtooth
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq, startTime);
      osc1.detune.setValueAtTime(-9, startTime);
      osc2.detune.setValueAtTime(9, startTime);

      filter.frequency.setValueAtTime(3600, startTime);
      filter.frequency.exponentialRampToValueAtTime(950, startTime + duration);
      filter.Q.value = 3.2;

      noteGain.gain.setValueAtTime(0.0001, startTime);
      noteGain.gain.linearRampToValueAtTime(volume * 0.52, startTime + 0.03);
      noteGain.gain.exponentialRampToValueAtTime(volume * 0.34, startTime + 0.25);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(noteGain).connect(this.masterGain);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration + 0.05);
      osc2.stop(startTime + duration + 0.05);
    } else if (instrument === 'rhodes') {
      // Bell-like mellow Rhodes electric piano
      const osc1 = ctx.createOscillator();
      const tine = ctx.createOscillator();
      osc1.type = 'sine';
      tine.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);
      tine.frequency.setValueAtTime(freq * 4, startTime);

      const tineGain = ctx.createGain();
      tineGain.gain.setValueAtTime(volume * 0.22, startTime);
      tineGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.14);

      noteGain.gain.setValueAtTime(0.0001, startTime);
      noteGain.gain.linearRampToValueAtTime(volume * 0.88, startTime + 0.015);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 1.15);

      osc1.connect(noteGain);
      tine.connect(tineGain).connect(noteGain);
      noteGain.connect(this.masterGain);

      osc1.start(startTime);
      tine.start(startTime);
      osc1.stop(startTime + duration * 1.2);
      tine.stop(startTime + 0.18);
    } else {
      // Retro organ drawbars
      const harmonics = [1, 2, 3, 4];
      const weights = [0.6, 0.32, 0.16, 0.08];
      filter.frequency.setValueAtTime(2800, startTime);

      noteGain.gain.setValueAtTime(0.0001, startTime);
      noteGain.gain.linearRampToValueAtTime(volume * 0.62, startTime + 0.018);
      noteGain.gain.setValueAtTime(volume * 0.56, startTime + Math.max(0.05, duration - 0.14));
      noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      filter.connect(noteGain).connect(this.masterGain);

      harmonics.forEach((h, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * h, startTime);
        g.gain.value = weights[idx];
        osc.connect(g).connect(filter);
        osc.start(startTime);
        osc.stop(startTime + duration + 0.04);
      });
    }
  }

  public playNote(
    noteId: string,
    options?: { duration?: number; volume?: number; instrument?: InstrumentId; delay?: number }
  ) {
    const note = NOTE_MAP[noteId];
    if (!note) return;
    this.playFrequency(note.freq, options);
  }

  public playChord(
    noteIds: string[],
    options?: {
      duration?: number;
      arpeggiate?: boolean;
      stepDelay?: number;
      instrument?: InstrumentId;
      delay?: number;
    }
  ) {
    const arpeggiate = options?.arpeggiate ?? false;
    const stepDelay = options?.stepDelay ?? 0.14;
    const baseDelay = options?.delay ?? 0;
    const volume = Math.min(0.32, 0.72 / Math.max(1, noteIds.length));

    noteIds.forEach((id, index) => {
      this.playNote(id, {
        duration: options?.duration ?? 1.25,
        volume,
        instrument: options?.instrument ?? 'piano',
        delay: baseDelay + (arpeggiate ? index * stepDelay : index * 0.025),
      });
    });
  }

  public playSequence(
    noteIds: string[],
    stepMs = 460,
    onStep?: (noteId: string, index: number) => void,
    onComplete?: () => void,
    instrument: InstrumentId = 'piano'
  ) {
    this.clearScheduled();
    noteIds.forEach((noteId, idx) => {
      const t = window.setTimeout(() => {
        this.playNote(noteId, { duration: Math.max(0.45, stepMs / 900), instrument });
        onStep?.(noteId, idx);
      }, idx * stepMs);
      this.activeTimeouts.push(t);
    });
    const endTimer = window.setTimeout(() => {
      onComplete?.();
    }, noteIds.length * stepMs + 120);
    this.activeTimeouts.push(endTimer);
  }

  public playProgression(chords: string[][], chordMs = 950, instrument: InstrumentId = 'piano') {
    this.clearScheduled();
    chords.forEach((chord, idx) => {
      const t = window.setTimeout(() => {
        this.playChord(chord, { duration: chordMs / 900, instrument });
      }, idx * chordMs);
      this.activeTimeouts.push(t);
    });
  }

  public playDrum(type: 'kick' | 'snare' | 'hihat' | 'click' | 'accent-click') {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    if (type === 'kick') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      gain.gain.setValueAtTime(0.75, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (type === 'snare') {
      // Filtered noise burst + body tone
      const bufferSize = ctx.sampleRate * 0.16;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 1100;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      noise.connect(filter).connect(gain).connect(this.masterGain);
      noise.start(now);

      const body = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(195, now);
      body.frequency.exponentialRampToValueAtTime(110, now + 0.08);
      bodyGain.gain.setValueAtTime(0.35, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      body.connect(bodyGain).connect(this.masterGain);
      body.start(now);
      body.stop(now + 0.1);
    } else if (type === 'hihat') {
      const bufferSize = ctx.sampleRate * 0.06;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 6500;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      noise.connect(filter).connect(gain).connect(this.masterGain);
      noise.start(now);
    } else {
      // Crisp woodblock metronome click
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(type === 'accent-click' ? 1280 : 880, now);
      gain.gain.setValueAtTime(type === 'accent-click' ? 0.42 : 0.26, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.07);
    }
  }

  public playSuccess() {
    this.playChord(['C5', 'E5', 'G5'], { arpeggiate: true, stepDelay: 0.065, duration: 0.45 });
  }

  public playError() {
    this.playFrequency(185, { duration: 0.22, volume: 0.28, instrument: 'piano' });
    this.playFrequency(165, { duration: 0.28, volume: 0.24, instrument: 'piano', delay: 0.1 });
  }

  public playFanfare() {
    this.playChord(['C5', 'E5', 'G5', 'C6'], { arpeggiate: true, stepDelay: 0.08, duration: 0.85 });
  }
}

export const soundEngine = new SoundEngine();
