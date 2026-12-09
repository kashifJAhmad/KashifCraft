import React from 'react'
import useGameStore from '../../store/gameStore'
import { soundManager } from '../../utils/sounds'

export default function SoundToggle() {
  const isMuted = useGameStore((s) => s.isMuted)
  const toggleMute = useGameStore((s) => s.toggleMute)

  const handleToggle = () => {
    soundManager.init()
    const nextMuted = !isMuted
    toggleMute()
    soundManager.setMuted(nextMuted)
    if (!nextMuted) {
      soundManager.play('select')
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isMuted ? 'Unmute sound and music' : 'Mute sound and music'}
      aria-pressed={!isMuted}
      className="mc-btn flex items-center gap-2 bg-gray-800/90 hover:bg-gray-700 text-white px-2.5 sm:px-3 py-2 rounded text-xs select-none pointer-events-auto shadow-md"
      title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
    >
      <span className="text-base" aria-hidden="true">{isMuted ? '🔇' : '🔊'}</span>
      <span className="font-pixel text-[9px] hidden md:inline">
        {isMuted ? 'OFF' : 'ON'}
      </span>
    </button>
  )
}
