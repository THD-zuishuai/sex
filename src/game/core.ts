import { computed, reactive } from 'vue'
import type {
  DrawState,
  GameMode,
  LogEntry,
  PlayerState,
  Preferences,
  SavedGame,
  SpecialCard,
  Task,
  TaskLevel
} from '@/types'
import { DEFAULT_CUSTOM_EVENTS } from '@/data/constants'
import { BUILTIN_TASKS } from '@/data/tasks'
import { BOARD_CELLS } from '@/game/board'
import { loadGame, loadPrefs, loadSettings } from '@/game/storage'

export const PREFS_VERSION = 1
export const SAVE_VERSION = 1

export function emptyPrefs(): Preferences {
  return {
    version: PREFS_VERSION,
    bannedTags: [],
    favoriteIds: [],
    disabledIds: [],
    customTasks: [],
    customEvents: [...DEFAULT_CUSTOM_EVENTS],
    seenIds: []
  }
}

export function emptyPlayers(names: [string, string]): [PlayerState, PlayerState] {
  const make = (name: string): PlayerState => ({
    name,
    position: 0,
    completed: 0,
    skipped: 0,
    skipCards: 0
  })
  return [make(names[0]), make(names[1])]
}

export function makeSavedGame(names: [string, string], mode: GameMode): SavedGame {
  return {
    version: SAVE_VERSION,
    players: emptyPlayers(names),
    currentSide: 0,
    mode,
    unlocked: mode === 'normal' ? 'normal' : mode === 'advanced' ? 'advanced' : 'normal',
    roundTarget: 2,
    laps: [0, 0],
    logs: [],
    startedAt: Date.now(),
    finished: false,
    winner: null
  }
}

export interface StreakPending {
  level: TaskLevel
  side: 0 | 1
}

export interface StoreState {
  screen: 'home' | 'setup' | 'game' | 'collection'
  settings: { names: [string, string]; mode: GameMode }
  prefs: Preferences
  game: SavedGame | null
  dice: number
  rolling: boolean
  canRoll: boolean
  draw: DrawState | null
  special: SpecialCard | null
  customEventText: string
  doubleBonus: boolean
  streakPending: StreakPending | null
  toast: string
  toastTimer: number
  levelUpHint: string
}

export const state = reactive<StoreState>({
  screen: 'home',
  settings: loadSettings() ?? { names: ['她', '他'], mode: 'progressive' },
  prefs: loadPrefs() ?? emptyPrefs(),
  game: loadGame(),
  dice: 0,
  rolling: false,
  canRoll: true,
  draw: null,
  special: null,
  customEventText: '',
  doubleBonus: false,
  streakPending: null,
  toast: '',
  toastTimer: 0,
  levelUpHint: ''
})

/** 工具 */
export const randomInt = (max: number): number => Math.floor(Math.random() * max)
export const pick = <T,>(list: T[]): T => list[randomInt(list.length)]

export function showToast(text: string, ms = 2200): void {
  state.toast = text
  if (state.toastTimer) window.clearTimeout(state.toastTimer)
  state.toastTimer = window.setTimeout(() => {
    state.toast = ''
  }, ms)
}

let logSeq = 0
export function addLog(text: string): void {
  if (!state.game) return
  const entry: LogEntry = { id: Date.now() + ++logSeq, text }
  state.game.logs.unshift(entry)
  if (state.game.logs.length > 60) state.game.logs.length = 60
}

/* ------------------------------ 计算属性 ------------------------------ */

export const allTasks = computed<Task[]>(() => [...BUILTIN_TASKS, ...state.prefs.customTasks])

export const tagBanned = (task: Task): boolean => task.tags.some((t) => state.prefs.bannedTags.includes(t))

export const isDisabled = (task: Task): boolean => state.prefs.disabledIds.includes(task.id)

/** 可用任务池：排除禁用卡片与被禁标签 */
export const availableTasks = computed<Task[]>(() => allTasks.value.filter((t) => !isDisabled(t) && !tagBanned(t)))

export const tasksByLevel = computed<Record<TaskLevel, Task[]>>(() => {
  const pool = availableTasks.value
  return {
    normal: pool.filter((t) => t.level === 'normal'),
    advanced: pool.filter((t) => t.level === 'advanced'),
    spicy: pool.filter((t) => t.level === 'spicy')
  }
})

export const stats = computed(() => ({
  total: BUILTIN_TASKS.length,
  custom: state.prefs.customTasks.length,
  normal: BUILTIN_TASKS.filter((t) => t.level === 'normal').length,
  advanced: BUILTIN_TASKS.filter((t) => t.level === 'advanced').length,
  spicy: BUILTIN_TASKS.filter((t) => t.level === 'spicy').length,
  favorites: state.prefs.favoriteIds.length,
  banned: state.prefs.bannedTags.length,
  disabled: state.prefs.disabledIds.length,
  available: availableTasks.value.length
}))

export const currentPlayer = computed<PlayerState | null>(() =>
  state.game ? state.game.players[state.game.currentSide] : null
)

export const otherSide = computed<0 | 1>(() => (state.game && state.game.currentSide === 0 ? 1 : 0))

export const opponent = computed<PlayerState | null>(() =>
  state.game ? state.game.players[state.game.currentSide === 0 ? 1 : 0] : null
)

export const currentCell = computed(() => {
  if (!state.game) return null
  return BOARD_CELLS[state.game.players[state.game.currentSide].position] ?? BOARD_CELLS[0]
})

/** 当前模式下可抽的最高等级 */
export const visibleLevels = computed<TaskLevel[]>(() => {
  if (!state.game) return ['normal', 'advanced', 'spicy']
  if (state.game.mode === 'normal') return ['normal']
  if (state.game.mode === 'advanced') return ['normal', 'advanced']
  const order: TaskLevel[] = ['normal', 'advanced', 'spicy']
  return order.slice(0, order.indexOf(state.game.unlocked) + 1)
})
