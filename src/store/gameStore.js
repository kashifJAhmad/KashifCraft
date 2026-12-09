import { create } from 'zustand'
import { DEFAULT_HOTBAR } from '../data/blockTypes'

const SETTINGS_STORAGE_KEY = 'kashifcraft_settings_v1'
const PROGRESS_STORAGE_KEY = 'kashifcraft_progress_v1'

function detectLowPowerDevice() {
  if (typeof window === 'undefined') return false
  const smallScreen = window.innerWidth < 768
  const lowCores = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4
  return Boolean(smallScreen || lowCores)
}

function detectSystemReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export const DEFAULT_SETTINGS = {
  soundEnabled: true,
  musicVolume: 0.25,
  sfxVolume: 0.65,
  graphicsQuality: detectLowPowerDevice() ? 'medium' : 'high', // 'low' | 'medium' | 'high'
  cameraSensitivity: 1.0,
  mouseSensitivity: 1.0,
  showControls: true,
  dayNightMode: 'day', // 'day' | 'night' | 'auto'
  reducedMotion: detectSystemReducedMotion(),
}

function loadSettings() {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_SETTINGS
  }
}

function persistSettings(settings) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Ignore storage quota errors
  }
}

function loadProgress() {
  if (typeof window === 'undefined') {
    return {
      collectedIds: {},
      unlockedCheckpoints: { 'cp-spawn': true },
      lastCheckpoint: 'cp-spawn',
      exploredAreas: {},
    }
  }
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY)
    if (!raw) {
      return {
        collectedIds: {},
        unlockedCheckpoints: { 'cp-spawn': true },
        lastCheckpoint: 'cp-spawn',
        exploredAreas: {},
      }
    }
    const parsed = JSON.parse(raw)
    return {
      collectedIds: parsed.collectedIds || {},
      unlockedCheckpoints: { 'cp-spawn': true, ...(parsed.unlockedCheckpoints || {}) },
      lastCheckpoint: parsed.lastCheckpoint || 'cp-spawn',
      exploredAreas: parsed.exploredAreas || {},
    }
  } catch {
    return {
      collectedIds: {},
      unlockedCheckpoints: { 'cp-spawn': true },
      lastCheckpoint: 'cp-spawn',
      exploredAreas: {},
    }
  }
}

function persistProgress(state) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        collectedIds: state.collectedIds,
        unlockedCheckpoints: state.unlockedCheckpoints,
        lastCheckpoint: state.lastCheckpoint,
        exploredAreas: state.exploredAreas,
      })
    )
  } catch {
    // Ignore storage errors
  }
}

const initialSettings = loadSettings()
const initialProgress = loadProgress()

const useGameStore = create((set, get) => ({
  // Screen state: 'welcome' | 'game' | 'portfolio'
  screen: 'welcome',
  setScreen: (screen) => set({ screen }),

  // Hotbar & Inventory state (9 slots: Slot 0 = Pickaxe, Slots 1-8 = Blocks)
  hotbar: DEFAULT_HOTBAR,
  selectedSlot: 0,
  selectedBlock: 0, // Backwards-compatible block index when a block slot is active
  setSelectedSlot: (slotIdx) =>
    set((state) => {
      const slot = state.hotbar[slotIdx]
      return {
        selectedSlot: slotIdx,
        selectedBlock: slot?.kind === 'block' ? slot.blockIndex : state.selectedBlock,
      }
    }),
  setSelectedBlock: (blockIdx) =>
    set((state) => {
      const existingIdx = state.hotbar.findIndex(
        (s) => s.kind === 'block' && s.blockIndex === blockIdx
      )
      if (existingIdx !== -1) {
        return { selectedSlot: existingIdx, selectedBlock: blockIdx }
      }
      // Replace last hotbar slot if block isn't currently on the bar
      const nextHotbar = [...state.hotbar]
      const targetSlot = nextHotbar.length - 1
      nextHotbar[targetSlot] = { kind: 'block', blockIndex: blockIdx }
      return {
        hotbar: nextHotbar,
        selectedSlot: targetSlot,
        selectedBlock: blockIdx,
      }
    }),
  assignHotbarBlock: (slotIdx, blockIndex) =>
    set((state) => {
      if (slotIdx <= 0 || slotIdx >= state.hotbar.length) return state // Keep Pickaxe in slot 0
      const nextHotbar = [...state.hotbar]
      nextHotbar[slotIdx] = { kind: 'block', blockIndex }
      return {
        hotbar: nextHotbar,
        selectedSlot: slotIdx,
        selectedBlock: blockIndex,
      }
    }),
  creativeInventoryOpen: false,
  setCreativeInventoryOpen: (open) => set({ creativeInventoryOpen: open }),

  // Currently open info panel: null | 'about' | 'skills' | 'projects' | 'achievements' | 'education' | 'contact' | 'goals'
  activePanel: null,
  setActivePanel: (panel) => {
    set((state) => {
      if (!panel) return { activePanel: null }
      const nextExplored = state.exploredAreas[panel]
        ? state.exploredAreas
        : { ...state.exploredAreas, [panel]: true }
      const next = { activePanel: panel, exploredAreas: nextExplored }
      persistProgress({ ...state, ...next })
      return next
    })
  },

  // Blocks broken by the player (Set of "x,y,z" position keys)
  brokenBlocks: new Set(),
  breakBlock: (key) =>
    set((state) => {
      const next = new Set(state.brokenBlocks)
      next.add(key)
      return { brokenBlocks: next }
    }),

  // Blocks placed by the player (Map of "x,y,z" -> block type index)
  placedBlocks: {},
  placeBlock: (key, typeIdx) =>
    set((state) => ({
      placedBlocks: { ...state.placedBlocks, [key]: typeIdx },
    })),
  removeBlock: (key) =>
    set((state) => {
      const next = { ...state.placedBlocks }
      delete next[key]
      return { placedBlocks: next }
    }),

  // Settings & audio (synced with localStorage)
  settings: initialSettings,
  isMuted: !initialSettings.soundEnabled,

  updateSettings: (partial) =>
    set((state) => {
      const nextSettings = { ...state.settings, ...partial }
      persistSettings(nextSettings)
      return {
        settings: nextSettings,
        isMuted: !nextSettings.soundEnabled,
      }
    }),

  resetSettings: () =>
    set(() => {
      persistSettings(DEFAULT_SETTINGS)
      return {
        settings: DEFAULT_SETTINGS,
        isMuted: !DEFAULT_SETTINGS.soundEnabled,
      }
    }),

  toggleMute: () =>
    set((state) => {
      const soundEnabled = !state.settings.soundEnabled
      const nextSettings = { ...state.settings, soundEnabled }
      persistSettings(nextSettings)
      return {
        settings: nextSettings,
        isMuted: !soundEnabled,
      }
    }),

  // Build Area journey discovery
  discoveredJourney: {},
  discoverJourney: (blockId) =>
    set((state) => {
      if (state.discoveredJourney[blockId]) return state
      return { discoveredJourney: { ...state.discoveredJourney, [blockId]: true } }
    }),

  // Modals: settings, controls help, NPC dialogue
  settingsOpen: false,
  setSettingsOpen: (open) => set({ settingsOpen: open }),
  controlsHelpOpen: false,
  setControlsHelpOpen: (open) => set({ controlsHelpOpen: open }),
  dialogueOpen: false,
  dialogueStep: 0,
  openDialogue: () => set({ dialogueOpen: true, dialogueStep: 0 }),
  nextDialogueStep: (totalSteps) =>
    set((state) => {
      if (state.dialogueStep + 1 >= totalSteps) {
        return { dialogueOpen: false, dialogueStep: 0 }
      }
      return { dialogueStep: state.dialogueStep + 1 }
    }),
  closeDialogue: () => set({ dialogueOpen: false, dialogueStep: 0 }),

  // Proximity interaction prompt target
  // Shape: null | { id, type, title, description, actionLabel, panel?, payload? }
  nearbyTarget: null,
  setNearbyTarget: (target) => {
    const current = get().nearbyTarget
    if (current?.id === target?.id && current?.title === target?.title) return
    set({ nearbyTarget: target })
  },

  // Roblox-inspired Collectibles, Checkpoints, Exploration progress
  collectedIds: initialProgress.collectedIds,
  collectCrystal: (id) =>
    set((state) => {
      if (state.collectedIds[id]) return state
      const nextCollected = { ...state.collectedIds, [id]: true }
      const next = { ...state, collectedIds: nextCollected }
      persistProgress(next)
      return { collectedIds: nextCollected }
    }),

  unlockedCheckpoints: initialProgress.unlockedCheckpoints,
  lastCheckpoint: initialProgress.lastCheckpoint,
  activateCheckpoint: (cpId) =>
    set((state) => {
      const already = Boolean(state.unlockedCheckpoints[cpId])
      const nextUnlocked = already
        ? state.unlockedCheckpoints
        : { ...state.unlockedCheckpoints, [cpId]: true }
      const next = {
        ...state,
        unlockedCheckpoints: nextUnlocked,
        lastCheckpoint: cpId,
      }
      persistProgress(next)
      return { unlockedCheckpoints: nextUnlocked, lastCheckpoint: cpId }
    }),

  exploredAreas: initialProgress.exploredAreas,
  markAreaExplored: (areaId) =>
    set((state) => {
      if (state.exploredAreas[areaId]) return state
      const nextExplored = { ...state.exploredAreas, [areaId]: true }
      const next = { ...state, exploredAreas: nextExplored }
      persistProgress(next)
      return { exploredAreas: nextExplored }
    }),

  // Toast notifications (with optional subtitle)
  toast: null,
  showToast: (msg) => set({ toast: msg }),
  clearToast: () => set({ toast: null }),
}))

export default useGameStore
