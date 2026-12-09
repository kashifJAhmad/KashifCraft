import React, { useEffect } from 'react'
import useGameStore from '../../store/gameStore'
import { NPC_GUIDE } from '../../data/worldData'
import { soundManager } from '../../utils/sounds'

export default function DialogueBox({ onOpenPortfolioView }) {
  const open = useGameStore((s) => s.dialogueOpen)
  const step = useGameStore((s) => s.dialogueStep)
  const nextDialogueStep = useGameStore((s) => s.nextDialogueStep)
  const closeDialogue = useGameStore((s) => s.closeDialogue)

  const lines = NPC_GUIDE.dialogue

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        soundManager.play('close')
        closeDialogue()
      } else if (e.key === 'Enter' || e.key === ' ' || e.key.toLowerCase() === 'e') {
        e.preventDefault()
        soundManager.play('npc')
        nextDialogueStep(lines.length)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, lines.length, nextDialogueStep, closeDialogue])

  if (!open) return null

  const current = lines[step] || lines[0]
  const isLast = step + 1 >= lines.length

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:p-8 bg-black/40 pointer-events-auto animate-fade-in"
      onClick={() => {
        soundManager.play('close')
        closeDialogue()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="NPC Guide Dialogue"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-[#1a2232]/95 border-4 border-t-emerald-300 border-l-emerald-300 border-b-emerald-950 border-r-emerald-950 p-4 sm:p-5 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="px-2 py-1 rounded bg-emerald-600 text-black font-pixel text-[9px]">
              🧭 {current.speaker}
            </span>
            <span className="font-mono text-[11px] text-gray-400">
              {step + 1} / {lines.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              soundManager.play('close')
              closeDialogue()
            }}
            aria-label="Close dialogue"
            className="mc-btn px-2.5 py-1 bg-red-800 hover:bg-red-700 text-[10px]"
          >
            ✕
          </button>
        </div>

        <p className="text-sm sm:text-base text-gray-100 leading-relaxed min-h-[3.2rem]">
          {current.text}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-gray-700">
          <button
            type="button"
            onClick={() => {
              closeDialogue()
              onOpenPortfolioView?.()
            }}
            className="mc-btn bg-gray-800 hover:bg-gray-700 text-[9px] px-3 py-2"
          >
            📄 View 2D Portfolio
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.play('npc')
              nextDialogueStep(lines.length)
            }}
            className="mc-btn bg-emerald-500 hover:bg-emerald-400 text-black font-pixel text-[10px] px-5 py-2"
          >
            {isLast ? 'Finish Tour ✓' : 'Next ▶'}
          </button>
        </div>
      </div>
    </div>
  )
}
