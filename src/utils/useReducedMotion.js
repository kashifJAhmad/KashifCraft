import { useSyncExternalStore } from 'react'
import useGameStore from '../store/gameStore'

const QUERY = '(prefers-reduced-motion: reduce)'

function getMediaQuery() {
  return typeof window !== 'undefined' ? window.matchMedia(QUERY) : null
}

function subscribe(callback) {
  const mediaQuery = getMediaQuery()
  if (!mediaQuery) return () => {}

  mediaQuery.addEventListener('change', callback)
  return () => mediaQuery.removeEventListener('change', callback)
}

function getSnapshot() {
  return getMediaQuery()?.matches ?? false
}

export default function useReducedMotion() {
  const osPref = useSyncExternalStore(subscribe, getSnapshot, () => false)
  const settingPref = useGameStore((s) => s.settings?.reducedMotion)
  return Boolean(osPref || settingPref)
}
