// Procedural Web Audio API + Web Speech API (Mic & Speaker Comms)

class SoundEngine {
  private ctx: AudioContext | null = null
  private musicOsc: OscillatorNode | null = null
  private musicGain: GainNode | null = null

  private ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (AudioCtx) this.ctx = new AudioCtx()
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  playRepulsor() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(920, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(160, ctx.currentTime + 0.22)
    gain.gain.setValueAtTime(0.18, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.26)
  }

  playUnibeam() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(220, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(680, ctx.currentTime + 0.15)
    osc.frequency.exponentialRampToValueAtTime(95, ctx.currentTime + 0.55)
    gain.gain.setValueAtTime(0.25, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.62)
  }

  playSuitUp() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(140, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(840, ctx.currentTime + 0.7)
    gain.gain.setValueAtTime(0.16, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.82)
  }

  playCounterHit() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'square'
    osc.frequency.setValueAtTime(180, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.28)
    gain.gain.setValueAtTime(0.24, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.32)
  }

  playMusicTrack(trackIndex: number) {
    this.stopMusic()
    if (trackIndex === 0) return
    const ctx = this.ensureContext()
    if (!ctx) return
    const freqs = [0, 110, 146.83, 196]
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freqs[trackIndex % freqs.length] || 110, ctx.currentTime)
    gain.gain.setValueAtTime(0.03, ctx.currentTime)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    this.musicOsc = osc
    this.musicGain = gain
  }

  stopMusic() {
    if (this.musicOsc) {
      try {
        this.musicOsc.stop()
        this.musicOsc.disconnect()
      } catch {}
      this.musicOsc = null
    }
    if (this.musicGain) {
      this.musicGain.disconnect()
      this.musicGain = null
    }
  }

  speakComms(text: string, lang = 'vi-VN') {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    try {
      window.speechSynthesis.cancel()
      const utter = new SpeechSynthesisUtterance(text)
      utter.lang = lang
      utter.rate = 1.04
      utter.pitch = 0.95
      window.speechSynthesis.speak(utter)
    } catch {}
  }

  startVoiceRecognition(onResult: (transcript: string) => void, onEnd: () => void) {
    if (typeof window === 'undefined') {
      onEnd()
      return null
    }
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition
    if (!SpeechRec) {
      onEnd()
      return null
    }
    const rec = new SpeechRec()
    rec.lang = 'vi-VN'
    rec.interimResults = false
    rec.maxAlternatives = 1
    rec.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript
      if (transcript) onResult(transcript)
    }
    rec.onerror = () => onEnd()
    rec.onend = () => onEnd()
    rec.start()
    return rec
  }
}

export const audioEngine = new SoundEngine()
