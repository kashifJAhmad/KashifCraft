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
        className="w-full max-w-4xl max-h-[90dvh] overflow-y-auto bg-[#202630] border-4 border-t-white border-l-white border-b-gray-900 border-r-gray-900 p-5 sm:p-6 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-700">
          <div className="flex items-center gap-2">
            <span className="text-xl" aria-hidden="true">🎒</span>
            <h2 id="creative-inv-title" className="font-pixel text-sm sm:text-lg text-yellow-200">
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
          <h3 className="font-pixel text-xs text-cyan-200 mb-2">Essential Tools</h3>
          <button
            type="button"
            onClick={() => {
              soundManager.play('select')
              setSelectedSlot(0)
              setOpen(false)
            }}
            className="flex items-center gap-3 w-full bg-slate-900 hover:bg-slate-800 border-2 border-cyan-300 rounded p-3 sm:p-4 text-left"
          >
            <span className="text-2xl">{PICKAXE_TOOL.emoji}</span>
            <div>
              <div className="font-pixel text-xs text-yellow-200">
                {PICKAXE_TOOL.name} (Slot 1)
              </div>
              <div className="text-sm text-gray-100 mt-1 leading-relaxed">
                Equip in hand to swing and mine placed blocks immediately.
              </div>
            </div>
          </button>
        </div>

        {/* Choose Target Hotbar Slot (2-9) */}
        <div className="mb-3">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
            <h3 className="font-pixel text-xs text-emerald-200">
              All Blocks (Assigning to Hotbar Slot #{targetSlot + 1})
            </h3>
            <div className="flex flex-wrap items-center gap-1.5">
              {hotbar.slice(1).map((_, idx) => {
                const slotNum = idx + 1
                return (
                  <button
                    key={slotNum}
                    type="button"
                    onClick={() => setTargetSlot(slotNum)}
                    aria-pressed={targetSlot === slotNum}
                    aria-label={`Choose hotbar slot ${slotNum + 1}`}
                    className={`min-w-10 min-h-10 px-2 py-1 font-pixel text-[10px] rounded border-2 ${
                      targetSlot === slotNum
                        ? 'bg-yellow-300 text-black border-white'
                        : 'bg-gray-900 text-gray-100 border-gray-500 hover:border-yellow-200'
                    }`}
                  >
                    {slotNum + 1}
                  </button>
                )
              })}
            </div>
          </div>

          {/* All Placeable Blocks Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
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
                  aria-label={`Assign ${block.name} to hotbar slot ${targetSlot + 1}${unlocked ? ', journey block discovered' : ''}`}
                  className="flex items-center gap-3 p-3 rounded bg-gray-950 hover:bg-gray-900 border-2 border-gray-600 hover:border-yellow-200 text-left transition-colors"
                >
                  <div
                    className="w-11 h-11 rounded-sm border-2 border-white/70 flex items-center justify-center text-xl shrink-0 shadow-inner"
                    style={{ backgroundColor: block.color }}
                  >
                    {block.emoji}
                  </div>
                  <div className="min-w-0">
                    <div className="font-pixel text-[10px] sm:text-xs text-white truncate">
                      {block.name}
                    </div>
                    <div className="text-xs text-gray-200 truncate mt-1">
                      {block.journeyLabel}
                    </div>
                    <div className={`text-[10px] font-semibold mt-1 ${unlocked ? 'text-emerald-300' : 'text-gray-400'}`}>
                      {unlocked ? '★ Discovered' : block.isJourney ? 'Journey block' : 'Creative block'}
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
