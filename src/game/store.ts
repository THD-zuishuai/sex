import { watch } from 'vue'
import type { CustomEvent, DrawState, GameMode, Preferences, SavedGame, Side, SpecialCardId, Task, TaskLevel } from '@/types'
import { DEFAULT_CUSTOM_EVENTS, SPECIAL_CARDS } from '@/data/constants'
import { BOARD_CELLS, CELL_COUNT, kindToLevel } from '@/game/board'
import { clearGame, saveGame, savePrefs, saveSettings } from '@/game/storage'
import {
  addLog,
  availableTasks,
  makeSavedGame,
  pick,
  randomInt,
  showToast,
  state,
  tasksByLevel,
  visibleLevels
} from '@/game/core'

/* ------------------------------ 抽卡 ------------------------------ */

function drawTask(level: TaskLevel, excludeIds: string[] = []): Task | null {
  const pool = tasksByLevel.value[level]
  if (!pool.length) return availableTasks.value.length ? pick(availableTasks.value) : null
  let candidates = pool.filter((t) => !excludeIds.includes(t.id))
  if (!candidates.length) candidates = pool
  const seen = state.prefs.seenIds
  const unseen = candidates.filter((t) => !seen.includes(t.id))
  const task = unseen.length ? pick(unseen) : pick(candidates)
  if (!seen.includes(task.id)) {
    seen.push(task.id)
    if (seen.length > 600) seen.splice(0, seen.length - 600)
  }
  return task
}

/** 当前模式 / 进度下的等级上限 */
function levelCap(): TaskLevel {
  if (!state.game) return 'normal'
  if (state.game.mode === 'normal') return 'normal'
  if (state.game.mode === 'advanced') return 'advanced'
  const laps = Math.min(state.game.laps[0], state.game.laps[1])
  if (laps >= 1) return 'spicy'
  return state.game.unlocked
}

/** 把格子类型换算成实际抽取等级 */
function resolveLevel(kindLevel: TaskLevel | null): TaskLevel {
  if (!state.game || !kindLevel) return 'normal'
  const order: TaskLevel[] = ['normal', 'advanced', 'spicy']
  if (state.game.mode === 'normal') return 'normal'
  if (state.game.mode === 'advanced') {
    if (kindLevel === 'normal') return Math.random() < 0.25 ? 'normal' : 'advanced'
    return 'advanced'
  }
  return order[Math.min(order.indexOf(kindLevel), order.indexOf(levelCap()))]
}

function lastVisibleLevel(): TaskLevel {
  const levels = visibleLevels.value
  return levels[levels.length - 1]
}

/* ------------------------------ 开始 / 重置 ------------------------------ */

export function startGame(names: [string, string], mode: GameMode): void {
  state.settings = { names, mode }
  saveSettings(state.settings)
  state.game = makeSavedGame(names, mode)
  state.dice = 0
  state.canRoll = true
  state.draw = null
  state.special = null
  state.streakPending = null
  state.levelUpHint = ''
  const modeName = mode === 'normal' ? '普通档模式' : mode === 'advanced' ? '进阶档模式' : '渐进模式'
  addLog(`游戏开始 · ${modeName}`)
  addLog(`${names[0]} 先掷骰子`)
  state.screen = 'game'
}

export function resetGame(): void {
  state.game = null
  state.draw = null
  state.special = null
  state.streakPending = null
  state.dice = 0
  state.canRoll = true
  state.screen = 'home'
  clearGame()
}

/* ------------------------------ 移动 & 回合 ------------------------------ */

function moveSteps(side: Side, steps: number): void {
  if (!state.game) return
  const player = state.game.players[side]
  let next = player.position + steps
  while (next >= CELL_COUNT) {
    next -= CELL_COUNT
    state.game.laps[side] += 1
  }
  player.position = next
}

export function rollDice(): void {
  if (!state.game || state.rolling || !state.canRoll || state.draw || state.special) return
  state.rolling = true
  let ticks = 0
  const timer = window.setInterval(() => {
    state.dice = 1 + randomInt(6)
    ticks += 1
    if (ticks >= 8) {
      window.clearInterval(timer)
      const value = 1 + randomInt(6)
      state.dice = value
      state.rolling = false
      state.canRoll = false
      onDiceSettled(value)
    }
  }, 70)
}

function onDiceSettled(value: number): void {
  if (!state.game) return
  const side = state.game.currentSide
  const player = state.game.players[side]
  moveSteps(side, value)
  addLog(`${player.name} 掷出 ${value} 点，停在「${BOARD_CELLS[player.position].label}」`)
  handleLanding()
}

function handleLanding(): void {
  if (!state.game) return
  const side = state.game.currentSide
  const cell = BOARD_CELLS[state.game.players[side].position]
  switch (cell.kind) {
    case 'start':
      showToast('回到起点 · 本回合结束')
      endTurn()
      break
    case 'finish':
      finishGame()
      break
    case 'normal':
    case 'advanced':
    case 'spicy':
      openDraw(resolveLevel(kindToLevel(cell.kind)), side, 'task')
      break
    case 'event':
      triggerEvent(side)
      break
    case 'lucky':
      grantSpecial('lucky')
      openDraw(lastVisibleLevel(), side, 'lucky')
      break
    case 'challenge':
      triggerChallenge(side)
      break
    default:
      endTurn()
  }
}

function finishGame(): void {
  if (!state.game) return
  const side = state.game.currentSide
  if (state.game.laps[side] >= state.game.roundTarget - 1) {
    state.game.finished = true
    state.game.winner = side
    state.canRoll = false
    addLog(`${state.game.players[side].name} 抵达终点，赢得今晚`)
  } else {
    addLog(`${state.game.players[side].name} 经过终点，还需要继续前进`)
    endTurn()
  }
}

/* ------------------------------ 抽卡弹窗 ------------------------------ */

function openDraw(level: TaskLevel, side: Side, source: DrawState['source'], count = 1): void {
  const tasks: Task[] = []
  for (let i = 0; i < count; i += 1) {
    const t = drawTask(level, tasks.map((x) => x.id))
    if (t) tasks.push(t)
  }
  if (!tasks.length) {
    showToast('任务库为空，请先在卡库中启用任务')
    endTurn()
    return
  }
  state.draw = {
    source,
    level,
    tasks,
    current: tasks[0],
    hidden: source === 'mystery',
    double: false,
    actor: side
  }
}

export function replaceCurrent(): void {
  if (!state.draw) return
  const next = drawTask(state.draw.level, state.draw.tasks.map((t) => t.id))
  if (!next) return
  const idx = state.draw.current ? state.draw.tasks.indexOf(state.draw.current) : -1
  if (idx >= 0) state.draw.tasks[idx] = next
  else state.draw.tasks.push(next)
  state.draw.current = next
  if (state.draw.source !== 'mystery') state.draw.hidden = false
}

export function chooseTask(index: number): void {
  if (!state.draw) return
  const t = state.draw.tasks[index]
  if (!t) return
  state.draw.current = t
  state.draw.hidden = false
}

export function revealMystery(): void {
  if (!state.draw) return
  state.draw.hidden = false
}

export function completeTask(): void {
  if (!state.game || !state.draw) return
  const { actor, double } = state.draw
  state.game.players[actor].completed += 1
  addLog(`${state.game.players[actor].name} 完成了任务${double ? '（双倍挑战）' : ''}`)
  state.draw = null
  if (double) {
    moveSteps(actor, 1)
    showToast('双倍挑战完成 · 额外前进 1 格')
  }
  endTurn()
}

export function skipTask(): void {
  if (!state.game || !state.draw) return
  const player = state.game.players[state.draw.actor]
  player.skipped += 1
  addLog(`${player.name} 跳过了这次任务（不需要理由）`)
  state.draw = null
  showToast('已跳过 · 这完全没问题')
  endTurn()
}

export function useSkipCard(): void {
  if (!state.game) return
  const player = state.game.players[state.game.currentSide]
  if (player.skipCards <= 0) return
  player.skipCards -= 1
  state.draw = null
  addLog(`${player.name} 使用了一张免任务卡`)
  showToast('免任务卡已使用')
  endTurn()
}

/* ------------------------------ 特殊卡 ------------------------------ */

function grantSpecial(id: SpecialCardId): void {
  state.special = SPECIAL_CARDS[id]
  addLog(`触发特殊卡：${SPECIAL_CARDS[id].name}`)
}

function triggerEvent(side: Side): void {
  if (!state.game) return
  const pool: SpecialCardId[] = ['double', 'swap', 'lucky', 'skip', 'choice', 'mystery', 'streak', 'wild', 'custom']
  const id = pick(pool)
  grantSpecial(id)
  if (id === 'skip') {
    state.game.players[side].skipCards += 1
    addLog(`${state.game.players[side].name} 获得一张免任务卡`)
  }
}

function triggerChallenge(side: Side): void {
  const id = pick(['streak', 'double', 'mystery'] as SpecialCardId[])
  grantSpecial(id)
  const level = lastVisibleLevel()
  if (id === 'streak') {
    state.streakPending = { level, side: side === 0 ? 1 : 0 }
    openDraw(level, side, 'task')
  } else if (id === 'double') {
    openDraw(level, side, 'task')
    if (state.draw) state.draw.double = true
  } else {
    openDraw(level, side, 'mystery')
  }
}

export function useSpecial(): void {
  if (!state.game || !state.special) return
  const side = state.game.currentSide
  const id = state.special.id
  state.special = null
  const level = lastVisibleLevel()
  switch (id) {
    case 'double':
      openDraw(level, side, 'task')
      if (state.draw) state.draw.double = true
      break
    case 'swap': {
      const tasks = [drawTask(level), drawTask(level)].filter((t): t is Task => !!t)
      if (!tasks.length) {
        endTurn()
        break
      }
      state.draw = { source: 'choice', level, tasks, current: tasks[0], hidden: false, double: false, actor: side }
      showToast('由对方为你挑选一张')
      break
    }
    case 'lucky':
    case 'wild':
      openDraw(level, side, 'lucky')
      break
    case 'skip':
      state.game.players[side].skipCards += 1
      addLog(`${state.game.players[side].name} 获得免任务卡 ×1`)
      showToast('免任务卡已存入手中')
      endTurn()
      break
    case 'choice': {
      const tasks = [drawTask(level), drawTask(level), drawTask(level)].filter((t): t is Task => !!t)
      if (!tasks.length) {
        endTurn()
        break
      }
      state.draw = { source: 'choice', level, tasks, current: tasks[0], hidden: false, double: false, actor: side }
      break
    }
    case 'mystery':
      openDraw(level, side, 'mystery')
      break
    case 'streak':
      state.streakPending = { level, side: side === 0 ? 1 : 0 }
      openDraw(level, side, 'task')
      break
    case 'custom': {
      const list = state.prefs.customEvents.length ? state.prefs.customEvents : DEFAULT_CUSTOM_EVENTS
      const ev = pick(list)
      state.customEventText = ev.text
      addLog(`自定义事件：${ev.text}`)
      applyCustomEffect(ev)
      break
    }
    default:
      endTurn()
  }
}

function applyCustomEffect(ev: CustomEvent): void {
  if (!state.game) return
  const side = state.game.currentSide
  switch (ev.effect) {
    case 'forward1':
      moveSteps(side, 1)
      break
    case 'forward2':
      moveSteps(side, 2)
      break
    case 'back1':
      moveSteps(side, CELL_COUNT - 1)
      break
    case 'again':
      state.canRoll = true
      state.dice = 0
      state.special = null
      return
    case 'lucky':
      openDraw(lastVisibleLevel(), side, 'lucky')
      return
    default:
      break
  }
  endTurn()
}

export function dismissSpecial(): void {
  state.special = null
  state.customEventText = ''
  endTurn()
}

/* ------------------------------ 回合推进 ------------------------------ */

function endTurn(): void {
  if (!state.game || state.game.finished) return
  // 连续挑战：轮到对方完成一张
  if (state.streakPending && state.draw === null && state.special === null) {
    const pending = state.streakPending
    state.streakPending = null
    state.game.currentSide = pending.side
    state.canRoll = false
    addLog(`连续挑战：轮到 ${state.game.players[pending.side].name}`)
    window.setTimeout(() => {
      if (!state.game) return
      openDraw(pending.level, state.game.currentSide, 'task')
    }, 420)
    return
  }
  state.game.currentSide = state.game.currentSide === 0 ? 1 : 0
  state.canRoll = true
  state.dice = 0
  state.draw = null
  state.special = null
  state.customEventText = ''
  checkProgressiveUnlock()
}

function checkProgressiveUnlock(): void {
  if (!state.game || state.game.mode !== 'progressive') return
  const laps = Math.min(state.game.laps[0], state.game.laps[1])
  if (laps >= 1 && state.game.unlocked !== 'spicy') {
    state.levelUpHint = '你们已经走过一整圈了，要不要解锁刺激档？'
  }
}

export function upgradeLevel(): void {
  if (!state.game || state.game.mode !== 'progressive') return
  if (state.game.unlocked === 'normal') {
    state.game.unlocked = 'advanced'
    addLog('双方确认：升级到进阶档')
    showToast('进阶档已解锁')
  } else if (state.game.unlocked === 'advanced') {
    state.game.unlocked = 'spicy'
    addLog('双方确认：升级到刺激档')
    showToast('刺激档已解锁')
  }
  state.levelUpHint = ''
}

export function declineUpgrade(): void {
  state.levelUpHint = ''
  showToast('保持当前等级')
}

/* ------------------------------ 任务库管理 ------------------------------ */

export function toggleFavorite(id: string): void {
  const idx = state.prefs.favoriteIds.indexOf(id)
  if (idx >= 0) state.prefs.favoriteIds.splice(idx, 1)
  else state.prefs.favoriteIds.push(id)
}

export function toggleDisabled(id: string): void {
  const idx = state.prefs.disabledIds.indexOf(id)
  if (idx >= 0) state.prefs.disabledIds.splice(idx, 1)
  else state.prefs.disabledIds.push(id)
}

export function toggleBannedTag(tag: string): void {
  const idx = state.prefs.bannedTags.indexOf(tag)
  if (idx >= 0) state.prefs.bannedTags.splice(idx, 1)
  else state.prefs.bannedTags.push(tag)
}

export function addCustomTask(task: Task): void {
  state.prefs.customTasks.push(task)
}

export function updateCustomTask(id: string, patch: Partial<Task>): void {
  const t = state.prefs.customTasks.find((x) => x.id === id)
  if (t) Object.assign(t, patch)
}

export function removeCustomTask(id: string): void {
  const idx = state.prefs.customTasks.findIndex((x) => x.id === id)
  if (idx >= 0) state.prefs.customTasks.splice(idx, 1)
}

export function addCustomEvent(text: string, effect: CustomEvent['effect']): void {
  state.prefs.customEvents.push({ id: `ce-${Date.now()}`, text, effect })
}

export function removeCustomEvent(id: string): void {
  const idx = state.prefs.customEvents.findIndex((x) => x.id === id)
  if (idx >= 0) state.prefs.customEvents.splice(idx, 1)
}

export function exportJson(): string {
  return JSON.stringify(
    {
      app: 'couple-ludo',
      version: 1,
      exportedAt: new Date().toISOString(),
      favorites: state.prefs.favoriteIds,
      customTasks: state.prefs.customTasks,
      customEvents: state.prefs.customEvents,
      bannedTags: state.prefs.bannedTags,
      disabledIds: state.prefs.disabledIds
    },
    null,
    2
  )
}

export function importJson(raw: string): { tasks: number; favorites: number; events: number } {
  const data = JSON.parse(raw) as Partial<Preferences> & {
    favorites?: string[]
    customEvents?: Preferences['customEvents']
  }
  let tasks = 0
  let favorites = 0
  let events = 0
  if (Array.isArray(data.customTasks)) {
    data.customTasks.forEach((t) => {
      if (!t || !t.title || !t.content) return
      const exists = t.id && state.prefs.customTasks.some((x) => x.id === t.id)
      state.prefs.customTasks.push({
        id: exists || !t.id ? `cust-${Date.now()}-${tasks}` : t.id,
        level: t.level === 'advanced' || t.level === 'spicy' ? t.level : 'normal',
        category: t.category || '自定义',
        title: t.title,
        content: t.content,
        duration: t.duration || '3 分钟',
        tags: Array.isArray(t.tags) && t.tags.length ? t.tags : ['consent'],
        intensity: Math.min(5, Math.max(1, Number(t.intensity) || 3)),
        contactType: t.contactType === 'none' || t.contactType === 'consensual' ? t.contactType : 'optional'
      })
      tasks += 1
    })
  }
  if (Array.isArray(data.favorites)) {
    data.favorites.forEach((id) => {
      if (typeof id === 'string' && !state.prefs.favoriteIds.includes(id)) {
        state.prefs.favoriteIds.push(id)
        favorites += 1
      }
    })
  }
  if (Array.isArray(data.customEvents)) {
    data.customEvents.forEach((ev) => {
      if (ev && ev.text) {
        state.prefs.customEvents.push({
          id: `ce-${Date.now()}-${events}`,
          text: String(ev.text),
          effect: ev.effect || 'none'
        })
        events += 1
      }
    })
  }
  if (Array.isArray(data.bannedTags)) {
    data.bannedTags.forEach((tag) => {
      if (typeof tag === 'string' && !state.prefs.bannedTags.includes(tag)) state.prefs.bannedTags.push(tag)
    })
  }
  return { tasks, favorites, events }
}

/* ------------------------------ 自动存档 ------------------------------ */

watch(
  () => state.game,
  (game: SavedGame | null) => {
    if (game) saveGame(JSON.parse(JSON.stringify(game)) as SavedGame)
    else clearGame()
  },
  { deep: true }
)

watch(
  () => state.prefs,
  (prefs: Preferences) => {
    savePrefs(JSON.parse(JSON.stringify(prefs)) as Preferences)
  },
  { deep: true }
)
