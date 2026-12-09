import { useState, useEffect, useMemo } from 'react'
import useGameStore from '../store/gameStore'
import { soundManager } from '../utils/sounds'
import useReducedMotion from '../utils/useReducedMotion'
import ControlsHelp from './ui/ControlsHelp'
import SettingsPanel from './ui/SettingsPanel'

const BLOCK_COLORS = ['#5da832', '#8B6914', '#C0C0C0', '#FFD700', '#4AEDD9', '#50C878']

function FloatingBlock({ color, style }) {
  return (
    <div
      className="absolute w-8 h-8 rounded-sm opacity-30"
      style={{
        backgroundColor: color,
        boxShadow: `0 0 15px ${color}50`,
        ...style,
      }}
    />
  )
}

export default function WelcomeScreen({ onOpenPortfolioView }) {
  const setScreen = useGameStore((s) => s.setScreen)
  const settings = useGameStore((s) => s.settings)
  const setControlsHelpOpen = useGameStore((s) => s.setControlsHelpOpen)
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen)
  const reducedMotion = useReducedMotion()

  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)

  const floatingBlocks = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        color: BLOCK_COLORS[i % BLOCK_COLORS.length],
        style: {
          left: `${5 + ((i * 37) % 90)}%`,
          top: `${5 + ((i * 53) % 90)}%`,
          animation: reducedMotion ? 'none' : `float ${3 + (i % 4)}s ease-in-out infinite`,
          animationDelay: `${(i % 5) * 0.5}s`,
          transform: `rotate(${(i * 19) % 30 - 15}deg) scale(${0.6 + (i % 4) * 0.2})`,
        },
      })),
    [reducedMotion]
  )

  useEffect(() => {
    if (reducedMotion) {
      setProgress(100)
      setReady(true)
      return
    }
    const interval = window.setInterval(() => {
      setProgress((p) => {
        const next = p + 6 + Math.random() * 14
        if (next >= 100) {
          window.clearInterval(interval)
          window.setTimeout(() => setReady(true), 180)
          return 100
        }
        return next
      })
    }, 90)
    return () => window.clearInterval(interval)
  }, [reducedMotion])

  const handleStartGame = () => {
    soundManager.init()
    soundManager.syncSettings(settings)
    soundManager.play('open')
    if (settings.soundEnabled && settings.musicVolume > 0.01) {
      soundManager.startMusic()
    }
    setScreen('game')
  }

  const handleOpenPortfolio = () => {
    soundManager.init()
    soundManager.syncSettings(settings)
    soundManager.play('select')
    onOpenPortfolioView?.()
  }

  return (
    <div className="fixed inset-0 bg-[#121624] flex flex-col items-center justify-center z-40 overflow-y-auto px-4 py-8 select-none">
      {/* Animated background blocks */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {floatingBlocks.map((b, i) => (
          <FloatingBlock key={i} color={b.color} style={b.style} />
        ))}
      </div>

      {/* Subtle voxel grid overlay */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent, transparent 23px, rgba(93,168,50,0.35) 23px, rgba(93,168,50,0.35) 24px), repeating-linear-gradient(90deg, transparent, transparent 23px, rgba(93,168,50,0.35) 23px, rgba(93,168,50,0.35) 24px)',
        }}
      />

      {/* Main Menu Card */}
      <main className="relative z-10 text-center max-w-xl w-full bg-[#1a2030]/90 backdrop-blur-md border-4 border-t-gray-300 border-l-gray-300 border-b-gray-900 border-r-gray-900 p-6 sm:p-8 shadow-2xl">
        {/* Top block emblem row */}
        <div className="flex justify-center gap-1.5 mb-5" aria-hidden="true">
          {BLOCK_COLORS.map((c, i) => (
            <div
              key={i}
              className="w-5 h-5 sm:w-6 sm:h-6 rounded-sm animate-float"
              style={{
                backgroundColor: c,
                animationDelay: `${i * 0.14}s`,
                boxShadow: `0 2px 10px ${c}55`,
              }}
            />
          ))}
        </div>

        {/* Title */}
        <h1 className="font-pixel text-2xl sm:text-3xl md:text-4xl text-mc-green animate-pulse-glow leading-relaxed">
          KashifCraft
        </h1>
        <p className="font-pixel text-[10px] sm:text-xs text-yellow-300 mt-2 tracking-wider">
          Build My Journey
        </p>

        {/* Owner Info */}
        <div className="my-6 py-4 border-y border-gray-700/80">
          <h2 className="font-pixel text-sm sm:text-base text-white mb-2">Kashif Ahmad</h2>
          <p className="font-sans text-xs sm:text-sm text-gray-300">
            Computer Engineering Student | Developer | AI Enthusiast
          </p>
        </div>

        {/* Loading Progress Bar */}
        {!ready ? (
          <div className="w-full max-w-xs mx-auto my-6">
            <div className="mc-panel-dark h-7 p-[3px] rounded-sm">
              <div
                className="h-full rounded-sm transition-all duration-150 ease-out"
                style={{
                  width: `${Math.min(progress, 100)}%`,
                  background: 'linear-gradient(180deg, #5da832 0%, #4a8c2a 50%, #3d7522 100%)',
                }}
              />
            </div>
            <p className="font-pixel text-[8px] text-gray-400 mt-2">
              Loading 3D world... {Math.min(Math.round(progress), 100)}%
            </p>
          </div>
        ) : (
          <div className="space-y-3 animate-bounce-in">
            {/* Primary Play Button */}
            <button
              type="button"
              onClick={handleStartGame}
              className="mc-btn w-full py-3.5 text-xs sm:text-sm bg-mc-green hover:bg-green-500 text-black font-pixel shadow-lg transition-transform hover:scale-[1.02]"
            >
              ▶ Play / Explore 3D World
            </button>

            {/* Secondary Portfolio View Button */}
            <button
              type="button"
              onClick={handleOpenPortfolio}
              className="mc-btn w-full py-3 text-[10px] sm:text-xs bg-sky-700 hover:bg-sky-600 text-white font-pixel"
            >
              📄 View Professional Portfolio (2D)
            </button>

            {/* Utility Row: Controls & Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundManager.init()
                  soundManager.play('open')
                  setControlsHelpOpen(true)
                }}
                className="mc-btn py-2.5 text-[9px] sm:text-[10px] bg-gray-800 hover:bg-gray-700 text-gray-100"
              >
                🎮 Controls &amp; Guide
              </button>

              <button
                type="button"
                onClick={() => {
                  soundManager.init()
                  soundManager.play('open')
                  setSettingsOpen(true)
                }}
                className="mc-btn py-2.5 text-[9px] sm:text-[10px] bg-gray-800 hover:bg-gray-700 text-gray-100"
              >
                ⚙️ Sound &amp; Settings
              </button>
            </div>
          </div>
        )}

        {/* Quick Hint */}
        <p className="font-sans text-[11px] text-gray-400 mt-6 leading-relaxed">
          Explore the interactive 3D world with a playable character, collect crystals, or switch to the 2D portfolio anytime.
        </p>
      </main>

      {/* Main Menu Modals */}
      <ControlsHelp />
      <SettingsPanel />
    </div>
  )
}
