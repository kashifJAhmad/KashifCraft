import React, { useEffect, useState } from 'react'
import useGameStore from '../../store/gameStore'
import { BLOCK_TYPES, PICKAXE_TOOL } from '../../data/blockTypes'
import { soundManager } from '../../utils/sounds'

export default function CreativeInventoryModal() {
  const open = useGameStore((s) => s.creativeInventoryOpen)
  const setOpen = useGameStore((s) => s.setCreativeInventoryOpen)
  const hotbar = useGameStore((s) => s.hotbar)
  const selectedSlot = useGameStore((s) => s.selectedSlot)
  const setSelectedSlot = useGameStore((s) => s.setSelectedSlot)
  const assignHotbarBlock = useGameStore((s) => s.assignHotbarBlock)
  const discoveredJourney = useGameStore((s) => s.discoveredJourney)

  const [targetSlot, setTargetSlot] = useState(selectedSlot > 0 ? selectedSlot : 7)

  useEffect(() => {
    if (selectedSlot > 0) setTargetSlot(selectedSlot)
  }, [selectedSlot])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape' || e.code === 'KeyI') {
        e.preventDefault()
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
        aria-labelledby="creative-inv-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88dvh] overflow-y-auto bg-[#2a2d36] border-4 border-t-white border-l-white border-b-gray-900 border-r-gray-900 p-5 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-700">
          <div className="flex items-center gap-2">
            <span className="text-xl" aria-hidden="true">🎒</span>
            <h2 id="creative-inv-title" className="font-pixel text-sm sm:text-base text-yellow-300">
              Creative Inventory
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close creative inventory"
            className="mc-btn px-3 py-1.5 bg-red-800 hover:bg-red-700 text-xs"
          >
            ✕
          </button>
        </div>

        {/* Essential Tools */}
        <div className="mb-4">
          <h3 className="font-pixel text-[10px] text-cyan-300 mb-2">Essential Tools</h3>
          <button
            type="button"
            onClick={() => {
              soundManager.play('select')
              setSelectedSlot(0)
              setOpen(false)
            }}
            className="flex items-center gap-3 w-full sm:w-auto bg-slate-800 hover:bg-slate-700 border-2 border-cyan-400/70 rounded p-3 text-left"
          >
            <span className="text-2xl">{PICKAXE_TOOL.emoji}</span>
            <div>
              <div className="font-pixel text-[10px] text-yellow-300">
                {PICKAXE_TOOL.name} (Slot 1)
              </div>
              <div className="text-xs text-gray-300 mt-0.5">
                Equip in hand to swing and mine placed blocks immediately.
              </div>
            </div>
          </button>
        </div>

        {/* Choose Target Hotbar Slot (2-9) */}
        <div className="mb-3">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
            <h3 className="font-pixel text-[10px] text-emerald-300">
              All Blocks (Assigning to Hotbar Slot #{targetSlot + 1})
            </h3>
            <div className="flex items-center gap-1">
              {hotbar.slice(1).map((_, idx) => {
                const slotNum = idx + 1
                return (
                  <button
                    key={slotNum}
                    type="button"
                    onClick={() => setTargetSlot(slotNum)}
                    className={`px-2 py-1 font-pixel text-[8px] rounded border ${
                      targetSlot === slotNum
                        ? 'bg-yellow-400 text-black border-white'
                        : 'bg-gray-800 text-gray-300 border-gray-600'
                    }`}
                  >
                    {slotNum + 1}
                  </button>
                )
              })}
            </div>
          </div>

          {/* All Placeable Blocks Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {BLOCK_TYPES.map((block, blockIdx) => {
              const unlocked = block.isJourney && discoveredJourney[block.id]
              return (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => {
                    soundManager.play('select')
                    assignHotbarBlock(targetSlot, blockIdx)
                    setOpen(false)
                  }}
                  className="flex items-center gap-2.5 p-2.5 rounded bg-black/40 hover:bg-black/65 border border-gray-600 hover:border-yellow-300 text-left transition-colors"
                >
                  <div
                    className="w-9 h-9 rounded-sm border border-white/40 flex items-center justify-center text-lg shrink-0"
                    style={{ backgroundColor: block.color }}
                  >
                    {block.emoji}
                  </div>
                  <div className="min-w-0">
                    <div className="font-pixel text-[9px] text-white truncate">
                      {block.name} {unlocked ? '★' : ''}
                    </div>
                    <div className="text-[11px] text-gray-400 truncate">
                      {block.isJourney ? `Journey: ${block.journeyLabel}` : block.journeyLabel}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
