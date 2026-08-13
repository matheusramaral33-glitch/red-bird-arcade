// Procedural Web Audio API Audio Engine

import { GameSettings } from '../types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private bgmOscillators: OscillatorNode[] = [];
  private isBgmPlaying = false;
  private bgmTimer: number | null = null;
  private currentNoteIndex = 0;

  // Settings cached
  private settings: GameSettings = {
    sfxVolume: 0.8,
    musicVolume: 0.5,
    sfxMuted: false,
    musicMuted: false,
    particleDensity: 'high',
    showFPS: false,
  };

  constructor() {
    // AudioContext will be initialized on user gesture
  }

  public init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.bgmGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.bgmGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);

      this.updateVolumes();
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public updateSettings(settings: GameSettings) {
    this.settings = settings;
    this.updateVolumes();
  }

  private updateVolumes() {
    if (!this.ctx) return;

    if (this.sfxGain) {
      const vol = this.settings.sfxMuted ? 0 : this.settings.sfxVolume;
      this.sfxGain.gain.setValueAtTime(vol, this.ctx.currentTime);
    }

    if (this.bgmGain) {
      const vol = this.settings.musicMuted ? 0 : this.settings.musicVolume * 0.35; // keep BGM pleasant & background
      this.bgmGain.gain.setValueAtTime(vol, this.ctx.currentTime);
    }
  }

  // --- SFX GENERATION ---

  public playFlap() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.settings.sfxMuted || this.settings.sfxVolume <= 0) return;

    const now = this.ctx.currentTime;

    // Wing swoosh using filtered white noise
    const bufferSize = this.ctx.sampleRate * 0.12; // 120ms
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.exponentialRampToValueAtTime(150, now + 0.12);
    filter.Q.setValueAtTime(1.5, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

    // Subtle pitch pop under flap
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.1);
    oscGain.gain.setValueAtTime(0.25, now);
    oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.connect(oscGain);
    oscGain.connect(this.sfxGain);

    whiteNoise.start(now);
    osc.start(now);
    whiteNoise.stop(now + 0.12);
    osc.stop(now + 0.1);
  }

  public playScore() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.settings.sfxMuted || this.settings.sfxVolume <= 0) return;

    const now = this.ctx.currentTime;

    // Crisp dual-tone chime (E5 -> B5)
    const notes = [659.25, 987.77]; // E5, B5
    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const startTime = now + idx * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.2, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.25);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(startTime);
      osc.stop(startTime + 0.25);
    });
  }

  public playCoin() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.settings.sfxMuted || this.settings.sfxVolume <= 0) return;

    const now = this.ctx.currentTime;

    // Sparkling coin chime (G5 -> D6 -> G6)
    const freqs = [783.99, 1174.66, 1567.98];
    freqs.forEach((freq, i) => {
      if (!this.ctx) return;
      const startTime = now + i * 0.05;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.3, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.2);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(startTime);
      osc.stop(startTime + 0.2);
    });
  }

  public playHit() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.settings.sfxMuted || this.settings.sfxVolume <= 0) return;

    const now = this.ctx.currentTime;

    // Deep crash / thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.3);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

    // Noise layer for crunch
    const bufferSize = this.ctx.sampleRate * 0.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.3, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    noise.connect(noiseGain);
    noiseGain.connect(this.sfxGain);

    osc.start(now);
    noise.start(now);
    osc.stop(now + 0.3);
    noise.stop(now + 0.2);
  }

  public playClick() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.settings.sfxMuted || this.settings.sfxVolume <= 0) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playNewRecord() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.settings.sfxMuted || this.settings.sfxVolume <= 0) return;

    const now = this.ctx.currentTime;
    const fanfareNotes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6

    fanfareNotes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const startTime = now + idx * 0.1;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.3, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.4);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(startTime);
      osc.stop(startTime + 0.4);
    });
  }

  // --- PROCEDURAL BGM ENGINE ---

  public startBGM() {
    this.init();
    if (this.isBgmPlaying) return;
    this.isBgmPlaying = true;
    this.scheduleBgmLoop();
  }

  public stopBGM() {
    this.isBgmPlaying = false;
    if (this.bgmTimer !== null) {
      window.clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private scheduleBgmLoop() {
    if (!this.isBgmPlaying || !this.ctx || !this.bgmGain) return;

    const now = this.ctx.currentTime;
    const tempo = 120; // BPM
    const stepDuration = 60 / tempo / 2; // 8th note duration (~0.25s)

    // Pentatonic happy arcade scale sequence
    // C4, E4, G4, A4, C5, D5, E5, G5
    const scale = [261.63, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
    const bassScale = [130.81, 164.81, 196.0, 220.0]; // C3, E3, G3, A3

    const melPattern = [0, 2, 4, 2, 5, 4, 2, 1, 0, 4, 6, 7, 6, 4, 2, 1];
    const bassPattern = [0, 0, 1, 1, 2, 2, 3, 3];

    // Play current 8th note
    if (!this.settings.musicMuted && this.settings.musicVolume > 0) {
      // Melody note
      const melNoteFreq = scale[melPattern[this.currentNoteIndex % melPattern.length]];
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(melNoteFreq, now);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + stepDuration * 0.9);

      osc.connect(gain);
      gain.connect(this.bgmGain);

      osc.start(now);
      osc.stop(now + stepDuration);

      // Bass note on quarter beats
      if (this.currentNoteIndex % 2 === 0) {
        const bassFreq = bassScale[bassPattern[(Math.floor(this.currentNoteIndex / 2)) % bassPattern.length]];
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();

        bassOsc.type = 'triangle';
        bassOsc.frequency.setValueAtTime(bassFreq, now);

        bassGain.gain.setValueAtTime(0.12, now);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + stepDuration * 1.8);

        bassOsc.connect(bassGain);
        bassGain.connect(this.bgmGain);

        bassOsc.start(now);
        bassOsc.stop(now + stepDuration * 2);
      }
    }

    this.currentNoteIndex++;

    this.bgmTimer = window.setTimeout(() => {
      this.scheduleBgmLoop();
    }, stepDuration * 1000);
  }
}

export const soundEngine = new SoundEngine();
