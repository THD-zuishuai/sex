import type { ContactType, CustomEvent, SpecialCard, SpecialCardId, TaskLevel } from '@/types'

/** 等级展示信息 */
export const LEVEL_META: Record<
  TaskLevel,
  { label: string; sub: string; short: string; accent: string; glow: string }
> = {
  normal: {
    label: '普通档',
    sub: '暧昧热身',
    short: 'L1',
    accent: '#e6b980',
    glow: 'rgba(230, 185, 128, 0.45)'
  },
  advanced: {
    label: '进阶档',
    sub: '前戏升温',
    short: 'L2',
    accent: '#e8638f',
    glow: 'rgba(232, 99, 143, 0.45)'
  },
  spicy: {
    label: '刺激档',
    sub: '私密挑战',
    short: 'L3',
    accent: '#b0334f',
    glow: 'rgba(176, 51, 79, 0.55)'
  }
}

/** 接触类型展示 */
export const CONTACT_META: Record<ContactType, { label: string; hint: string }> = {
  none: { label: '无身体接触', hint: '纯语言 / 视觉类任务' },
  optional: { label: '可选接触', hint: '接触程度由双方现场决定' },
  consensual: { label: '需明确同意', hint: '开始前双方点头确认，可随时叫停' }
}

/** 分类展示顺序 */
export const CATEGORIES = [
  '亲吻',
  '拥抱',
  '耳语挑逗',
  '按摩',
  '脱衣',
  '调情',
  '感官',
  '身体探索',
  '盲眼体验',
  '角色扮演',
  '主动权',
  '私密愿望',
  '情趣道具',
  '体位',
  '深入互动',
  '情境挑战',
  '自定义'
] as const

/** 标签解释字典（用于安全设置里勾选禁止内容） */
export const TAG_LABELS: Record<string, string> = {
  // 身体接触类
  kiss: '亲吻',
  tongue: '深吻 / 舌头',
  neck: '颈部与锁骨',
  ears: '耳部刺激',
  massage: '身体按摩',
  oil: '精油涂抹',
  scratch: '轻微抓挠 / 咬痕（安全力度）',
  hold: '紧抱 / 贴压',
  lap: '坐腿 / 贴身',
  strip: '脱去衣物',
  lingerie: '内衣与蕾丝',
  blindfold: '蒙眼',
  ice: '冰块 / 温度刺激',
  feather: '羽毛 / 软刷',
  food: '食物与饮品',
  mirror: '镜子观察',
  photo: '拍照 / 录像（会自删）',
  dance: '跳舞 / 贴身舞',
  lapdance: '贴身舞挑逗',
  // 私密探索类
  under: '内衣以下的探索',
  breast: '胸部互动',
  thigh: '大腿与内侧',
  oral: '口交互动',
  hand: '手部性互动',
  toys: '情趣玩具',
  lube: '润滑油',
  genital: '性器官接触 / 触碰',
  penetrate: '插入式互动',
  position: '体位选择',
  climax: '高潮与节奏控制',
  edge: '边缘控制 / 延迟',
  roleplay: '角色扮演',
  power: '主导权交换',
  praise: '赞美 / 命令口吻',
  submission: '顺从 / 服从互动',
  tease: '调情与挑逗',
  fantasy: '私密幻想表达',
  desire: '性愿望表达',
  // 场景 / 氛围类
  whisper: '情话与耳语',
  slow: '慢节奏亲密',
  eye: '眼神对视',
  scent: '气味 / 香水',
  bath: '浴室 / 淋浴',
  shower: '淋浴间',
  bedroom: '卧室场景',
  couch: '沙发 / 客厅场景',
  kitchen: '厨房场景',
  window: '窗边 / 阳台',
  car: '车内场景',
  // 安全提示
  breath: '呼吸与放松练习（安全）',
  'safe-word': '安全词确认',
  consent: '同意确认',
  timer: '限时挑战',
  gamble: '概率小游戏',
  question: '私密提问',
  reward: '奖励 / 加时',
  punishment: '轻惩罚（可拒绝）'
}

/** 特殊卡定义 */
export const SPECIAL_CARDS: Record<SpecialCardId, SpecialCard> = {
  double: {
    id: 'double',
    name: '双倍挑战',
    icon: '♡♡',
    description: '抽一张任务卡，双方共同完成；完成后额外前进 1 格。'
  },
  swap: {
    id: 'swap',
    name: '主导权交换',
    icon: '⇄',
    description: '由对方从两张任务卡中挑一张，指定你完成。'
  },
  lucky: {
    id: 'lucky',
    name: '幸运卡',
    icon: '✦',
    description: '自选一个等级，抽一张任务卡（不消耗本回合其他效果）。'
  },
  skip: {
    id: 'skip',
    name: '免任务卡',
    icon: '⤺',
    description: '存入手中，之后任意回合可跳过一张任务卡。'
  },
  choice: {
    id: 'choice',
    name: '自由选择卡',
    icon: '☰',
    description: '从三张任务卡中挑一张完成。'
  },
  mystery: {
    id: 'mystery',
    name: '神秘卡',
    icon: '?',
    description: '盲抽一张任务卡，翻开前你并不知道内容。'
  },
  streak: {
    id: 'streak',
    name: '连续挑战',
    icon: '∞',
    description: '双方依次各抽一张任务卡完成，先完成者下回合先手。'
  },
  wild: {
    id: 'wild',
    name: '百搭格',
    icon: '★',
    description: '本轮由你自己指定等级抽卡。'
  },
  custom: {
    id: 'custom',
    name: '自定义事件',
    icon: '✎',
    description: '触发你们自己写下的随机事件。'
  }
}

export const DEFAULT_CUSTOM_EVENTS: CustomEvent[] = [
  { id: 'ce1', text: '对方任选一个部位，你亲吻 10 秒。', effect: 'none' },
  { id: 'ce2', text: '幸运降临：自选等级抽一张任务卡。', effect: 'lucky' },
  { id: 'ce3', text: '被对方用一个词形容今晚的感觉，然后前进 1 格。', effect: 'forward1' }
]

export const MODE_META: Record<
  'normal' | 'advanced' | 'progressive',
  { name: string; en: string; desc: string; hint: string }
> = {
  normal: {
    name: '普通档模式',
    en: 'Soft',
    desc: '只触发普通档任务，暧昧热身，适合刚开始的夜晚。',
    hint: '全部为普通档任务'
  },
  advanced: {
    name: '进阶档模式',
    en: 'Heat',
    desc: '主要触发进阶档任务，身体探索与前戏升温。',
    hint: '普通档 25% / 进阶档 75%'
  },
  progressive: {
    name: '渐进模式',
    en: 'Climax',
    desc: '从普通档开始，随着推进逐步解锁进阶与刺激档，升级需双方手动确认。',
    hint: '每半圈可升级一次'
  }
}

export const STORAGE_KEYS = {
  game: 'couple-ludo:game:v1',
  prefs: 'couple-ludo:prefs:v1',
  settings: 'couple-ludo:settings:v1'
} as const
