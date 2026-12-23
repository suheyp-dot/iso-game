/**
 * ============================================================================
 *  WEB AUDIO API SES EFEKTLERİ MOTORU (Harici ses dosyası gerektirmez)
 * ============================================================================
 */

(function () {
  const MUTE_KEY = "iso27001_sound_muted";

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = localStorage.getItem(MUTE_KEY) === "true";
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    isMuted() {
      return this.muted;
    }

    toggleMute() {
      this.muted = !this.muted;
      try {
        localStorage.setItem(MUTE_KEY, String(this.muted));
      } catch (_) {}
      if (!this.muted) {
        this.playClick();
      }
      return this.muted;
    }

    tone(freq, duration, type = "sine", volume = 0.12, delay = 0, slideTo = null) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playClick() {
      this.tone(540, 0.06, "triangle", 0.07, 0, 680);
    }

    playCorrect() {
      this.tone(523.25, 0.12, "triangle", 0.12, 0);
      this.tone(659.25, 0.12, "triangle", 0.12, 0.08);
      this.tone(783.99, 0.22, "sine", 0.14, 0.16);
    }

    playBreach() {
      this.tone(210, 0.16, "sawtooth", 0.11, 0, 145);
      this.tone(155, 0.26, "sawtooth", 0.12, 0.13, 95);
    }

    playShieldGain() {
      this.tone(587.33, 0.1, "sine", 0.11, 0);
      this.tone(880, 0.12, "sine", 0.12, 0.07);
      this.tone(1174.66, 0.28, "triangle", 0.13, 0.15);
    }

    playShieldBreak() {
      this.tone(720, 0.1, "triangle", 0.12, 0, 320);
      this.tone(420, 0.18, "sine", 0.11, 0.08, 220);
    }

    playTick(urgent = false) {
      this.tone(urgent ? 920 : 680, 0.045, "sine", urgent ? 0.08 : 0.04);
    }

    playRotate() {
      this.tone(420, 0.055, "triangle", 0.08, 0, 560);
    }

    playSpotFound() {
      this.tone(660, 0.09, "triangle", 0.11, 0);
      this.tone(990, 0.14, "sine", 0.12, 0.07);
    }

    playAlarm() {
      this.tone(740, 0.14, "sawtooth", 0.1, 0, 520);
      this.tone(740, 0.14, "sawtooth", 0.1, 0.18, 520);
      this.tone(520, 0.22, "sawtooth", 0.11, 0.36, 360);
    }

    playPuzzleSolve() {
      this.tone(523.25, 0.1, "triangle", 0.11, 0);
      this.tone(659.25, 0.1, "triangle", 0.11, 0.08);
      this.tone(783.99, 0.12, "triangle", 0.12, 0.16);
      this.tone(1046.5, 0.28, "sine", 0.14, 0.25);
    }

    playFinish(isSuccess) {
      if (isSuccess) {
        this.tone(523.25, 0.12, "triangle", 0.12, 0);
        this.tone(659.25, 0.12, "triangle", 0.12, 0.1);
        this.tone(783.99, 0.14, "triangle", 0.13, 0.2);
        this.tone(1046.5, 0.36, "sine", 0.15, 0.32);
      } else {
        this.tone(330, 0.18, "sawtooth", 0.1, 0, 280);
        this.tone(260, 0.2, "sawtooth", 0.1, 0.18, 210);
        this.tone(190, 0.35, "sawtooth", 0.11, 0.38, 120);
      }
    }
  }

  window.SoundEngine = new SoundEngine();
})();
