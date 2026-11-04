/**
 * 全局类型定义
 */

/** 任务难度等级 */
export type TaskLevel = 'normal' | 'advanced' | 'spicy'

/** 身体接触类型：none 无接触 / optional 可选接触 / consensual 需双方明确同意 */
export type ContactType = 'none' | 'optional' | 'consensual'

/** 任务卡 */
export interface Task {
  id: string
  level: TaskLevel
  category: string
  title: string
  content: string
  duration: string
  tags: string[]
  intensity: number
  contactType: ContactType
}

/** 游戏模式 */
export type GameMode = 'normal' | 'advanced' | 'progressive'

/** 玩家阵营（索引） */
export type Side = 0 | 1

export interface PlayerState {
  name: string
  /** 棋子所在格子索引，-1 表示尚未出发（停在起点区） */
  position: number
  /** 累计完成的任务次数 */
  completed: number
  /** 累计跳过的任务次数 */
  skipped: number
  /** 已使用的免任务卡 */
  skipCards: number
}

/** 格子种类 */
export type CellKind = 'start' | 'normal' | 'advanced' | 'spicy' | 'event' | 'lucky' | 'challenge' | 'finish'

export interface BoardCell {
  index: number
  kind: CellKind
  /** 环形坐标（0-1 归一化） */
  x: number
  y: number
  label: string
}

/** 特殊卡（道具/事件） */
export type SpecialCardId =
  | 'double'
  | 'swap'
  | 'lucky'
  | 'skip'
  | 'choice'
  | 'mystery'
  | 'streak'
  | 'wild'
  | 'custom'

export interface SpecialCard {
  id: SpecialCardId
  name: string
  icon: string
  description: string
}

/** 回合日志 */
export interface LogEntry {
  id: number
  text: string
}

/** 抽卡弹窗状态 */
export type DrawSource = 'task' | 'lucky' | 'choice' | 'mystery' | 'custom'

export interface DrawState {
  source: DrawSource
  level: TaskLevel
  tasks: Task[]
  /** 当前展示的任务 */
  current: Task | null
  /** 神秘卡：完成前不显示 */
  hidden: boolean
  /** 双倍挑战：双方共同完成 */
  double: boolean
  /** 指定了抽卡人以外的另一方执行 */
  actor: Side
}

/** 自定义事件 */
export interface CustomEvent {
  id: string
  text: string
  effect: 'forward1' | 'back1' | 'forward2' | 'none' | 'again' | 'lucky'
}

/** 存档中的游戏状态 */
export interface SavedGame {
  version: number
  players: [PlayerState, PlayerState]
  currentSide: Side
  mode: GameMode
  /** 渐进模式下已解锁的最高等级 */
  unlocked: TaskLevel
  /** 环形棋盘的目标圈数（每圈 = 一圈格数） */
  roundTarget: number
  /** 已完成的圈数 */
  laps: [number, number]
  logs: LogEntry[]
  startedAt: number
  finished: boolean
  winner: Side | null
}

/** 偏好设置（黑名单 / 收藏 / 自定义任务 / 自定义事件） */
export interface Preferences {
  version: number
  bannedTags: string[]
  favoriteIds: string[]
  disabledIds: string[]
  customTasks: Task[]
  customEvents: CustomEvent[]
  seenIds: string[]
}
