class SoundSynth {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureCtx();
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.06,
    delay = 0
  ) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  public playHit(crit = false) {
    if (crit) {
      this.tone(520, 140, 0.12, 'sawtooth', 0.09);
      this.tone(980, 620, 0.08, 'triangle', 0.07, 0.02);
    } else {
      this.tone(260 + Math.random() * 60, 90, 0.07, 'square', 0.045);
    }
  }

  public playSlash() {
    this.tone(420, 130, 0.09, 'sawtooth', 0.045);
  }

  public playArrow() {
    this.tone(680, 260, 0.08, 'triangle', 0.05);
  }

  public playSpell() {
    this.tone(480, 920, 0.14, 'sine', 0.06);
    this.tone(320, 640, 0.12, 'triangle', 0.04, 0.03);
  }

  public playExplosion() {
    this.tone(150, 38, 0.24, 'sawtooth', 0.1);
    this.tone(95, 30, 0.28, 'square', 0.06, 0.02);
  }

  public playJump() {
    this.tone(220, 480, 0.11, 'triangle', 0.045);
  }

  public playCoin() {
    this.tone(980, 1320, 0.07, 'sine', 0.04);
  }

  public playLoot() {
    this.tone(660, 990, 0.09, 'triangle', 0.055);
    this.tone(990, 1320, 0.11, 'sine', 0.05, 0.06);
  }

  public playPortal() {
    this.tone(140, 320, 0.35, 'sawtooth', 0.045);
  }

  public playHurt() {
    this.tone(180, 72, 0.14, 'sawtooth', 0.075);
  }

  public playLevelUp() {
    this.tone(440, 440, 0.1, 'triangle', 0.07, 0);
    this.tone(554, 554, 0.1, 'triangle', 0.07, 0.09);
    this.tone(659, 659, 0.1, 'triangle', 0.07, 0.18);
    this.tone(880, 880, 0.25, 'triangle', 0.08, 0.27);
  }

  public playSmith(success: boolean) {
    if (success) {
      this.tone(1200, 620, 0.1, 'square', 0.06, 0);
      this.tone(880, 1480, 0.18, 'triangle', 0.07, 0.09);
    } else {
      this.tone(280, 110, 0.22, 'sawtooth', 0.06);
    }
  }
}

export const sfx = new SoundSynth();
