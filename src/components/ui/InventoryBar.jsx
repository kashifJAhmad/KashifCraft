import React, { useEffect } from 'react'
import useGameStore from '../../store/gameStore'
import { BLOCK_TYPES, PICKAXE_TOOL } from '../../data/blockTypes'
import { soundManager } from '../../utils/sounds'

export default function InventoryBar() {
  const hotbar = useGameStore((s) => s.hotbar)
  const selectedSlot = useGameStore((s) => s.selectedSlot)
  const setSelectedSlot = useGameStore((s) => s.setSelectedSlot)
  const discoveredJourney = useGameStore((s) => s.discoveredJourney)
  const activePanel = useGameStore((s) => s.activePanel)
  const setCreativeInventoryOpen = useGameStore((s) => s.setCreativeInventoryOpen)

  // Listen to keyboard numbers 1 to 9 and I for Creative Inventory
  useEffect(() => {
    const handleKeyDown = (e) => {
      const target = e.target
      const state = useGameStore.getState()
      if (
        activePanel ||
        state.settingsOpen ||
        state.controlsHelpOpen ||
        state.dialogueOpen ||
        target?.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target?.tagName) ||
        target?.closest?.('[role="dialog"]')
      ) {
        return
      }

      if (e.code === 'KeyI') {
        e.preventDefault()
        soundManager.init()
        soundManager.play('open')
        setCreativeInventoryOpen(!state.creativeInventoryOpen)
        return
      }

      if (state.creativeInventoryOpen) return

      const num = parseInt(e.key, 10)
      if (num >= 1 && num <= hotbar.length) {
        setSelectedSlot(num - 1)
        soundManager.init()
        soundManager.play('select')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activePanel, hotbar.length, setSelectedSlot, setCreativeInventoryOpen])

  const handleSelect = (idx) => {
    soundManager.init()
    setSelectedSlot(idx)
    soundManager.play('select')
  }

  const activeSlot = hotbar[selectedSlot]
  const activeItem =
    activeSlot?.kind === 'tool'
      ? PICKAXE_TOOL
      : BLOCK_TYPES[activeSlot?.blockIndex ?? 0] || BLOCK_TYPES[0]

  return (
    <div
      className="inventory-bar flex max-w-full flex-col items-center pointer-events-auto select-none"
      role="group"
      aria-label="Creative Inventory Hotbar"
    >
      {/* Active Tool / Block Banner */}
      <div
        className="inventory-selected-info mb-1.5 max-w-full bg-black/80 px-2.5 py-1 rounded text-center border border-gray-600 shadow-md"
        aria-live="polite"
      >
        <span className="font-pixel text-[8px] sm:text-[9px] text-yellow-300">
          [{selectedSlot + 1}] {activeItem.emoji} {activeItem.name}
        </span>
        <span className="font-pixel text-[7px] sm:text-[8px] text-gray-300 ml-2">
          {activeSlot?.kind === 'tool'
            ? '• Held in Hand (Click blocks to break)'
            : activeItem.isJourney
            ? `→ Unlocks: ${activeItem.journeyLabel}`
            : `• ${activeItem.journeyLabel}`}
        </span>
      </div>

      {/* Hotbar Container */}
      <div className="inventory-hotbar flex items-center gap-0.5 sm:gap-1 p-1 bg-[#8b8b8b] border-4 border-t-[#ffffff] border-l-[#ffffff] border-b-[#373737] border-r-[#373737] shadow-2xl rounded-sm overflow-x-auto max-w-[96vw]">
        {hotbar.map((slot, idx) => {
          const isSelected = selectedSlot === idx
          const isTool = slot.kind === 'tool'
          const item = isTool ? PICKAXE_TOOL : BLOCK_TYPES[slot.blockIndex] || BLOCK_TYPES[0]
          const isDiscovered = !isTool && item.isJourney && discoveredJourney[item.id]

          return (
            <button
              type="button"
              key={`${slot.kind}-${isTool ? slot.id : slot.blockIndex}-${idx}`}
              onClick={() => handleSelect(idx)}
              aria-label={
                isTool
                  ? `Select ${item.name} tool`
                  : `Select ${item.name} block (${item.journeyLabel})`
              }
              aria-pressed={isSelected}
              className={`relative mc-slot cursor-pointer transition-all duration-100 !w-9 !h-9 sm:!w-11 sm:!h-11 shrink-0 ${
                isSelected
                  ? 'border-2 border-white scale-105 shadow-[0_0_12px_rgba(255,255,255,0.85)] z-10'
                  : 'hover:border-gray-300'
              }`}
              style={{
                backgroundColor: isTool ? '#1e293b' : item.color,
              }}
              title={
                isTool
                  ? `[${idx + 1}] ${item.name} — ${item.description}`
                  : `[${idx + 1}] ${item.name}: ${item.journeyLabel}`
              }
            >
              {/* Slot Number */}
              <span className="absolute top-0.5 left-1 font-pixel text-[7px] text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)]">
                {idx + 1}
              </span>

              {/* Emoji Icon */}
              <span className="text-base sm:text-lg filter drop-shadow" aria-hidden="true">
                {item.emoji}
              </span>

              {/* Journey Star */}
              {isDiscovered && (
                <span
                  className="absolute bottom-0.5 right-0.5 text-[8px] text-yellow-300 font-bold"
                  title="Journey milestone unlocked!"
                >
                  ★
                </span>
              )}
              {isTool && (
                <span className="absolute bottom-0.5 right-0.5 text-[6px] font-pixel text-cyan-300">
                  TOOL
                </span>
              )}
            </button>
          )
        })}

        {/* Creative Inventory Drawer Button */}
        <button
          type="button"
          onClick={() => {
            soundManager.init()
            soundManager.play('open')
            setCreativeInventoryOpen(true)
          }}
          aria-label="Open full Creative Inventory (Key I)"
          title="Full Creative Inventory [I]"
          className="mc-slot !w-9 !h-9 sm:!w-11 sm:!h-11 shrink-0 bg-[#334155] hover:bg-[#475569] text-white border-2 border-cyan-300/70"
        >
          <span className="text-base sm:text-lg" aria-hidden="true">🎒</span>
        </button>
      </div>
    </div>
  )
}
