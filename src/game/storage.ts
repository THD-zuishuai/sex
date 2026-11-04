import type { Preferences, SavedGame } from '@/types'
import { STORAGE_KEYS } from '@/data/constants'

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

const canStore = (): boolean => typeof window !== 'undefined' && !!window.localStorage

export function loadGame(): SavedGame | null {
  if (!canStore()) return null
  return safeParse<SavedGame | null>(window.localStorage.getItem(STORAGE_KEYS.game), null)
}

export function saveGame(game: SavedGame): void {
  if (!canStore()) return
  window.localStorage.setItem(STORAGE_KEYS.game, JSON.stringify(game))
}

export function clearGame(): void {
  if (!canStore()) return
  window.localStorage.removeItem(STORAGE_KEYS.game)
}

export function loadPrefs(): Preferences | null {
  if (!canStore()) return null
  return safeParse<Preferences | null>(window.localStorage.getItem(STORAGE_KEYS.prefs), null)
}

export function savePrefs(prefs: Preferences): void {
  if (!canStore()) return
  window.localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(prefs))
}

/** 首页昵称记忆 */
export interface Settings {
  names: [string, string]
  mode: SavedGame['mode']
}

export function loadSettings(): Settings | null {
  if (!canStore()) return null
  return safeParse<Settings | null>(window.localStorage.getItem(STORAGE_KEYS.settings), null)
}

export function saveSettings(settings: Settings): void {
  if (!canStore()) return
  window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings))
}
