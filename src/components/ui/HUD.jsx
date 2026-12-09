import React, { useEffect, useRef } from 'react'
import useGameStore from '../../store/gameStore'
import InventoryBar from './InventoryBar'
import SoundToggle from './SoundToggle'
import NavigationMenu from './NavigationMenu'
import GameController from './GameController'
import ControlsHelp from './ControlsHelp'
import SettingsPanel from './SettingsPanel'
import DialogueBox from './DialogueBox'
import CreativeInventoryModal from './CreativeInventoryModal'
import { JOURNEY_BLOCKS, STRUCTURE_INFO } from '../../data/blockTypes'
import { COLLECTIBLES, CHECKPOINTS } from '../../data/worldData'
import { playerRuntime } from '../../utils/playerInput'
import { triggerNearbyInteraction } from '../world/Player'
import { soundManager } from '../../utils/sounds'

export default function HUD({ onTogglePortfolioView, isPortfolioView }) {
  const toast = useGameStore((s) => s.toast)
  const showToast = useGameStore((s) => s.showToast)
  const clearToast = useGameStore((s) => s.clearToast)
  const discoveredJourney = useGameStore((s) => s.discoveredJourney)
  const collectedIds = useGameStore((s) => s.collectedIds)
  const exploredAreas = useGameStore((s) => s.exploredAreas)
  const lastCheckpoint = useGameStore((s) => s.lastCheckpoint)
  const nearbyTarget = useGameStore((s) => s.nearbyTarget)
  const settings = useGameStore((s) => s.settings)
  const updateSettings = useGameStore((s) => s.updateSettings)
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen)
  const setControlsHelpOpen = useGameStore((s) => s.setControlsHelpOpen)
  const activePanel = useGameStore((s) => s.activePanel)
  const settingsOpen = useGameStore((s) => s.settingsOpen)
  const controlsHelpOpen = useGameStore((s) => s.controlsHelpOpen)
  const dialogueOpen = useGameStore((s) => s.dialogueOpen)
  const creativeInventoryOpen = useGameStore((s) => s.creativeInventoryOpen)

  const badgeShownRef = useRef(false)

  // Auto clear toast after 3.8 seconds
  useEffect(() => {
    if (toast) {
      const timer = window.setTimeout(() => {
        clearToast()
      }, 3800)
      return () => window.clearTimeout(timer)
    }
  }, [toast, clearToast])

  const discoveredCount = Object.keys(discoveredJourney).length
  const collectedCount = Object.keys(collectedIds).length
  const exploredCount = Object.keys(exploredAreas).length
  const totalAreas = STRUCTURE_INFO.length
  const allExplored = exploredCount >= totalAreas

  // Celebrate Exploration Master badge once all sections are discovered
  useEffect(() => {
    if (allExplored && !badgeShownRef.current) {
      badgeShownRef.current = true
      soundManager.play('discover')
      showToast('🏆 Explorer Master Badge Unlocked! You discovered every area of KashifCraft!')
    }
  }, [allExplored, showToast])

  const handleResetCamera = () => {
    soundManager.init()
    soundManager.play('select')
    playerRuntime.resetCameraQueued = true
    showToast('📷 Camera aligned behind player')
  }

  const handleReturnCheckpoint = () => {
    soundManager.init()
    soundManager.play('checkpoint')
    const cp = CHECKPOINTS.find((c) => c.id === lastCheckpoint) || CHECKPOINTS[0]
    playerRuntime.teleportTo = cp.spawnPos
    playerRuntime.resetCameraQueued = true
    showToast(`🚩 Returned to ${cp.name}`)
  }

  const handleCycleDayNight = () => {
    soundManager.init()
    soundManager.play('select')
    const nextMode =
      settings.dayNightMode === 'day'
        ? 'night'
        : settings.dayNightMode === 'night'
        ? 'auto'
        : 'day'
    updateSettings({ dayNightMode: nextMode })
    showToast(
      nextMode === 'day'
        ? '☀️ Environment: Day'
        : nextMode === 'night'
        ? '🌙 Environment: Night'
        : '🔄 Environment: Day/Night Cycle'
    )
  }

  const modalOpen = Boolean(
    activePanel || settingsOpen || controlsHelpOpen || dialogueOpen || creativeInventoryOpen
  )

  return (
    <div className="game-hud fixed inset-0 pointer-events-none z-30 flex flex-col justify-between p-2.5 sm:p-4 select-none overflow-hidden">
      {/* Top Header Bar */}
      <div className="game-hud-top flex items-start justify-between w-full gap-2">
        {/* Navigation Menu (Top Left) */}
        <NavigationMenu
          onTogglePortfolioView={onTogglePortfolioView}
          isPortfolioView={isPortfolioView}
        />

        {/* Center Exploration & Journey Progress Pill (Desktop) */}
        <div className="game-instructions hidden xl:flex flex-col items-center pointer-events-auto bg-black/75 backdrop-blur-md px-4 py-2 rounded border border-gray-600 shadow-xl text-center">
          <div className="flex items-center gap-3 text-[10px] font-mono">
            <span className="text-cyan-300" title="Portfolio Crystals Collected">
              💎 {collectedCount}/{COLLECTIBLES.length} Crystals
            </span>
            <span className="text-gray-500">•</span>
            <span className="text-emerald-300" title="Portfolio Areas Explored">
              🗺️ {exploredCount}/{totalAreas} Areas
            </span>
            <span className="text-gray-500">•</span>
            <span className="text-yellow-300" title="Build My Developer Journey Blocks">
              🧱 {discoveredCount}/{JOURNEY_BLOCKS.length} Journey
            </span>
            {allExplored && (
              <>
                <span className="text-gray-500">•</span>
                <span className="bg-amber-400 text-black px-1.5 py-0.5 rounded font-pixel text-[8px]">
                  🏆 MASTER
                </span>
              </>
            )}
          </div>
          <p className="text-[10px] text-gray-300 font-sans mt-1">
            Walk with <strong>WASD</strong> • Press <strong>E</strong> near buildings/NPC • Click gold zone to build
          </p>
        </div>

        {/* Top-Right Utility Controls */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={handleCycleDayNight}
            aria-label={`Change environment time (currently ${settings.dayNightMode})`}
            title={`Time: ${settings.dayNightMode.toUpperCase()} (Click to switch)`}
            className="mc-btn bg-gray-800/90 hover:bg-gray-700 text-white px-2.5 py-2 rounded text-xs shadow-md"
          >
            {settings.dayNightMode === 'night' ? '🌙' : settings.dayNightMode === 'auto' ? '🔄' : '☀️'}
          </button>

          <button
            type="button"
            onClick={handleReturnCheckpoint}
            aria-label="Return to last checkpoint"
            title="Return to last unlocked Checkpoint"
            className="mc-btn bg-gray-800/90 hover:bg-gray-700 text-white px-2.5 py-2 rounded text-xs shadow-md"
          >
            🚩
          </button>

          <button
            type="button"
            onClick={handleResetCamera}
            aria-label="Reset camera behind player"
            title="Reset Camera"
            className="mc-btn hidden sm:inline-flex bg-gray-800/90 hover:bg-gray-700 text-white px-2.5 py-2 rounded text-xs shadow-md"
          >
            📷
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.init()
              soundManager.play('open')
              setControlsHelpOpen(true)
            }}
            aria-label="Open controls help"
            title="Controls & Instructions"
            className="mc-btn bg-gray-800/90 hover:bg-gray-700 text-white px-2.5 py-2 rounded text-xs shadow-md"
          >
            ❓
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.init()
              soundManager.play('open')
              setSettingsOpen(true)
            }}
            aria-label="Open game settings"
            title="Game Settings"
            className="mc-btn bg-gray-800/90 hover:bg-gray-700 text-white px-2.5 py-2 rounded text-xs shadow-md"
          >
            ⚙️
          </button>

          <SoundToggle />
        </div>
      </div>

      {/* Compact Mobile Progress Badge */}
      {!modalOpen && (
        <div className="xl:hidden self-center mt-1 flex items-center gap-2 bg-black/70 px-3 py-1 rounded-full border border-gray-700 text-[10px] font-mono text-gray-200 pointer-events-none">
          <span className="text-cyan-300">💎 {collectedCount}/{COLLECTIBLES.length}</span>
          <span>•</span>
          <span className="text-emerald-300">🗺️ {exploredCount}/{totalAreas}</span>
          {allExplored && <span className="text-amber-300 font-bold">🏆</span>}
        </div>
      )}

      {/* Floating Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 sm:top-24 left-1/2 -translate-x-1/2 pointer-events-auto animate-slide-up z-40 max-w-[92vw]"
        >
          <div className="flex items-center gap-2 bg-[#14532d]/95 text-white px-4 py-2.5 rounded border-2 border-[#4ade80] shadow-2xl">
            <span className="text-base shrink-0" aria-hidden="true">✨</span>
            <span className="font-sans text-xs sm:text-sm font-medium text-yellow-100">{toast}</span>
          </div>
        </div>
      )}

      {/* Proximity Interaction Prompt Banner */}
      {nearbyTarget && !modalOpen && (
        <div className="fixed bottom-[210px] md:bottom-[128px] left-1/2 -translate-x-1/2 z-30 pointer-events-auto max-w-[90vw]">
          <button
            type="button"
            onClick={() => {
              soundManager.init()
              triggerNearbyInteraction()
            }}
            className="flex items-center gap-3 bg-black/85 hover:bg-black/95 border-2 border-yellow-400 rounded-lg px-4 py-2 shadow-2xl transition-transform hover:scale-105 text-left"
          >
            <span className="px-2 py-1 rounded bg-yellow-400 text-black font-pixel text-[10px] shrink-0">
              E
            </span>
            <div className="min-w-0">
              <div className="font-pixel text-[9px] sm:text-[10px] text-yellow-300 truncate">
                {nearbyTarget.title}
              </div>
              <div className="text-[11px] text-gray-300 truncate max-w-[240px] sm:max-w-xs">
                {nearbyTarget.description}
              </div>
            </div>
          </button>
        </div>
      )}

      {/* Bottom Center Inventory Hotbar (shifted above controller on narrow screens to prevent overlap) */}
      {!modalOpen && (
        <div
          className={`game-hud-bottom w-full flex flex-col items-center justify-center ${
            settings.showControls ? 'mb-[124px] md:mb-0' : 'pb-1'
          }`}
        >
          <InventoryBar />
        </div>
      )}

      {/* On-Screen Game Controller (Virtual Joystick + Jump/Run/Interact) */}
      <GameController />

      {/* Modals */}
      <ControlsHelp />
      <SettingsPanel />
      <DialogueBox onOpenPortfolioView={onTogglePortfolioView} />
      <CreativeInventoryModal />
    </div>
  )
}
