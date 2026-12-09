class SoundManager {
  constructor() {
    this.ctx = null
    this.muted = false
    this.sfxVolume = 0.65
    this.musicVolume = 0.25
    this.musicTimer = null
    this.musicPlaying = false
    this.noteIndex = 0
    this.unlocked = false
  }

  init() {
    if (typeof window === 'undefined') return
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx()
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    this.unlocked = true
  }

  syncSettings(settings) {
    if (!settings) return
    this.muted = !settings.soundEnabled
    this.sfxVolume = typeof settings.sfxVolume === 'number' ? settings.sfxVolume : 0.65
    this.musicVolume = typeof settings.musicVolume === 'number' ? settings.musicVolume : 0.25

    if (this.muted || this.musicVolume <= 0.01) {
      this.stopMusic()
    } else if (this.unlocked && !this.musicPlaying) {
      this.startMusic()
    }
  }

  setMuted(val) {
    this.muted = val
    if (val) {
      this.stopMusic()
    } else if (this.unlocked && this.musicVolume > 0.01) {
      this.startMusic()
    }
  }

  startMusic() {
    if (this.muted || this.musicVolume <= 0.01 || this.musicPlaying || !this.unlocked) return
    this.init()
    if (!this.ctx) return

    this.musicPlaying = true
    // Gentle C-major pentatonic ambient chord progression (original procedural pad)
    const sequence = [
      [261.63, 329.63, 392.0], // C major
      [220.0, 261.63, 329.63], // A minor
      [174.61, 220.0, 261.63], // F major
      [196.0, 246.94, 293.66], // G major
    ]

    const playNextPad = () => {
      if (!this.musicPlaying || this.muted || this.musicVolume <= 0.01 || !this.ctx) return
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
      try {
        const chord = sequence[this.noteIndex % sequence.length]
        this.noteIndex += 1
        const t = this.ctx.currentTime
        const vol = Math.min(0.08, this.musicVolume * 0.06)

        chord.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator()
          const gain = this.ctx.createGain()
          osc.type = idx === 0 ? 'sine' : 'triangle'
          osc.frequency.setValueAtTime(freq, t)

          gain.gain.setValueAtTime(0.0001, t)
          gain.gain.linearRampToValueAtTime(vol / chord.length, t + 1.0)
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.8)

          osc.connect(gain)
          gain.connect(this.ctx.destination)
          osc.start(t)
          osc.stop(t + 3.9)
        })
      } catch {
        // Ignore audio scheduling errors
      }
    }

    playNextPad()
    this.musicTimer = window.setInterval(playNextPad, 4000)
  }

  stopMusic() {
    this.musicPlaying = false
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer)
      this.musicTimer = null
    }
  }

  play(type) {
    if (this.muted || this.sfxVolume <= 0.01) return
    if (!this.unlocked) return // Never autoplay before user gesture
    if (!this.ctx) this.init()
    if (!this.ctx) return

    try {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.connect(gain)
      gain.connect(this.ctx.destination)
      const t = this.ctx.currentTime
      const v = this.sfxVolume

      switch (type) {
        case 'break': {
          osc.type = 'square'
          osc.frequency.setValueAtTime(200, t)
          osc.frequency.exponentialRampToValueAtTime(80, t + 0.15)
          gain.gain.setValueAtTime(0.22 * v, t)
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15)
          osc.start(t)
          osc.stop(t + 0.15)
          break
        }
        case 'place': {
          osc.type = 'square'
          osc.frequency.setValueAtTime(300, t)
          osc.frequency.exponentialRampToValueAtTime(500, t + 0.08)
          gain.gain.setValueAtTime(0.18 * v, t)
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08)
          osc.start(t)
          osc.stop(t + 0.08)
          break
        }
        case 'crack': {
          osc.type = 'sawtooth'
          osc.frequency.setValueAtTime(150, t)
          osc.frequency.exponentialRampToValueAtTime(100, t + 0.06)
          gain.gain.setValueAtTime(0.13 * v, t)
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06)
          osc.start(t)
          osc.stop(t + 0.06)
          break
        }
        case 'discover':
        case 'collect': {
          osc.type = 'sine'
          osc.frequency.setValueAtTime(523.25, t)
          osc.frequency.setValueAtTime(659.25, t + 0.09)
          osc.frequency.setValueAtTime(783.99, t + 0.18)
          gain.gain.setValueAtTime(0.2 * v, t)
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4)
          osc.start(t)
          osc.stop(t + 0.4)

          const o2 = this.ctx.createOscillator()
          const g2 = this.ctx.createGain()
          o2.connect(g2)
          g2.connect(this.ctx.destination)
          o2.type = 'sine'
          o2.frequency.setValueAtTime(783.99, t + 0.09)
          o2.frequency.setValueAtTime(1046.5, t + 0.22)
          g2.gain.setValueAtTime(0.11 * v, t + 0.09)
          g2.gain.exponentialRampToValueAtTime(0.001, t + 0.48)
          o2.start(t + 0.09)
          o2.stop(t + 0.48)
          break
        }
        case 'checkpoint': {
          osc.type = 'triangle'
          osc.frequency.setValueAtTime(440, t)
          osc.frequency.setValueAtTime(554.37, t + 0.08)
          osc.frequency.setValueAtTime(659.25, t + 0.16)
          osc.frequency.setValueAtTime(880, t + 0.24)
          gain.gain.setValueAtTime(0.18 * v, t)
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45)
          osc.start(t)
          osc.stop(t + 0.45)
          break
        }
        case 'jump': {
          osc.type = 'sine'
          osc.frequency.setValueAtTime(210, t)
          osc.frequency.exponentialRampToValueAtTime(420, t + 0.12)
          gain.gain.setValueAtTime(0.14 * v, t)
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13)
          osc.start(t)
          osc.stop(t + 0.13)
          break
        }
        case 'step': {
          osc.type = 'triangle'
          osc.frequency.setValueAtTime(95 + Math.random() * 25, t)
          osc.frequency.exponentialRampToValueAtTime(55, t + 0.045)
          gain.gain.setValueAtTime(0.06 * v, t)
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05)
          osc.start(t)
          osc.stop(t + 0.05)
          break
        }
        case 'npc': {
          osc.type = 'sine'
          osc.frequency.setValueAtTime(480, t)
          osc.frequency.setValueAtTime(620, t + 0.06)
          gain.gain.setValueAtTime(0.12 * v, t)
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14)
          osc.start(t)
          osc.stop(t + 0.14)
          break
        }
        case 'open': {
          osc.type = 'triangle'
          osc.frequency.setValueAtTime(250, t)
          osc.frequency.exponentialRampToValueAtTime(400, t + 0.1)
          gain.gain.setValueAtTime(0.14 * v, t)
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12)
          osc.start(t)
          osc.stop(t + 0.12)
          break
        }
        case 'close': {
          osc.type = 'triangle'
          osc.frequency.setValueAtTime(400, t)
          osc.frequency.exponentialRampToValueAtTime(200, t + 0.1)
          gain.gain.setValueAtTime(0.14 * v, t)
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12)
          osc.start(t)
          osc.stop(t + 0.12)
          break
        }
        case 'select': {
          osc.type = 'square'
          osc.frequency.setValueAtTime(600, t)
          gain.gain.setValueAtTime(0.08 * v, t)
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04)
          osc.start(t)
          osc.stop(t + 0.04)
          break
        }
        default:
          osc.disconnect()
          gain.disconnect()
          return
      }
    } catch {
      // Sound is non-critical — fail silently
    }
  }
}

export const soundManager = new SoundManager()
