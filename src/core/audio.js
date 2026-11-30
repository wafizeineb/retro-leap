export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensure() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  beep(freq = 440, duration = 0.08, type = "square", volume = 0.03, slide = 0) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  seq(notes) {
    let elapsed = 0;
    for (const note of notes) {
      setTimeout(() => {
        this.beep(note.f, note.d, note.t || "square", note.v ?? 0.03, note.s || 0);
      }, elapsed * 1000);
      elapsed += note.d * 0.85;
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) this.beep(660, 0.05);
    return this.enabled;
  }
}
