class AudioSystem {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;
  private noise: AudioBuffer | null = null;
  private lastShotAt = new Map<string, number>();

  constructor() {
    // AudioContext will be initialized on first user interaction
  }

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private ready(): AudioContext | null {
    if (!this.enabled) return null;
    this.initCtx();
    return this.ctx;
  }

  private noiseBuffer(ctx: AudioContext): AudioBuffer {
    if (!this.noise) {
      const size = Math.floor(ctx.sampleRate * 1.2);
      const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;
      this.noise = buffer;
    }
    return this.noise;
  }

  private tone(
    ctx: AudioContext,
    type: OscillatorType,
    from: number,
    to: number,
    dur: number,
    vol: number,
    delay = 0
  ) {
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(18, to), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  private burst(
    ctx: AudioContext,
    filterType: BiquadFilterType,
    from: number,
    to: number,
    dur: number,
    vol: number,
    delay = 0
  ) {
    const t0 = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(from, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(30, to), t0 + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t0);
    src.stop(t0 + dur + 0.03);
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  /** Distinct report per weapon family. Unknown types fall back to the pistol crack. */
  public playShot(unitType: string) {
    const ctx = this.ready();
    if (!ctx) return;

    let family: string = 'pistol';
    let throttle = 45;
    switch (unitType) {
      case 'patrol_officer':
        family = 'rifle';
        throttle = 60;
        break;
      case 'shotgun_officer':
        family = 'shotgun';
        throttle = 110;
        break;
      case 'heavy_gunner':
        family = 'heavy';
        throttle = 40;
        break;
      case 'apc_gunner':
      case 'sentry_gunner':
        family = 'heavy';
        throttle = 70;
        break;
      case 'swat_sniper':
        family = 'sniper';
        throttle = 240;
        break;
      case 'railgun_marksman':
        family = 'rail';
        throttle = 220;
        break;
      case 'laser_cannon':
        family = 'laser';
        throttle = 90;
        break;
      case 'taser_officer':
        family = 'taser';
        throttle = 160;
        break;
      case 'cryo_enforcer':
        family = 'cryo';
        throttle = 100;
        break;
      case 'grenade_launcher':
      case 'mortar_operator':
      case 'flashbang_trooper':
        family = 'launcher';
        throttle = 260;
        break;
      case 'incendiary_trooper':
        family = 'flamer';
        throttle = 120;
        break;
      case 'dual_wielder':
        family = 'dual';
        throttle = 50;
        break;
    }

    const now = performance.now();
    const last = this.lastShotAt.get(family) ?? 0;
    if (now - last < throttle) return;
    this.lastShotAt.set(family, now);

    try {
      switch (family) {
        case 'pistol':
          this.tone(ctx, 'sawtooth', 220, 40, 0.1, 0.3);
          break;
        case 'dual':
          this.tone(ctx, 'sawtooth', 240, 55, 0.08, 0.24);
          this.tone(ctx, 'square', 180, 45, 0.07, 0.1, 0.05);
          break;
        case 'rifle':
          this.tone(ctx, 'square', 300, 70, 0.085, 0.18);
          this.burst(ctx, 'highpass', 900, 300, 0.06, 0.12);
          break;
        case 'shotgun':
          this.burst(ctx, 'lowpass', 1600, 180, 0.22, 0.38);
          this.tone(ctx, 'triangle', 140, 50, 0.16, 0.22);
          break;
        case 'heavy':
          this.tone(ctx, 'square', 110, 40, 0.09, 0.3);
          this.burst(ctx, 'lowpass', 700, 120, 0.12, 0.2);
          break;
        case 'sniper':
          this.burst(ctx, 'highpass', 2000, 400, 0.18, 0.3);
          this.tone(ctx, 'sawtooth', 420, 55, 0.24, 0.28);
          break;
        case 'rail':
          this.tone(ctx, 'sine', 1300, 110, 0.26, 0.22);
          this.tone(ctx, 'square', 650, 80, 0.2, 0.08);
          break;
        case 'laser':
          this.tone(ctx, 'sine', 950, 280, 0.16, 0.2);
          this.tone(ctx, 'triangle', 1900, 1000, 0.12, 0.05);
          break;
        case 'taser':
          for (let i = 0; i < 4; i++) {
            this.tone(ctx, 'square', 78, 52, 0.045, 0.16, i * 0.06);
          }
          break;
        case 'cryo':
          this.tone(ctx, 'sine', 1500, 700, 0.14, 0.16);
          this.burst(ctx, 'highpass', 3000, 1200, 0.12, 0.1);
          break;
        case 'flamer':
          this.burst(ctx, 'lowpass', 900, 260, 0.24, 0.24);
          this.burst(ctx, 'bandpass', 500, 200, 0.2, 0.1, 0.04);
          break;
        case 'launcher':
          this.tone(ctx, 'sine', 95, 40, 0.2, 0.32);
          this.burst(ctx, 'lowpass', 500, 90, 0.16, 0.22);
          break;
      }
    } catch {
      // Ignore audio errors
    }
  }

  /** Distinct blast per explosive device; unknown kinds use the standard grenade. */
  public playBomb(kind: string) {
    const ctx = this.ready();
    if (!ctx) return;

    try {
      switch (kind) {
        case 'flashbang':
          this.burst(ctx, 'highpass', 1800, 700, 0.28, 0.4);
          this.tone(ctx, 'sine', 2400, 1150, 0.42, 0.06);
          break;
        case 'incendiary':
          this.burst(ctx, 'lowpass', 700, 120, 0.55, 0.4);
          this.burst(ctx, 'bandpass', 900, 380, 0.07, 0.16, 0.12);
          this.burst(ctx, 'bandpass', 760, 300, 0.06, 0.14, 0.23);
          this.burst(ctx, 'bandpass', 620, 260, 0.05, 0.12, 0.35);
          break;
        case 'mortar':
          this.burst(ctx, 'lowpass', 240, 40, 0.65, 0.55);
          this.tone(ctx, 'sine', 60, 24, 0.45, 0.35);
          break;
        case 'drone':
          this.tone(ctx, 'square', 880, 220, 0.28, 0.06);
          this.burst(ctx, 'lowpass', 400, 60, 0.35, 0.4, 0.22);
          break;
        case 'bomb_squad':
          this.burst(ctx, 'lowpass', 380, 70, 0.34, 0.4);
          this.tone(ctx, 'triangle', 120, 45, 0.2, 0.2);
          break;
        case 'c4':
          this.burst(ctx, 'lowpass', 480, 35, 0.6, 0.6);
          this.tone(ctx, 'sine', 55, 20, 0.5, 0.4);
          break;
        case 'breach':
          this.burst(ctx, 'lowpass', 140, 30, 0.9, 0.45);
          this.tone(ctx, 'sine', 70, 24, 0.8, 0.35);
          break;
        case 'grenade':
        default:
          this.burst(ctx, 'lowpass', 320, 50, 0.4, 0.5);
          this.tone(ctx, 'sine', 85, 30, 0.3, 0.25);
          break;
      }
    } catch {
      // Ignore
    }
  }

  public playCash() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, this.ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, this.ctx.currentTime + 0.08); // A5

      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.25);
    } catch {
      // Ignore
    }
  }

  public playPlace() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(300, this.ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    } catch {
      // Ignore
    }
  }

  public playFanfare() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const startTime = this.ctx.currentTime + idx * 0.15;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.25, startTime);
        gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.3);
      });
    } catch {
      // Ignore
    }
  }
}

export const audio = new AudioSystem();
