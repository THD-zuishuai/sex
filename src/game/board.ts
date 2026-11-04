import type { BoardCell, CellKind, TaskLevel } from '@/types'

/** 环形路径的起点角度（弧度）：从顶部正中开始，顺时针排列 */
const START_ANGLE = -Math.PI / 2

/**
 * 每一圈的格数。40 格 = 走 2 圈（80 步）结束；
 * 8 格让双方棋子更容易叠在同一格。
 */
export const CELL_COUNT = 40

/** 完成圈数目标 */
export const ROUND_TARGET = 2

/**
 * 格子类型排布表（长度 40，索引 0 为起点）。
 * 设计原则：
 * - 普通任务最多，进阶其次，刺激最少但位置关键
 * - 事件 / 幸运 / 挑战 / 终点均匀分布
 */
const KIND_SEQUENCE: CellKind[] = [
  'start', // 0
  'normal', // 1
  'advanced', // 2
  'normal', // 3
  'event', // 4
  'normal', // 5
  'spicy', // 6
  'normal', // 7
  'advanced', // 8
  'lucky', // 9
  'normal', // 10
  'advanced', // 11
  'normal', // 12
  'challenge', // 13
  'advanced', // 14
  'normal', // 15
  'spicy', // 16
  'normal', // 17
  'event', // 18
  'advanced', // 19
  'normal', // 20
  'spicy', // 21
  'advanced', // 22
  'normal', // 23
  'lucky', // 24
  'normal', // 25
  'advanced', // 26
  'event', // 27
  'normal', // 28
  'spicy', // 29
  'challenge', // 30
  'normal', // 31
  'advanced', // 32
  'normal', // 33
  'lucky', // 34
  'advanced', // 35
  'normal', // 36
  'spicy', // 37
  'event', // 38
  'finish' // 39
]

export const CELL_LABEL: Record<CellKind, string> = {
  start: '起点',
  normal: '普通',
  advanced: '进阶',
  spicy: '刺激',
  event: '事件',
  lucky: '幸运',
  challenge: '挑战',
  finish: '终点'
}

/** 格子类型 → 抽卡等级（非任务格返回 null） */
export function kindToLevel(kind: CellKind): TaskLevel | null {
  if (kind === 'normal') return 'normal'
  if (kind === 'advanced') return 'advanced'
  if (kind === 'spicy') return 'spicy'
  return null
}

/** 生成环形棋盘坐标（0-1 归一化，圆心 0.5/0.5，半径 0.42） */
export function buildBoard(): BoardCell[] {
  const radius = 0.42
  return KIND_SEQUENCE.map((kind, index) => {
    const angle = START_ANGLE + (index / CELL_COUNT) * Math.PI * 2
    return {
      index,
      kind,
      x: 0.5 + Math.cos(angle) * radius,
      y: 0.5 + Math.sin(angle) * radius,
      label: CELL_LABEL[kind]
    }
  })
}

export const BOARD_CELLS: BoardCell[] = buildBoard()
