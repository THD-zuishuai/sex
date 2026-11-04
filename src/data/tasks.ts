import type { Task } from '@/types'
import { LEVEL1_TASKS } from './tasks.level1'
import { LEVEL2_TASKS } from './tasks.level2'
import { LEVEL3_TASKS } from './tasks.level3'

/** 全部 180 张内置任务卡（L1 60 + L2 60 + L3 60） */
export const BUILTIN_TASKS: Task[] = [...LEVEL1_TASKS, ...LEVEL2_TASKS, ...LEVEL3_TASKS]

export { LEVEL1_TASKS, LEVEL2_TASKS, LEVEL3_TASKS }
