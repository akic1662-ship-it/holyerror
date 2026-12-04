/**
 * RITUAL AUDIO — subtle Web Audio API electronic mass synthesizer
 * ------------------------------------------------------------------
 * Purely procedural (no external audio assets), sandbox-safe, and
 * optional (never throws if AudioContext is blocked or muted).
 */
class RitualAudio {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private osc1: OscillatorNode | null = null
  private osc2: OscillatorNode | null = null
  private filter: BiquadFilterNode | null = null

  start(calm: boolean) {
    this.stop()
    if (calm) return
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AC) return
      const ctx = new AC()
      const master = ctx.createGain()
      master.gain.setValueAtTime(0.001, ctx.currentTime)
      master.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.8)

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(180, ctx.currentTime)

      const osc1 = ctx.createOscillator()
      osc1.type = 'sawtooth'
      osc1.frequency.setValueAtTime(55, ctx.currentTime) // A1 liturgical drone

      const osc2 = ctx.createOscillator()
      osc2.type = 'sine'
      osc2.frequency.setValueAtTime(110.5, ctx.currentTime) // slight detune

      osc1.connect(filter)
      osc2.connect(filter)
      filter.connect(master)
      master.connect(ctx.destination)

      osc1.start()
      osc2.start()

      this.ctx = ctx
      this.master = master
      this.osc1 = osc1
      this.osc2 = osc2
      this.filter = filter
    } catch {
      /* ignore autoplay / sandbox restrictions */
    }
  }

  onPhase(phase: string) {
    if (!this.ctx || !this.filter || !this.master || !this.osc1) return
    try {
      const t = this.ctx.currentTime
      switch (phase) {
        case 'LITURGY_BOOT':
          this.filter.frequency.exponentialRampToValueAtTime(200, t + 0.5)
          break
        case 'RECURSIVE_DEVOTION':
          this.filter.frequency.exponentialRampToValueAtTime(420, t + 1.2)
          break
        case 'SACRED_COLOR_CORRUPTION':
          this.filter.frequency.exponentialRampToValueAtTime(900, t + 0.6)
          this.osc1.frequency.exponentialRampToValueAtTime(65.4, t + 0.6)
          break
        case 'ICON_WORSHIP':
          this.filter.frequency.exponentialRampToValueAtTime(640, t + 0.8)
          break
        case 'TOTAL_POSSESSION':
          this.filter.frequency.exponentialRampToValueAtTime(1400, t + 1.0)
          this.master.gain.exponentialRampToValueAtTime(0.11, t + 0.8)
          break
        case 'BLACKOUT_MASS':
          this.filter.frequency.exponentialRampToValueAtTime(110, t + 0.25)
          this.osc1.frequency.exponentialRampToValueAtTime(49, t + 0.3)
          this.master.gain.exponentialRampToValueAtTime(0.05, t + 0.3)
          break
        case 'HOLY_REVELATION':
          this.chime()
          this.master.gain.exponentialRampToValueAtTime(0.001, t + 2.2)
          break
      }
    } catch {
      /* ignore */
    }
  }

  private chime() {
    if (!this.ctx) return
    const t = this.ctx.currentTime
    for (const freq of [440, 554.37, 659.25, 880]) {
      const o = this.ctx.createOscillator()
      const g = this.ctx.createGain()
      o.type = 'triangle'
      o.frequency.setValueAtTime(freq, t)
      g.gain.setValueAtTime(0.035, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.0)
      o.connect(g)
      g.connect(this.ctx.destination)
      o.start(t)
      o.stop(t + 2.05)
    }
  }

  stop() {
    try {
      this.osc1?.stop()
      this.osc2?.stop()
      this.ctx?.close()
    } catch {
      /* ignore */
    }
    this.ctx = null
    this.master = null
    this.osc1 = null
    this.osc2 = null
    this.filter = null
  }
}

export const ritualAudio = new RitualAudio()
