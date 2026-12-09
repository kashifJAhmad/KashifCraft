import React, { useEffect } from 'react'
import useGameStore from '../../store/gameStore'
import { soundManager } from '../../utils/sounds'

export default function SettingsPanel() {
  const open = useGameStore((s) => s.settingsOpen)
  const setOpen = useGameStore((s) => s.setSettingsOpen)
  const settings = useGameStore((s) => s.settings)
  const updateSettings = useGameStore((s) => s.updateSettings)
  const resetSettings = useGameStore((s) => s.resetSettings)

  useEffect(() => {
    soundManager.syncSettings(settings)
  }, [settings])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        soundManager.play('close')
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  if (!open) return null

  const close = () => {
    soundManager.play('close')
    setOpen(false)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm pointer-events-auto animate-fade-in"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[88dvh] overflow-y-auto bg-[#1e222d] border-4 border-t-white border-l-white border-b-gray-900 border-r-gray-900 p-5 sm:p-6 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-700">
          <div className="flex items-center gap-2">
            <span className="text-xl" aria-hidden="true">⚙️</span>
            <h2 id="settings-title" className="font-pixel text-sm sm:text-base text-yellow-300">
              Game Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close settings"
            className="mc-btn px-3 py-1.5 bg-red-800 hover:bg-red-700 text-xs"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4 text-xs">
          {/* Audio Toggle */}
          <div className="flex items-center justify-between bg-black/35 p-3 rounded border border-gray-700">
            <div>
              <div className="font-pixel text-[10px] text-white">Sound &amp; Audio</div>
              <div className="text-[11px] text-gray-400">Master mute for music &amp; SFX</div>
            </div>
            <button
              type="button"
              onClick={() => {
                soundManager.init()
                updateSettings({ soundEnabled: !settings.soundEnabled })
              }}
              aria-pressed={settings.soundEnabled}
              className={`mc-btn px-3 py-1.5 text-[10px] ${
                settings.soundEnabled ? 'bg-mc-green text-black' : 'bg-gray-700 text-gray-300'
              }`}
            >
              {settings.soundEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Music & SFX Volumes */}
          <div className="bg-black/35 p-3 rounded border border-gray-700 space-y-3">
            <label className="block">
              <div className="flex justify-between mb-1">
                <span className="font-pixel text-[9px] text-gray-200">Ambient Music Volume</span>
                <span className="font-mono text-yellow-300">{Math.round(settings.musicVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.musicVolume}
                onChange={(e) => {
                  soundManager.init()
                  updateSettings({ musicVolume: parseFloat(e.target.value) })
                }}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </label>

            <label className="block">
              <div className="flex justify-between mb-1">
                <span className="font-pixel text-[9px] text-gray-200">Sound Effects Volume</span>
                <span className="font-mono text-yellow-300">{Math.round(settings.sfxVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.sfxVolume}
                onChange={(e) => {
                  soundManager.init()
                  updateSettings({ sfxVolume: parseFloat(e.target.value) })
                }}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </label>
          </div>

          {/* Graphics Quality */}
          <div className="bg-black/35 p-3 rounded border border-gray-700">
            <div className="font-pixel text-[10px] text-white mb-2">Graphics Quality</div>
            <div className="grid grid-cols-3 gap-2">
              {['low', 'medium', 'high'].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    soundManager.play('select')
                    updateSettings({ graphicsQuality: q })
                  }}
                  aria-pressed={settings.graphicsQuality === q}
                  className={`mc-btn py-2 text-[9px] uppercase ${
                    settings.graphicsQuality === q
                      ? 'bg-sky-500 text-black border-white'
                      : 'bg-gray-800 text-gray-300'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Day / Night Mode */}
          <div className="bg-black/35 p-3 rounded border border-gray-700">
            <div className="font-pixel text-[10px] text-white mb-2">Environment Time</div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'day', label: '☀️ Day' },
                { id: 'night', label: '🌙 Night' },
                { id: 'auto', label: '🔄 Auto' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    soundManager.play('select')
                    updateSettings({ dayNightMode: m.id })
                  }}
                  aria-pressed={settings.dayNightMode === m.id}
                  className={`mc-btn py-2 text-[9px] ${
                    settings.dayNightMode === m.id
                      ? 'bg-amber-400 text-black border-white'
                      : 'bg-gray-800 text-gray-300'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Camera & Mouse Sensitivity */}
          <div className="bg-black/35 p-3 rounded border border-gray-700 space-y-3">
            <label className="block">
              <div className="flex justify-between mb-1">
                <span className="font-pixel text-[9px] text-gray-200">Camera Sensitivity</span>
                <span className="font-mono text-yellow-300">{settings.cameraSensitivity.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.4"
                max="2.0"
                step="0.1"
                value={settings.cameraSensitivity}
                onChange={(e) => updateSettings({ cameraSensitivity: parseFloat(e.target.value) })}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </label>

            <label className="block">
              <div className="flex justify-between mb-1">
                <span className="font-pixel text-[9px] text-gray-200">Mouse / Touch Sensitivity</span>
                <span className="font-mono text-yellow-300">{settings.mouseSensitivity.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.4"
                max="2.0"
                step="0.1"
                value={settings.mouseSensitivity}
                onChange={(e) => updateSettings({ mouseSensitivity: parseFloat(e.target.value) })}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </label>
          </div>

          {/* Toggles: Show Controls & Reduced Motion */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => updateSettings({ showControls: !settings.showControls })}
              aria-pressed={settings.showControls}
              className="flex items-center justify-between bg-black/35 p-3 rounded border border-gray-700 hover:border-gray-500"
            >
              <span className="font-pixel text-[8px]">On-Screen Pad</span>
              <span className={settings.showControls ? 'text-emerald-400 font-pixel text-[8px]' : 'text-gray-400 font-pixel text-[8px]'}>
                {settings.showControls ? 'SHOWN' : 'HIDDEN'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => updateSettings({ reducedMotion: !settings.reducedMotion })}
              aria-pressed={settings.reducedMotion}
              className="flex items-center justify-between bg-black/35 p-3 rounded border border-gray-700 hover:border-gray-500"
            >
              <span className="font-pixel text-[8px]">Reduced Motion</span>
              <span className={settings.reducedMotion ? 'text-emerald-400 font-pixel text-[8px]' : 'text-gray-400 font-pixel text-[8px]'}>
                {settings.reducedMotion ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>
        </div>

        <div className="mt-5 pt-3 border-t border-gray-700 flex justify-between items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundManager.play('select')
              resetSettings()
            }}
            className="mc-btn bg-gray-700 hover:bg-gray-600 text-[9px] px-3 py-2"
          >
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={close}
            className="mc-btn bg-mc-green hover:bg-green-500 text-black text-[10px] px-5 py-2"
          >
            Save &amp; Close
          </button>
        </div>
      </div>
    </div>
  )
}
