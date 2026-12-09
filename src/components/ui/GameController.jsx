import React, { useRef, useState } from 'react'
import useGameStore from '../../store/gameStore'
import { playerRuntime } from '../../utils/playerInput'
import { triggerNearbyInteraction } from '../world/Player'
import { soundManager } from '../../utils/sounds'

const JOYSTICK_RADIUS = 42

export default function GameController() {
  const showControls = useGameStore((s) => s.settings.showControls)
  const activePanel = useGameStore((s) => s.activePanel)
  const settingsOpen = useGameStore((s) => s.settingsOpen)
  const controlsHelpOpen = useGameStore((s) => s.controlsHelpOpen)
  const dialogueOpen = useGameStore((s) => s.dialogueOpen)
  const creativeInventoryOpen = useGameStore((s) => s.creativeInventoryOpen)
  const nearbyTarget = useGameStore((s) => s.nearbyTarget)

  const baseRef = useRef(null)
  const pointerIdRef = useRef(null)
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [runActive, setRunActive] = useState(false)
  const [jumpPressed, setJumpPressed] = useState(false)

  const hidden =
    !showControls ||
    Boolean(activePanel || settingsOpen || controlsHelpOpen || dialogueOpen || creativeInventoryOpen)

  if (hidden) return null

  const updateJoystickFromEvent = (clientX, clientY) => {
    if (!baseRef.current) return
    const rect = baseRef.current.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    let dx = clientX - cx
    let dy = clientY - cy
    const dist = Math.hypot(dx, dy)
    if (dist > JOYSTICK_RADIUS) {
      dx = (dx / dist) * JOYSTICK_RADIUS
      dy = (dy / dist) * JOYSTICK_RADIUS
    }
    setKnobOffset({ x: dx, y: dy })
    playerRuntime.joystick.x = dx / JOYSTICK_RADIUS
    playerRuntime.joystick.y = dy / JOYSTICK_RADIUS
    playerRuntime.joystick.active = true
  }

  const handleJoystickDown = (e) => {
    e.stopPropagation()
    soundManager.init()
    if (pointerIdRef.current !== null) return
    pointerIdRef.current = e.pointerId
    e.currentTarget.setPointerCapture?.(e.pointerId)
    setIsDragging(true)
    updateJoystickFromEvent(e.clientX, e.clientY)
  }

  const handleJoystickMove = (e) => {
    if (pointerIdRef.current !== e.pointerId) return
    e.stopPropagation()
    updateJoystickFromEvent(e.clientX, e.clientY)
  }

  const handleJoystickUp = (e) => {
    if (pointerIdRef.current !== e.pointerId) return
    e.stopPropagation()
    pointerIdRef.current = null
    setIsDragging(false)
    setKnobOffset({ x: 0, y: 0 })
    playerRuntime.joystick.x = 0
    playerRuntime.joystick.y = 0
    playerRuntime.joystick.active = false
  }

  const handleJumpDown = (e) => {
    e.stopPropagation()
    soundManager.init()
    setJumpPressed(true)
    playerRuntime.mobileJumpQueued = true
  }

  const handleJumpUp = (e) => {
    e.stopPropagation()
    setJumpPressed(false)
  }

  const handleToggleRun = (e) => {
    e.stopPropagation()
    soundManager.init()
    soundManager.play('select')
    const next = !runActive
    setRunActive(next)
    playerRuntime.mobileRun = next
  }

  const handleInteract = (e) => {
    e.stopPropagation()
    soundManager.init()
    triggerNearbyInteraction()
  }

  return (
    <>
      {/* Bottom-Left Virtual Joystick */}
      <div
        className="pointer-events-auto fixed bottom-4 left-3 sm:bottom-5 sm:left-5 z-30 flex flex-col items-center select-none"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div
          ref={baseRef}
          role="application"
          aria-label="Movement virtual joystick"
          onPointerDown={handleJoystickDown}
          onPointerMove={handleJoystickMove}
          onPointerUp={handleJoystickUp}
          onPointerCancel={handleJoystickUp}
          style={{ touchAction: 'none' }}
          className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 backdrop-blur-md transition-colors flex items-center justify-center shadow-2xl ${
            isDragging
              ? 'bg-emerald-950/60 border-emerald-400'
              : 'bg-black/45 border-white/30'
          }`}
        >
          {/* Directional ticks */}
          <span className="absolute top-1.5 text-[9px] text-white/40 font-pixel pointer-events-none">W</span>
          <span className="absolute bottom-1.5 text-[9px] text-white/40 font-pixel pointer-events-none">S</span>
          <span className="absolute left-2 text-[9px] text-white/40 font-pixel pointer-events-none">A</span>
          <span className="absolute right-2 text-[9px] text-white/40 font-pixel pointer-events-none">D</span>

          {/* Draggable Thumb */}
          <div
            style={{
              transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
            }}
            className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 shadow-lg pointer-events-none transition-transform duration-75 ${
              isDragging
                ? 'bg-emerald-400/90 border-white scale-105'
                : 'bg-white/25 border-white/70'
            }`}
          />
        </div>
        <span className="mt-1 font-pixel text-[7px] text-white/70 drop-shadow hidden sm:block">
          MOVE
        </span>
      </div>

      {/* Bottom-Right Action Cluster: Interact, Run, Jump */}
      <div
        className="pointer-events-auto fixed bottom-4 right-3 sm:bottom-5 sm:right-5 z-30 flex items-end gap-2.5 select-none"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-end gap-2">
          {/* Context-sensitive Interact Button */}
          <button
            type="button"
            onPointerDown={handleInteract}
            disabled={!nearbyTarget}
            aria-label={nearbyTarget ? `Interact with ${nearbyTarget.title}` : 'No nearby interactive object'}
            className={`min-w-[54px] min-h-[50px] px-3 py-2 rounded-xl border-2 font-pixel text-[9px] backdrop-blur-md transition-all flex items-center gap-1.5 shadow-xl ${
              nearbyTarget
                ? 'bg-amber-500/90 hover:bg-amber-400 text-black border-yellow-200 scale-105 animate-pulse cursor-pointer'
                : 'bg-black/35 text-white/40 border-white/20 cursor-not-allowed'
            }`}
          >
            <span className="text-sm" aria-hidden="true">⚡</span>
            <span>{nearbyTarget ? nearbyTarget.actionLabel : 'ACT'}</span>
          </button>

          <div className="flex items-center gap-2">
            {/* Run Toggle Button */}
            <button
              type="button"
              onPointerDown={handleToggleRun}
              aria-pressed={runActive}
              aria-label={runActive ? 'Disable sprint mode' : 'Enable sprint mode'}
              className={`min-w-[54px] min-h-[54px] rounded-full border-2 backdrop-blur-md font-pixel text-[8px] flex flex-col items-center justify-center shadow-xl transition-all ${
                runActive
                  ? 'bg-sky-500/90 border-white text-black scale-105'
                  : 'bg-black/50 border-white/35 text-white hover:bg-black/70'
              }`}
            >
              <span className="text-base leading-none" aria-hidden="true">🏃</span>
              <span className="mt-1">RUN</span>
            </button>

            {/* Jump Button */}
            <button
              type="button"
              onPointerDown={handleJumpDown}
              onPointerUp={handleJumpUp}
              onPointerLeave={handleJumpUp}
              onPointerCancel={handleJumpUp}
              aria-label="Jump"
              style={{ touchAction: 'none' }}
              className={`min-w-[64px] min-h-[64px] rounded-full border-2 backdrop-blur-md font-pixel text-[8px] flex flex-col items-center justify-center shadow-xl transition-transform ${
                jumpPressed
                  ? 'bg-emerald-400 border-white text-black scale-95'
                  : 'bg-emerald-600/85 hover:bg-emerald-500 border-emerald-200 text-white'
              }`}
            >
              <span className="text-lg leading-none" aria-hidden="true">⬆</span>
              <span className="mt-1">JUMP</span>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
