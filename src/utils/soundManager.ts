/**
 * Web Audio API synthesizer for SIGNAL LOST.
 * Zero external audio assets required; optional custom MP3 URLs can be registered
 * later via `registerCustomSound()` (e.g. ElevenLabs voiceovers or custom SFX).
 */

export type SoundId =
  | 'rotate'
  | 'beacon'
  | 'levelClear'
  | 'gameOver'
  | 'hint'
  | 'button'
  | 'reset'
  | 'lowPower';

const MUTE_STORAGE_KEY = 'signal_lost_muted';

class SoundManager {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private customAudioUrls: Partial<Record<SoundId, string>> = {};
  private audioCache: Partial<Record<SoundId, HTMLAudioElement>> = {};

  constructor() {
    try {
      const saved = window.localStorage.getItem(MUTE_STORAGE_KEY);
      if (saved === 'true') {
        this.muted = true;
      }
    } catch {
      // ignore storage errors
    }
  }

  /**
   * Optional hook to swap in custom MP3/OGG URLs for any sound effect or voiceover.
   */
  public registerCustomSound(id: SoundId, url: string): void {
    this.customAudioUrls[id] = url;
    if (typeof Audio !== 'undefined') {
      const el = new Audio(url);
      el.preload = 'auto';
      this.audioCache[id] = el;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(value: boolean): void {
    this.muted = value;
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, String(value));
    } catch {
      // ignore storage errors
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playButton();
    }
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tryPlayCustom(id: SoundId, volume = 0.65): boolean {
    if (this.muted) return true;
    const url = this.customAudioUrls[id];
    if (!url) return false;
    try {
      const base = this.audioCache[id];
      const audio = base ? (base.cloneNode() as HTMLAudioElement) : new Audio(url);
      audio.volume = volume;
      audio.play().catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  /** Crisp retro terminal relay click when rotating a circuit tile */
  public playRotateClick(): void {
    if (this.tryPlayCustom('rotate', 0.5)) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'square';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.045);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.Q.setValueAtTime(2.2, now);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.06);

    // Subtle mechanical latch tick
    const latch = ctx.createOscillator();
    const latchGain = ctx.createGain();
    latch.type = 'triangle';
    latch.frequency.setValueAtTime(980, now + 0.015);
    latch.frequency.exponentialRampToValueAtTime(640, now + 0.04);
    latchGain.gain.setValueAtTime(0.04, now + 0.015);
    latchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    latch.connect(latchGain);
    latchGain.connect(ctx.destination);
    latch.start(now + 0.015);
    latch.stop(now + 0.05);
  }

  /** Soft power-hum chime when a Receiver Beacon energizes */
  public playBeaconEnergized(): void {
    if (this.tryPlayCustom('beacon', 0.65)) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [440, 659.25, 880];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';

      const start = now + idx * 0.045;
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.008, start + 0.32);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.1 : 0.055, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  }

  /** Ascending sci-fi synth chord on level clear */
  public playLevelClear(): void {
    if (this.tryPlayCustom('levelClear', 0.75)) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Cmaj9-flavored luminous retro sci-fi arpeggio
    const freqs = [261.63, 329.63, 392.0, 493.88, 587.33, 783.99];

    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      const start = now + i * 0.07;
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);

      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, start);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(600, start);
      filter.frequency.exponentialRampToValueAtTime(2400, start + 0.25);
      filter.frequency.exponentialRampToValueAtTime(900, start + 0.85);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.055, start + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.9);

      osc.connect(filter);
      overtone.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      overtone.start(start);
      osc.stop(start + 0.95);
      overtone.stop(start + 0.95);
    });
  }

  /** Low warning buzz on Game Over / power depletion */
  public playGameOver(): void {
    if (this.tryPlayCustom('gameOver', 0.7)) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(165, now);
    osc1.frequency.exponentialRampToValueAtTime(52, now + 0.75);

    osc2.type = 'square';
    osc2.frequency.setValueAtTime(118, now);
    osc2.frequency.exponentialRampToValueAtTime(38, now + 0.75);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(140, now + 0.75);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.05);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.9);
    osc2.stop(now + 0.9);
  }

  /** Radar ping when activating a Hint */
  public playHint(): void {
    if (this.tryPlayCustom('hint', 0.55)) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046.5, now);
    osc.frequency.exponentialRampToValueAtTime(1318.5, now + 0.12);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  /** Subtle terminal UI button blip */
  public playButton(): void {
    if (this.tryPlayCustom('button', 0.45)) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.04);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /** Quick descending sweep on sector reset */
  public playReset(): void {
    if (this.tryPlayCustom('reset', 0.5)) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.14);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  /** Single quiet amber warning chirp when crossing below 25% battery */
  public playLowPower(): void {
    if (this.tryPlayCustom('lowPower', 0.45)) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [0, 0.14].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(340, now + offset);
      gain.gain.setValueAtTime(0.032, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.1);
    });
  }
}

export const soundManager = new SoundManager();
