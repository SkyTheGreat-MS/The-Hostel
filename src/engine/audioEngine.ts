// Web Audio API Procedural Synthesizer for 1998 Myanmar Hostel Atmosphere

class AudioEngine {
  private ambientBedAudio: Partial<Record<'corridor' | 'subterranean' | 'ethereal', HTMLAudioElement>> = {};
  private activeAmbientBed: 'none' | 'corridor' | 'subterranean' | 'ethereal' = 'none';
  private hauntTensionAudio: HTMLAudioElement | null = null;
  private managedOneShots = new Map<string, HTMLAudioElement>();
  private audioFadeFrames = new Map<HTMLAudioElement, number>();
  private rainAmbientAudio: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private ambientGain: GainNode | null = null;
  private isAmbientRunning: boolean = false;
  private rainNode: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private isRainRunning: boolean = false;
  private distantRainNode: AudioBufferSourceNode | null = null;
  private distantRainGain: GainNode | null = null;
  private isDistantRainRunning: boolean = false;
  private distantRainTargetVol: number = 0.015;
  private fluorescentHumGain: GainNode | null = null;
  private fluorescentHumOsc1: OscillatorNode | null = null;
  private fluorescentHumOsc2: OscillatorNode | null = null;
  private isFluorescentHumRunning: boolean = false;
  private fluorescentHumTargetVol: number = 0;
  private radioBallad: HTMLAudioElement | null = null;
  private radioBalladTimer: ReturnType<typeof setInterval> | null = null;
  private radioBalladGain: GainNode | null = null;
  private mayCassetteAudio: HTMLAudioElement | null = null;

  constructor() {
    const corridorJumpscare = this.getManagedAudio('/assets/Sounds/jumpscare_may_corridor.mp3', false);
    if (corridorJumpscare) {
      this.managedOneShots.set('may-jumpscare', corridorJumpscare);
    }
  }

  private playAsset(src: string, options: { loop?: boolean; volume?: number } = {}) {
    if (this.isMuted || typeof Audio === 'undefined') return null;
    // Unbundled /assets/audio/* SFX/BGM tracks use the Web Audio API synthesizer below to prevent 404 console spam.
    if (src.startsWith('/assets/audio/')) return null;
    try {
      const audio = new Audio(src);
      audio.loop = Boolean(options.loop);
      audio.volume = options.volume ?? 0.45;
      void audio.play().catch(() => undefined);
      return audio;
    } catch {
      return null;
    }
  }

  private getManagedAudio(src: string, loop: boolean): HTMLAudioElement | null {
    if (typeof Audio === 'undefined') return null;
    try {
      const audio = new Audio(src);
      audio.loop = loop;
      audio.muted = this.isMuted;
      audio.preload = 'auto';
      audio.load();
      return audio;
    } catch {
      return null;
    }
  }

  private fadeManagedAudio(audio: HTMLAudioElement, target: number, onComplete?: () => void) {
    const oldFrame = this.audioFadeFrames.get(audio);
    if (oldFrame !== undefined && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(oldFrame);
    const from = audio.volume;
    const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const durationMs = 1200;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      audio.volume = from + (target - from) * progress;
      if (progress < 1 && typeof requestAnimationFrame === 'function') {
        this.audioFadeFrames.set(audio, requestAnimationFrame(step));
      } else {
        this.audioFadeFrames.delete(audio);
        onComplete?.();
      }
    };
    if (typeof requestAnimationFrame === 'function') {
      this.audioFadeFrames.set(audio, requestAnimationFrame(step));
    } else {
      audio.volume = target;
      onComplete?.();
    }
  }

  private playManagedOneShot(key: string, src: string, volume: number) {
    if (this.isMuted) return;
    let audio = this.managedOneShots.get(key);
    if (!audio) {
      audio = this.getManagedAudio(src, false) ?? undefined;
      if (!audio) return;
      this.managedOneShots.set(key, audio);
    }
    try {
      audio.pause();
      audio.currentTime = 0;
      audio.loop = false;
      audio.volume = volume;
      audio.muted = this.isMuted;
      void audio.play().catch(() => undefined);
    } catch {}
  }

  public setAmbientBed(bed: 'none' | 'corridor' | 'subterranean' | 'ethereal') {
    if (bed === this.activeAmbientBed) return;
    const paths = {
      corridor: ['/assets/Sounds/drone_corridor.mp3', 0.26],
      subterranean: ['/assets/Sounds/drone_subterranean.mp3', 0.32],
      ethereal: ['/assets/Sounds/pad_ethereal.mp3', 0.30],
    } as const;
    const previous = this.activeAmbientBed;
    this.activeAmbientBed = bed;
    if (previous !== 'none') {
      const outgoing = this.ambientBedAudio[previous];
      if (outgoing) this.fadeManagedAudio(outgoing, 0, () => { outgoing.pause(); outgoing.currentTime = 0; });
    }
    if (bed === 'none') return;
    let incoming = this.ambientBedAudio[bed];
    if (!incoming) {
      const [src] = paths[bed];
      incoming = this.getManagedAudio(src, true) ?? undefined;
      if (!incoming) return;
      this.ambientBedAudio[bed] = incoming;
    }
    const [, targetVolume] = paths[bed];
    incoming.volume = 0;
    incoming.muted = this.isMuted;
    void incoming.play().catch(() => undefined);
    this.fadeManagedAudio(incoming, targetVolume);
  }

  public setHauntTensionActive(active: boolean) {
    if (active) {
      if (!this.hauntTensionAudio) {
        this.hauntTensionAudio = this.getManagedAudio('/assets/Sounds/swell_haunt.mp3', true);
      }
      const audio = this.hauntTensionAudio;
      if (!audio) return;
      if (!audio.paused && !this.audioFadeFrames.has(audio)) return;
      if (audio.paused) audio.volume = 0;
      audio.muted = this.isMuted;
      void audio.play().catch(() => undefined);
      this.fadeManagedAudio(audio, 0.42);
    } else if (this.hauntTensionAudio && !this.hauntTensionAudio.paused) {
      const audio = this.hauntTensionAudio;
      this.fadeManagedAudio(audio, 0, () => { audio.pause(); audio.currentTime = 0; });
    }
  }

  public stopAllAmbientBeds() {
    this.activeAmbientBed = 'none';
    for (const audio of Object.values(this.ambientBedAudio)) {
      if (!audio) continue;
      const frame = this.audioFadeFrames.get(audio);
      if (frame !== undefined && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame);
      this.audioFadeFrames.delete(audio);
      audio.pause();
      audio.currentTime = 0;
      audio.volume = 0;
    }
    this.setHauntTensionActive(false);
    this.stopRainAmbient();
  }

  private syncManagedAudioMute() {
    for (const audio of Object.values(this.ambientBedAudio)) if (audio) audio.muted = this.isMuted;
    if (this.hauntTensionAudio) this.hauntTensionAudio.muted = this.isMuted;
    if (this.rainAmbientAudio) this.rainAmbientAudio.muted = this.isMuted;
    for (const audio of this.managedOneShots.values()) audio.muted = this.isMuted;
  }

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setValueAtTime(this.isMuted ? 0 : 0.04, this.ctx.currentTime);
    }
    if (this.rainGain && this.ctx) {
      this.rainGain.gain.setValueAtTime(this.isMuted ? 0 : 0.035, this.ctx.currentTime);
    }
    if (this.distantRainGain && this.ctx) {
      this.distantRainGain.gain.setValueAtTime(
        this.isMuted ? 0 : this.distantRainTargetVol,
        this.ctx.currentTime
      );
    }
    if (this.fluorescentHumGain && this.ctx) {
      this.fluorescentHumGain.gain.setValueAtTime(
        this.isMuted ? 0 : this.fluorescentHumTargetVol,
        this.ctx.currentTime
      );
    }
    if (this.mayCassetteAudio) {
      this.mayCassetteAudio.muted = this.isMuted;
    }
    this.syncManagedAudioMute();
    return this.isMuted;
  }

  public setMuted(muted: boolean): boolean {
    this.isMuted = muted;
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setValueAtTime(this.isMuted ? 0 : 0.04, this.ctx.currentTime);
    }
    if (this.rainGain && this.ctx) {
      this.rainGain.gain.setValueAtTime(this.isMuted ? 0 : 0.035, this.ctx.currentTime);
    }
    if (this.distantRainGain && this.ctx) {
      this.distantRainGain.gain.setValueAtTime(
        this.isMuted ? 0 : this.distantRainTargetVol,
        this.ctx.currentTime
      );
    }
    if (this.fluorescentHumGain && this.ctx) {
      this.fluorescentHumGain.gain.setValueAtTime(
        this.isMuted ? 0 : this.fluorescentHumTargetVol,
        this.ctx.currentTime
      );
    }
    if (this.mayCassetteAudio) {
      this.mayCassetteAudio.muted = this.isMuted;
    }
    this.syncManagedAudioMute();
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public startAmbient() {
    if (this.isAmbientRunning || this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(this.isMuted ? 0 : 0.03, this.ctx.currentTime);
      this.ambientGain.connect(this.ctx.destination);

      // Low drone osc (traditional gong/drone pitch ~ 110Hz A2)
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(108, this.ctx.currentTime);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(280, this.ctx.currentTime);

      osc1.connect(filter);
      filter.connect(this.ambientGain);
      osc1.start();
      this.isAmbientRunning = true;
    } catch {
      // Audio autoplay policy fallback
    }
  }

  public playSeanceRainLoop() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    // Start background drone as well
    this.startAmbient();

    if (this.isRainRunning) return;

    try {
      const bufferSize = 2 * this.ctx.sampleRate;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        data[i] = (b0 + b1 + b2) * 0.15;
      }

      this.rainNode = this.ctx.createBufferSource();
      this.rainNode.buffer = buffer;
      this.rainNode.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(850, this.ctx.currentTime);

      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.setValueAtTime(this.isMuted ? 0 : 0.035, this.ctx.currentTime);

      this.rainNode.connect(filter);
      filter.connect(this.rainGain);
      this.rainGain.connect(this.ctx.destination);

      this.rainNode.start();
      this.isRainRunning = true;
    } catch {
      // Audio autoplay policy fallback
    }
  }

  public startRainAmbient() {
    if (!this.rainAmbientAudio) {
      this.rainAmbientAudio = this.getManagedAudio('/assets/Sounds/rain_thunder_courtyard.mp3', true);
    }
    const audio = this.rainAmbientAudio;
    if (!audio) return;
    if (!audio.paused) {
      if (this.audioFadeFrames.has(audio)) this.fadeManagedAudio(audio, 0.42);
      return;
    }
    audio.volume = 0;
    audio.muted = this.isMuted;
    void audio.play().catch(() => undefined);
    this.fadeManagedAudio(audio, 0.42);
  }

  public stopRainAmbient() {
    const audio = this.rainAmbientAudio;
    if (audio && !audio.paused) {
      this.fadeManagedAudio(audio, 0, () => {
        audio.pause();
        audio.currentTime = 0;
      });
    } else if (audio && this.audioFadeFrames.has(audio)) {
      const frame = this.audioFadeFrames.get(audio);
      if (frame !== undefined && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame);
      this.audioFadeFrames.delete(audio);
      audio.volume = 0;
    }
    if (this.rainGain && this.ctx) {
      try {
        this.rainGain.gain.setValueAtTime(0, this.ctx.currentTime);
      } catch {}
    }
    if (this.rainNode) {
      try {
        this.rainNode.stop();
        this.rainNode.disconnect();
      } catch {}
      this.rainNode = null;
    }
    this.isRainRunning = false;
  }

  public startDistantRainAmbience() {
    if (this.isDistantRainRunning) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const bufferSize = 2 * this.ctx.sampleRate;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.048;
        b1 = 0.985 * b1 + white * 0.068;
        b2 = 0.950 * b2 + white * 0.115;
        data[i] = (b0 + b1 + b2) * 0.14;
      }

      this.distantRainNode = this.ctx.createBufferSource();
      this.distantRainNode.buffer = buffer;
      this.distantRainNode.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(580, this.ctx.currentTime);

      this.distantRainGain = this.ctx.createGain();
      this.distantRainTargetVol = 0.015;
      this.distantRainGain.gain.setValueAtTime(
        this.isMuted ? 0 : this.distantRainTargetVol,
        this.ctx.currentTime
      );

      this.distantRainNode.connect(filter);
      filter.connect(this.distantRainGain);
      this.distantRainGain.connect(this.ctx.destination);

      this.distantRainNode.start();
      this.isDistantRainRunning = true;
    } catch {
      // Audio autoplay policy fallback
    }
  }

  public setDistantRainProximity(proximity: number) {
    const clamped = Math.max(0, Math.min(1, proximity));
    this.distantRainTargetVol = 0.012 + clamped * 0.032;
    if (this.distantRainGain && this.ctx && !this.isMuted) {
      try {
        this.distantRainGain.gain.setTargetAtTime(
          this.distantRainTargetVol,
          this.ctx.currentTime,
          0.18
        );
      } catch {}
    }
  }

  public stopDistantRainAmbience() {
    if (this.distantRainGain && this.ctx) {
      try {
        this.distantRainGain.gain.setValueAtTime(0, this.ctx.currentTime);
      } catch {}
    }
    if (this.distantRainNode) {
      try {
        this.distantRainNode.stop();
        this.distantRainNode.disconnect();
      } catch {}
      this.distantRainNode = null;
    }
    this.isDistantRainRunning = false;
  }

  public startFluorescentHum() {
    if (this.isFluorescentHumRunning) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(260, this.ctx.currentTime);

      this.fluorescentHumGain = this.ctx.createGain();
      this.fluorescentHumTargetVol = 0;
      this.fluorescentHumGain.gain.setValueAtTime(0, this.ctx.currentTime);

      // 50Hz mains ballast hum + 100Hz harmonic buzz
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(50, this.ctx.currentTime);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(100.5, this.ctx.currentTime);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(this.fluorescentHumGain);
      this.fluorescentHumGain.connect(this.ctx.destination);

      osc1.start();
      osc2.start();
      this.fluorescentHumOsc1 = osc1;
      this.fluorescentHumOsc2 = osc2;
      this.isFluorescentHumRunning = true;
    } catch {
      // Audio autoplay policy fallback
    }
  }

  public setFluorescentHumProximity(proximity: number, flickerRatio: number = 1) {
    const clamped = Math.max(0, Math.min(1, proximity));
    const flicker = Math.max(0.15, Math.min(1.2, flickerRatio));
    this.fluorescentHumTargetVol = clamped * 0.022 * flicker;
    if (this.fluorescentHumGain && this.ctx && !this.isMuted) {
      try {
        this.fluorescentHumGain.gain.setTargetAtTime(
          this.fluorescentHumTargetVol,
          this.ctx.currentTime,
          0.06
        );
      } catch {}
    }
  }

  public stopFluorescentHum() {
    if (this.fluorescentHumGain && this.ctx) {
      try {
        this.fluorescentHumGain.gain.setValueAtTime(0, this.ctx.currentTime);
      } catch {}
    }
    for (const osc of [this.fluorescentHumOsc1, this.fluorescentHumOsc2]) {
      if (osc) {
        try {
          osc.stop();
          osc.disconnect();
        } catch {}
      }
    }
    this.fluorescentHumOsc1 = null;
    this.fluorescentHumOsc2 = null;
    this.isFluorescentHumRunning = false;
  }

  public playBenchInspect() {
    this.playWoodTap();
  }

  public playLockerCreak() {
    this.playLockerDoorOpen();
  }

  public playItemPickup() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(587.33, this.ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.08);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, this.ctx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(1174.66, this.ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.25);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(this.ctx.currentTime + 0.25);
      osc2.stop(this.ctx.currentTime + 0.25);
    } catch {}
  }

  public playBatteryInsert() {
    this.playKeyClick();
  }

  public playRadioStaticBurst() {
    this.playStaticGlitch();
  }

  public playDialClick() {
    this.playKeyClick();
  }

  public playRadioBallad() {
    this.stopRadioBallad();
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const masterGain = this.ctx.createGain();
    masterGain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    masterGain.connect(this.ctx.destination);
    this.radioBalladGain = masterGain;

    const chords = [
      [220.0, 261.63, 329.63, 440.0],
      [174.61, 220.0, 261.63, 349.23],
      [130.81, 164.81, 196.0, 261.63],
      [196.0, 246.94, 293.66, 392.0],
    ];
    let step = 0;

    const pluck = () => {
      if (!this.ctx || !this.radioBalladGain || this.isMuted) return;
      const chord = chords[Math.floor(step / 4) % chords.length];
      const freq = chord[step % 4];
      step++;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const noteGain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, now);
        filter.frequency.exponentialRampToValueAtTime(320, now + 0.55);

        noteGain.gain.setValueAtTime(0.001, now);
        noteGain.gain.linearRampToValueAtTime(0.35, now + 0.015);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

        osc.connect(filter);
        filter.connect(noteGain);
        noteGain.connect(this.radioBalladGain);

        osc.start(now);
        osc.stop(now + 0.7);
      } catch {}
    };

    pluck();
    this.radioBalladTimer = setInterval(pluck, 340);
  }

  public stopRadioBallad() {
    if (this.radioBalladTimer) {
      clearInterval(this.radioBalladTimer);
      this.radioBalladTimer = null;
    }
    if (this.radioBalladGain) {
      try {
        this.radioBalladGain.disconnect();
      } catch {}
      this.radioBalladGain = null;
    }
    if (!this.radioBallad) return;
    try {
      this.radioBallad.pause();
      this.radioBallad.currentTime = 0;
    } catch {}
    this.radioBallad = null;
  }

  public crossfadeToPrologueWarmth(_durationSec: number = 3.2) {
    this.stopRainAmbient();
    this.stopDistantRainAmbience();
    this.stopFluorescentHum();
    if (this.radioBalladGain && this.ctx) {
      try {
        this.radioBalladGain.gain.linearRampToValueAtTime(0.14, this.ctx.currentTime + 1.5);
      } catch {}
    }
    if (this.radioBallad) {
      try {
        this.radioBallad.volume = Math.min(1, Math.max(0.65, this.radioBallad.volume + 0.15));
      } catch {}
    }
  }

  public playDoorPush() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Heavy metallic/wooden door push with low friction scrape
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(85, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(55, this.ctx.currentTime + 0.35);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, this.ctx.currentTime);
      filter.frequency.linearRampToValueAtTime(140, this.ctx.currentTime + 0.35);

      gain.gain.setValueAtTime(0.09, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.38);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.38);
    } catch {}
  }

  public stopAllAmbience() {
    this.stopAmbient();
    this.stopRainAmbient();
    this.stopDistantRainAmbience();
    this.stopFluorescentHum();
    this.stopRadioBallad();
    this.stopMayCassetteSong();
  }

  public stopAmbient() {
    if (this.ambientGain && this.ctx) {
      try {
        this.ambientGain.gain.setValueAtTime(0, this.ctx.currentTime);
      } catch {}
    }
    this.isAmbientRunning = false;
  }

  public playKeyClick() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800 + Math.random() * 200, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.015, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.04);
    } catch {}
  }

  public playChime(success: boolean = true) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      if (success) {
        osc.frequency.setValueAtTime(523.25, this.ctx.currentTime); // C5
        osc.frequency.exponentialRampToValueAtTime(659.25, this.ctx.currentTime + 0.2); // E5
      } else {
        osc.frequency.setValueAtTime(220, this.ctx.currentTime); // A3
        osc.frequency.exponentialRampToValueAtTime(174.61, this.ctx.currentTime + 0.3); // F3
      }
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.6);
    } catch {}
  }

  public playMenuHover() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Glass clink / paper scratch
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1450, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.025, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.06);
    } catch {}
  }

  public playError() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(130, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(65, this.ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.2);
    } catch {}
  }

  public playWoodTap() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(70, this.ctx.currentTime + 0.07);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.07);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.07);
    } catch {}
  }

  public playMenuSelect() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Heavy ritual drum/thud + eerie metallic harmonic
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(95, this.ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.35);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(320, this.ctx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(180, this.ctx.currentTime + 0.25);

      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.45);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(this.ctx.currentTime + 0.45);
      osc2.stop(this.ctx.currentTime + 0.45);
    } catch {}
  }

  public playDramaticSting() {
    this.playManagedOneShot('dramatic-sting', '/assets/Sounds/sting_dramatic.mp3', 0.78);
  }

  public playDamage() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(45, this.ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.3);
    } catch {}
  }

  public playSuccessTune() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + i * 0.12);
        gain.gain.setValueAtTime(0.06, this.ctx.currentTime + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + i * 0.12 + 0.4);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(this.ctx.currentTime + i * 0.12);
        osc.stop(this.ctx.currentTime + i * 0.12 + 0.4);
      });
    } catch {}
  }

  public playPaperRustle() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600 + Math.random() * 200, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.03, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch {}
  }

  public playDoorCreak() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      // Low friction pitch ramp characteristic of heavy door creak
      osc.frequency.setValueAtTime(130, now);
      osc.frequency.linearRampToValueAtTime(190, now + 0.15);
      osc.frequency.exponentialRampToValueAtTime(85, now + 0.45);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(450, now);
      filter.Q.setValueAtTime(3.5, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.5);
    } catch {}
  }

  public playGhostWhisper() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(440, this.ctx.currentTime);
      osc1.frequency.linearRampToValueAtTime(320, this.ctx.currentTime + 0.6);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(444, this.ctx.currentTime);
      osc2.frequency.linearRampToValueAtTime(316, this.ctx.currentTime + 0.6);

      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.7);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(this.ctx.currentTime + 0.7);
      osc2.stop(this.ctx.currentTime + 0.7);
    } catch {}
  }

  public playCordSnap() {
    this.playAsset('/assets/audio/sfx/cord_snap.mp3', { volume: 0.5 });
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Crisp nylon cord tension snap: sudden transient burst + resonant twang
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(820, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, this.ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.14);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.15);
    } catch {}
  }

  public playKeyDrop() {
    this.playAsset('/assets/audio/sfx/key_drop.mp3', { volume: 0.5 });
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Metallic brass key dropping on wet stone floor: initial clatter followed by smaller bounce
      const now = this.ctx.currentTime;
      const keyFrequencies = [2400, 3100, 1850];
      keyFrequencies.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);
        gain.gain.setValueAtTime(0.12, now + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.04 + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.04);
        osc.stop(now + idx * 0.04 + 0.2);
      });
    } catch {}
  }

  public playGlassBreak() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // 1. Noise burst for high-energy shattering impact
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.25);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = 'highpass';
      noiseFilter.frequency.setValueAtTime(1600, this.ctx.currentTime);
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);
      noise.start();

      // 2. Low-end heavy fracture punch
      const punchOsc = this.ctx.createOscillator();
      const punchGain = this.ctx.createGain();
      punchOsc.type = 'sawtooth';
      punchOsc.frequency.setValueAtTime(180, this.ctx.currentTime);
      punchOsc.frequency.exponentialRampToValueAtTime(35, this.ctx.currentTime + 0.2);
      punchGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      punchGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
      punchOsc.connect(punchGain);
      punchGain.connect(this.ctx.destination);
      punchOsc.start();
      punchOsc.stop(this.ctx.currentTime + 0.2);

      // 3. Sharded resonant glass spikes
      for (let i = 0; i < 6; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(2200 + i * 450 + Math.random() * 300, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(250, this.ctx.currentTime + 0.18 + i * 0.04);
        gain.gain.setValueAtTime(0.12, this.ctx.currentTime + i * 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.22 + i * 0.04);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(this.ctx.currentTime + i * 0.015);
        osc.stop(this.ctx.currentTime + 0.28 + i * 0.04);
      }
    } catch {}
  }

  public playWaterDrop() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(450, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1400, this.ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.15);
    } catch {}
  }

  public playItemLooted() {
    if (this.isMuted) return;
    this.playAsset('/assets/audio/sfx/item_looted.mp3', { volume: 0.5 });
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Triumphant item acquisition jingle - ascending major triad
      const frequencies = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      frequencies.forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + i * 0.08);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + i * 0.08 + 0.3);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(this.ctx.currentTime + i * 0.08);
        osc.stop(this.ctx.currentTime + i * 0.08 + 0.3);
      });
    } catch {}
  }

  public playScareSlam() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // 1. Audio hum immediately drops to zero right before impact
      if (this.ambientGain) {
        this.ambientGain.gain.setValueAtTime(0, this.ctx.currentTime);
      }
      if (this.rainGain) {
        this.rainGain.gain.setValueAtTime(0, this.ctx.currentTime);
      }

      // 2. High-impact terrifying slam: low-end sub bass drop (140Hz -> 24Hz)
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bassOsc.type = 'sawtooth';
      bassOsc.frequency.setValueAtTime(140, this.ctx.currentTime);
      bassOsc.frequency.exponentialRampToValueAtTime(24, this.ctx.currentTime + 0.9);

      bassGain.gain.setValueAtTime(0.45, this.ctx.currentTime);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.9);

      bassOsc.connect(bassGain);
      bassGain.connect(this.ctx.destination);
      bassOsc.start();
      bassOsc.stop(this.ctx.currentTime + 0.9);

      // 3. Piercing spectral screech / distorted harmonic spikes
      const screechOsc1 = this.ctx.createOscillator();
      const screechOsc2 = this.ctx.createOscillator();
      const screechGain = this.ctx.createGain();

      screechOsc1.type = 'sawtooth';
      screechOsc1.frequency.setValueAtTime(880, this.ctx.currentTime);
      screechOsc1.frequency.linearRampToValueAtTime(1760, this.ctx.currentTime + 0.15);
      screechOsc1.frequency.exponentialRampToValueAtTime(220, this.ctx.currentTime + 0.8);

      screechOsc2.type = 'square';
      screechOsc2.frequency.setValueAtTime(895, this.ctx.currentTime);
      screechOsc2.frequency.linearRampToValueAtTime(1820, this.ctx.currentTime + 0.15);
      screechOsc2.frequency.exponentialRampToValueAtTime(210, this.ctx.currentTime + 0.8);

      screechGain.gain.setValueAtTime(0.28, this.ctx.currentTime);
      screechGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.85);

      screechOsc1.connect(screechGain);
      screechOsc2.connect(screechGain);
      screechGain.connect(this.ctx.destination);
      screechOsc1.start();
      screechOsc2.start();
      screechOsc1.stop(this.ctx.currentTime + 0.85);
      screechOsc2.stop(this.ctx.currentTime + 0.85);

      // 4. White noise blast for violent visceral impact
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.45);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.45);
      noise.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);
      noise.start();
    } catch {}
  }

  public playLockJiggle() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Rapid metallic padlock jiggle: two quick metallic clicks
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, this.ctx.currentTime);
      osc.frequency.setValueAtTime(1200, this.ctx.currentTime + 0.05);
      osc.frequency.setValueAtTime(600, this.ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.18);
    } catch {}
  }

  public playKeyUnlock() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Satisfying brass lock mechanism click & spring retract
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'square';
      osc1.frequency.setValueAtTime(1400, this.ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(350, this.ctx.currentTime + 0.08);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(320, this.ctx.currentTime + 0.04);
      osc2.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.22);

      gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start();
      osc2.start(this.ctx.currentTime + 0.04);
      osc1.stop(this.ctx.currentTime + 0.1);
      osc2.stop(this.ctx.currentTime + 0.25);
    } catch {}
  }

  public playKeyTurn() {
    if (this.isMuted) return;
    this.playAsset('/assets/audio/sfx/key_turn.mp3', { volume: 0.5 });
    this.initCtx();
    if (!this.ctx) return;
    try {
      // Key insertion into brass cylinder & tumbler friction
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1600, this.ctx.currentTime + 0.06);
      osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.14);

      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.16);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.16);
    } catch {}
  }

  public playPadlockOpen() {
    if (this.isMuted) return;
    this.playAsset('/assets/audio/sfx/padlock_open.mp3', { volume: 0.55 });
    this.initCtx();
    if (!this.ctx) return;
    try {
      // Padlock unlatch & spring-loaded shackle snap
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'square';
      osc1.frequency.setValueAtTime(1850, this.ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(520, this.ctx.currentTime + 0.07);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(440, this.ctx.currentTime + 0.03);
      osc2.frequency.exponentialRampToValueAtTime(90, this.ctx.currentTime + 0.25);

      gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.26);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start();
      osc2.start(this.ctx.currentTime + 0.03);
      osc1.stop(this.ctx.currentTime + 0.09);
      osc2.stop(this.ctx.currentTime + 0.26);
    } catch {}
  }

  public playChainDrop() {
    if (this.isMuted) return;
    this.playAsset('/assets/audio/sfx/chain_drop.mp3', { volume: 0.55 });
    this.initCtx();
    if (!this.ctx) return;
    try {
      // Heavy iron chain links rattling, colliding, and dropping on hard ground
      const now = this.ctx.currentTime;
      const chainFreqs = [1850, 1420, 2400, 980, 720, 310, 140];
      chainFreqs.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx % 2 === 0 ? 'triangle' : 'square';
        osc.frequency.setValueAtTime(freq, now + idx * 0.05);
        gain.gain.setValueAtTime(0.18 - idx * 0.015, now + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.05 + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.05);
        osc.stop(now + idx * 0.05 + 0.2);
      });
    } catch {}
  }

  public playMetalGateSlide() {
    if (this.isMuted) return;
    this.playAsset('/assets/audio/sfx/metal_gate_slide.mp3', { volume: 0.55 });
    this.initCtx();
    if (!this.ctx) return;
    try {
      // Scissor accordion gate screech and heavy metallic rail slide
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.linearRampToValueAtTime(460, now + 0.3);
      osc.frequency.linearRampToValueAtTime(180, now + 0.7);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(800, now);
      filter.Q.setValueAtTime(3.0, now);

      gain.gain.setValueAtTime(0.05, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.85);
    } catch {}
  }

  public playMonsoonOutdoorAmbience() {
    if (this.isMuted) return;
    this.playAsset('/assets/audio/bgm/monsoon_outdoor_ambience.mp3', { loop: true, volume: 0.5 });
    this.initCtx();
    if (!this.ctx) return;
    try {
      this.playSeanceRainLoop();
    } catch {}
  }

  public playRainOutdoor() {
    this.playMonsoonOutdoorAmbience();
    this.startRainAmbient();
  }

  public playGateRattle() {
    if (this.isMuted) return;
    this.playAsset('/assets/audio/sfx/gate_rattle.mp3', { volume: 0.5 });
    this.initCtx();
    if (!this.ctx) return;
    try {
      this.playLockStuckRattle();
    } catch {}
  }

  public playFootstep() {
    if (this.isMuted) return;
    this.playAsset('/assets/audio/sfx/footstep_wet.mp3', { volume: 0.4 });
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } catch {}
  }

  public playLandingThud() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(92, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.13);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    } catch {}
  }

  public playWoodScrape() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const duration = 0.46;
      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const env = Math.sin((i / bufferSize) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(260, now);
      filter.frequency.linearRampToValueAtTime(160, now + duration);
      filter.Q.setValueAtTime(2.4, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.13, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);
    } catch {}
  }

  public playMetalCreak() {
    if (this.isMuted) return;
    this.playAsset('/assets/audio/sfx/metal_creak.mp3', { volume: 0.5 });
    this.initCtx();
    if (!this.ctx) return;
    try {
      this.playLockerCreak();
    } catch {}
  }

  public playDrip() {
    this.playWaterDrop();
  }

  public playWaterDrainRush() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const dur = 2.2;
      const sampleCount = Math.floor(this.ctx.sampleRate * dur);
      const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        const t = i / sampleCount;
        const gurgle = 0.6 + 0.4 * Math.sin(t * Math.PI * 18.0);
        data[i] = (Math.random() * 2 - 1) * gurgle;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(620, now);
      filter.frequency.exponentialRampToValueAtTime(190, now + dur);
      filter.Q.value = 1.4;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);
      noise.stop(now + dur);
    } catch {}
  }

  public playPlankWhoosh() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const dur = 0.17;
      const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(340, now);
      filter.frequency.exponentialRampToValueAtTime(115, now + dur);
      filter.Q.value = 1.2;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);
      noise.stop(now + dur);
    } catch {}
  }

  public playBladeSlashWhoosh() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const dur = 0.13;
      const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1750, now);
      filter.frequency.exponentialRampToValueAtTime(520, now + dur);
      filter.Q.value = 1.8;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      const steel = this.ctx.createOscillator();
      steel.type = 'triangle';
      steel.frequency.setValueAtTime(1400, now);
      steel.frequency.exponentialRampToValueAtTime(620, now + dur);
      const sGain = this.ctx.createGain();
      sGain.gain.setValueAtTime(0.04, now);
      sGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      steel.connect(sGain);
      sGain.connect(this.ctx.destination);
      noise.start(now);
      noise.stop(now + dur);
      steel.start(now);
      steel.stop(now + dur);
    } catch {}
  }

  public playVineSever() {
    if (this.isMuted) return;
    this.playWoodChop();
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const dur = 0.18;
      const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const snap = i < data.length * 0.35 ? 1.0 : 0.45;
        data[i] = (Math.random() * 2 - 1) * snap * (1 - i / data.length);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(980, now);
      filter.frequency.exponentialRampToValueAtTime(340, now + dur);
      filter.Q.value = 0.95;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);
      noise.stop(now + dur);
    } catch {}
  }

  public playItemCollect() {
    this.playItemPickup();
  }

  public playInventoryAdd() {
    this.playItemLooted();
  }

  public playWoodChop() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.12);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } catch {}
  }

  public playPhaseComplete() {
    if (this.isMuted) return;
    this.playAsset('/assets/audio/sfx/phase_complete.mp3', { volume: 0.6 });
    this.initCtx();
    if (!this.ctx) return;
    try {
      // Triumphant yet eerie phase completion chime / chord (D-F#-A with high overtone)
      const now = this.ctx.currentTime;
      const chord = [146.83, 220.0, 293.66, 369.99, 1174.66];
      chord.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx === 4 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 2.2);
      });
    } catch {
      this.playItemLooted();
    }
  }

  public playLockerDoorOpen() {
    this.playManagedOneShot('locker-door', '/assets/Sounds/locker_door.mp3', 0.78);
  }

  public playMetallicTumblerClick() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Crisp mechanical rotary tumbler notch click
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1600, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.04);

      gain.gain.setValueAtTime(0.22, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    } catch {}
  }

  public playHeavyLatchClank() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Deep heavy iron/brass padlock latch release & spring clank
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'square';
      osc1.frequency.setValueAtTime(180, this.ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.28);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(1100, this.ctx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(220, this.ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.35, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.32);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(this.ctx.currentTime + 0.32);
      osc2.stop(this.ctx.currentTime + 0.15);
    } catch {}
  }

  public playLockStuckRattle() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Dull heavy shackle stuck rattle
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240, this.ctx.currentTime);
      osc.frequency.setValueAtTime(160, this.ctx.currentTime + 0.06);
      osc.frequency.setValueAtTime(110, this.ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.2);
    } catch {}
  }

  public playCreepInsect() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // High-pitch skittering / crawling insect scurry
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.35);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const pulse = Math.sin(i * 0.08) > 0.4 ? 1 : 0;
        data[i] = (Math.random() * 2 - 1) * pulse * (1 - i / bufferSize);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(3200, this.ctx.currentTime);
      filter.Q.setValueAtTime(4.0, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start();
    } catch {}
  }

  public playMatchStrike() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Friction scraping noise burst followed by brief sizzle
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.25);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2400, this.ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.25);
      filter.Q.setValueAtTime(2.5, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start();
    } catch {}
  }

  public playMatchSnap() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Sharp wood snapping click & sudden fail dissipation
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1800, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch {}
  }

  public playCandleIgnite() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Soft sulfur flare whoosh and warm resonant sustain
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.4);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(600, this.ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(2200, this.ctx.currentTime + 0.15);
      filter.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.4);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.35, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4);

      // Add warm hum
      const humOsc = this.ctx.createOscillator();
      const humGain = this.ctx.createGain();
      humOsc.type = 'sine';
      humOsc.frequency.setValueAtTime(180, this.ctx.currentTime);
      humGain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      humGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      humOsc.connect(humGain);
      humGain.connect(this.ctx.destination);

      noise.start();
      humOsc.start();
      humOsc.stop(this.ctx.currentTime + 0.5);
    } catch {}
  }

  public playBellChimeReverb() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Rich, deep bronze ceremonial bell with decaying metallic harmonics
      const freqs = [440, 880, 1320, 1760, 2640];
      const gains = [0.35, 0.25, 0.15, 0.1, 0.05];

      freqs.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        const initialVol = gains[idx] || 0.1;
        gain.gain.setValueAtTime(initialVol, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 2.8);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 2.8);
      });
    } catch {}
  }

  public playSpiritManifestHiss() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Soft airy spirit chime / ethereal hiss
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.9);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, this.ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(3600, this.ctx.currentTime + 0.4);
      filter.frequency.exponentialRampToValueAtTime(700, this.ctx.currentTime + 0.9);
      filter.Q.setValueAtTime(3.5, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.9);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start();

      // High spiritual bell overtone (E6 / 1318.5Hz)
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1318.5, this.ctx.currentTime);
      oscGain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 1.2);

      osc.connect(oscGain);
      oscGain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 1.2);
    } catch {}
  }

  public playStaticGlitch() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.6);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (Math.random() > 0.3 ? 0.8 : 0.1);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(800, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.6);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start();

      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(80, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(320, this.ctx.currentTime + 0.3);
      oscGain.gain.setValueAtTime(0.18, this.ctx.currentTime);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.5);

      osc.connect(oscGain);
      oscGain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.5);
    } catch {}
  }

  public playGhostScreech() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Piercing spectral screech with distorted harmonic spikes & rapid pitch bend
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(880, this.ctx.currentTime);
      osc1.frequency.linearRampToValueAtTime(1760, this.ctx.currentTime + 0.15);
      osc1.frequency.exponentialRampToValueAtTime(220, this.ctx.currentTime + 0.8);

      osc2.type = 'square';
      osc2.frequency.setValueAtTime(895, this.ctx.currentTime);
      osc2.frequency.linearRampToValueAtTime(1820, this.ctx.currentTime + 0.15);
      osc2.frequency.exponentialRampToValueAtTime(210, this.ctx.currentTime + 0.8);

      gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.85);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(this.ctx.currentTime + 0.85);
      osc2.stop(this.ctx.currentTime + 0.85);
    } catch {}
  }

  public playMayJumpscareSting() {
    this.playManagedOneShot('may-jumpscare', '/assets/Sounds/jumpscare_may_corridor.mp3', 0.72);
  }

  public playPowerCutPop() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      // Sharp electrical breaker snap + descending filament hum
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.18);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    } catch {}
  }

  public playDoorSlam() {
    this.playManagedOneShot('door-slam', '/assets/Sounds/door_slam.mp3', 0.85);
  }

  public playEnragedRoar() {
    this.playManagedOneShot('enraged-roar', '/assets/Sounds/roar_enraged.mp3', 0.82);
  }

  public playHollowChime() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Low resonant hollow chime (164Hz -> 110Hz with eerie decay)
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(164.81, this.ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(110, this.ctx.currentTime + 1.2);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(247.23, this.ctx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(165, this.ctx.currentTime + 1.2);

      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 1.2);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(this.ctx.currentTime + 1.2);
      osc2.stop(this.ctx.currentTime + 1.2);
    } catch {}
  }

  public playEerieHum() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      // Deep ominous hum / drone with slow sine sweep
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(92.5, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(65.4, this.ctx.currentTime + 1.0);

      gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 1.0);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 1.0);
    } catch {
      this.playHollowChime();
    }
  }

  public playMayCassetteSong(onEnded?: () => void): HTMLAudioElement | null {
    this.setAmbientBed('none');
    this.setHauntTensionActive(false);
    this.stopRainAmbient();
    if (typeof Audio === 'undefined') return null;
    this.stopMayCassetteSong();
    try {
      const audio = new Audio('/assets/Songs/may_cassette_tape_song.mp3');
      audio.volume = 0.85;
      audio.muted = this.isMuted;
      if (onEnded) {
        audio.addEventListener('ended', onEnded);
      }
      void audio.play().catch((err) => {
        console.warn('Audio play error:', err);
      });
      this.mayCassetteAudio = audio;
      return audio;
    } catch {
      return null;
    }
  }

  public stopMayCassetteSong() {
    if (this.mayCassetteAudio) {
      try {
        this.mayCassetteAudio.pause();
        this.mayCassetteAudio.currentTime = 0;
      } catch {}
      this.mayCassetteAudio = null;
    }
  }
}

export const sound = new AudioEngine();
