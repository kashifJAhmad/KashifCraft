import React, { useEffect } from 'react'
import useGameStore from '../../store/gameStore'
import { soundManager } from '../../utils/sounds'

export default function ControlsHelp() {
  const open = useGameStore((s) => s.controlsHelpOpen)
  const setOpen = useGameStore((s) => s.setControlsHelpOpen)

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
        aria-labelledby="controls-help-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88dvh] overflow-y-auto bg-[#1e222d] border-4 border-t-white border-l-white border-b-gray-900 border-r-gray-900 p-5 sm:p-6 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-700">
          <div className="flex items-center gap-2">
            <span className="text-xl" aria-hidden="true">🎮</span>
            <h2 id="controls-help-title" className="font-pixel text-sm sm:text-base text-yellow-300">
              Controls &amp; How to Play
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close controls help"
            className="mc-btn px-3 py-1.5 bg-red-800 hover:bg-red-700 text-xs"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Desktop Controls */}
          <div className="bg-black/40 p-4 rounded border border-gray-700 space-y-2.5">
            <h3 className="font-pixel text-[11px] text-emerald-400 mb-2">🖥️ Desktop Controls</h3>
            <div className="flex justify-between gap-2"><span className="text-gray-300">Move</span><kbd className="px-2 py-0.5 bg-gray-800 border border-gray-600 rounded font-mono">W A S D / Arrows</kbd></div>
            <div className="flex justify-between gap-2"><span className="text-gray-300">Jump</span><kbd className="px-2 py-0.5 bg-gray-800 border border-gray-600 rounded font-mono">Spacebar</kbd></div>
            <div className="flex justify-between gap-2"><span className="text-gray-300">Sprint / Run</span><kbd className="px-2 py-0.5 bg-gray-800 border border-gray-600 rounded font-mono">Shift</kbd></div>
            <div className="flex justify-between gap-2"><span className="text-gray-300">Interact (Nearby)</span><kbd className="px-2 py-0.5 bg-gray-800 border border-gray-600 rounded font-mono">E</kbd></div>
            <div className="flex justify-between gap-2"><span className="text-gray-300">Rotate Camera</span><kbd className="px-2 py-0.5 bg-gray-800 border border-gray-600 rounded font-mono">Left/Right Drag or Q / R</kbd></div>
            <div className="flex justify-between gap-2"><span className="text-gray-300">Zoom Camera</span><kbd className="px-2 py-0.5 bg-gray-800 border border-gray-600 rounded font-mono">Scroll Wheel</kbd></div>
            <div className="flex justify-between gap-2"><span className="text-gray-300">Select Tool / Block</span><kbd className="px-2 py-0.5 bg-gray-800 border border-gray-600 rounded font-mono">Keys 1 – 9</kbd></div>
            <div className="flex justify-between gap-2"><span className="text-gray-300">Creative Inventory</span><kbd className="px-2 py-0.5 bg-gray-800 border border-gray-600 rounded font-mono">Key I</kbd></div>
            <div className="flex justify-between gap-2"><span className="text-gray-300">Mine / Place Block</span><kbd className="px-2 py-0.5 bg-gray-800 border border-gray-600 rounded font-mono">Click in Gold Zone</kbd></div>
          </div>

          {/* Mobile Controls */}
          <div className="bg-black/40 p-4 rounded border border-gray-700 space-y-2.5">
            <h3 className="font-pixel text-[11px] text-sky-400 mb-2">📱 Mobile &amp; Touch</h3>
            <p className="text-gray-300 leading-relaxed">
              • <strong className="text-white">Virtual Joystick (Bottom-Left):</strong> Drag to walk or run in any direction relative to the camera.
            </p>
            <p className="text-gray-300 leading-relaxed">
              • <strong className="text-white">Touch Drag Sky/Ground:</strong> Swipe anywhere outside controls to orbit the camera.
            </p>
            <p className="text-gray-300 leading-relaxed">
              • <strong className="text-white">JUMP / RUN / ACT (Bottom-Right):</strong> Multitouch supported — jump while moving!
            </p>
            <p className="text-gray-300 leading-relaxed">
              • <strong className="text-white">2D Portfolio Mode:</strong> Prefer a classic resume-style view? Tap <span className="text-emerald-300">📄 2D Portfolio</span> anytime!
            </p>
          </div>
        </div>

        {/* World Objectives */}
        <div className="mt-4 bg-emerald-950/40 border border-emerald-700/70 rounded p-4 space-y-1.5 text-xs text-gray-200">
          <h3 className="font-pixel text-[10px] text-yellow-300 mb-1">🌟 Exploration Highlights</h3>
          <p>• Approach or click the 7 themed structures (About, Skills, Projects, Achievements, Education, Contact, Goals).</p>
          <p>• Talk to <strong>Aria (World Guide)</strong> near Spawn Plaza, collect <strong>8 Portfolio Crystals</strong>, and step on <strong>Checkpoint Pads</strong>.</p>
          <p>• Place blocks in the central golden <strong>Build Zone</strong> to unlock &ldquo;Build My Developer Journey&rdquo; milestones.</p>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={close}
            className="mc-btn bg-mc-green hover:bg-green-500 text-black font-pixel text-xs px-6 py-2.5"
          >
            Got It!
          </button>
        </div>
      </div>
    </div>
  )
}
