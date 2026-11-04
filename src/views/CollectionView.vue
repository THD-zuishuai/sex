<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { CATEGORIES, CONTACT_META, LEVEL_META, TAG_LABELS } from '@/data/constants'
import { allTasks, isDisabled, showToast, state, stats } from '@/game/core'
import {
  addCustomEvent,
  addCustomTask,
  exportJson,
  importJson,
  removeCustomEvent,
  removeCustomTask,
  toggleBannedTag,
  toggleDisabled,
  toggleFavorite
} from '@/game/store'
import type { CustomEvent, Task, TaskLevel } from '@/types'

type Tab = 'tasks' | 'custom' | 'events' | 'io'

const tab = ref<Tab>('tasks')
const keyword = ref('')
const levelFilter = ref<TaskLevel | 'all'>('all')
const categoryFilter = ref<string>('all')
const onlyFavorite = ref(false)
const onlyDisabled = ref(false)

const levels: (TaskLevel | 'all')[] = ['all', 'normal', 'advanced', 'spicy']
const draftLevels: TaskLevel[] = ['normal', 'advanced', 'spicy']
const tagKeys = computed(() => Object.keys(TAG_LABELS))

const filtered = computed(() => {
  const kw = keyword.value.trim()
  return allTasks.value.filter((t) => {
    if (levelFilter.value !== 'all' && t.level !== levelFilter.value) return false
    if (categoryFilter.value !== 'all' && t.category !== categoryFilter.value) return false
    if (onlyFavorite.value && !state.prefs.favoriteIds.includes(t.id)) return false
    if (onlyDisabled.value && !isDisabled(t)) return false
    if (kw && !`${t.title}${t.content}${t.category}`.includes(kw)) return false
    return true
  })
})

const visibleList = computed(() => filtered.value.slice(0, 60))

/* ------------------------------ 自定义任务 ------------------------------ */

const draft = reactive({
  level: 'normal' as TaskLevel,
  category: '自定义',
  title: '',
  content: '',
  duration: '3 分钟',
  intensity: 3,
  contactType: 'optional' as Task['contactType'],
  tags: 'consent' as string
})

function submitTask(): void {
  if (!draft.title.trim() || !draft.content.trim()) {
    showToast('请填写标题与内容')
    return
  }
  addCustomTask({
    id: `cust-${Date.now()}`,
    level: draft.level,
    category: draft.category,
    title: draft.title.trim(),
    content: draft.content.trim(),
    duration: draft.duration.trim() || '3 分钟',
    tags: draft.tags
      .split(/[,，\s]+/)
      .map((t) => t.trim())
      .filter(Boolean),
    intensity: Number(draft.intensity),
    contactType: draft.contactType
  })
  draft.title = ''
  draft.content = ''
  showToast('已加入牌堆')
}

/* ------------------------------ 自定义事件 ------------------------------ */

const eventDraft = reactive({ text: '', effect: 'none' as CustomEvent['effect'] })
const EFFECT_LABELS: Record<CustomEvent['effect'], string> = {
  none: '无额外效果',
  forward1: '前进 1 格',
  forward2: '前进 2 格',
  back1: '后退 1 格',
  again: '再掷一次',
  lucky: '自选等级抽卡'
}

function submitEvent(): void {
  if (!eventDraft.text.trim()) {
    showToast('请填写事件内容')
    return
  }
  addCustomEvent(eventDraft.text.trim(), eventDraft.effect)
  eventDraft.text = ''
  showToast('事件已添加')
}

/* ------------------------------ 导入导出 ------------------------------ */

const ioText = ref('')

function doExport(): void {
  ioText.value = exportJson()
  showToast('已生成 JSON，可复制保存')
}

function copyExport(): void {
  if (!ioText.value) doExport()
  navigator.clipboard
    ?.writeText(ioText.value)
    .then(() => showToast('已复制到剪贴板'))
    .catch(() => showToast('复制失败，请手动选择'))
}

function doImport(): void {
  if (!ioText.value.trim()) {
    showToast('请先粘贴 JSON')
    return
  }
  try {
    const res = importJson(ioText.value)
    showToast(`导入完成：${res.tasks} 张任务 / ${res.favorites} 个收藏 / ${res.events} 个事件`)
  } catch {
    showToast('JSON 格式有误')
  }
}

function back(): void {
  state.screen = state.game ? 'game' : 'home'
}
</script>

<template>
  <div class="collection">
    <header class="top">
      <button class="icon-btn" type="button" aria-label="返回" @click="back">←</button>
      <div class="top-mid">
        <h1 class="title serif">任务库</h1>
        <p class="sub">{{ stats.available }} / {{ stats.total + stats.custom }} 张可用</p>
      </div>
      <span class="icon-btn ghost" aria-hidden="true">♡</span>
    </header>

    <nav class="tabs">
      <button type="button" :class="{ on: tab === 'tasks' }" @click="tab = 'tasks'">图鉴</button>
      <button type="button" :class="{ on: tab === 'custom' }" @click="tab = 'custom'">自定义</button>
      <button type="button" :class="{ on: tab === 'events' }" @click="tab = 'events'">事件</button>
      <button type="button" :class="{ on: tab === 'io' }" @click="tab = 'io'">导入导出</button>
    </nav>

    <!-- 图鉴 -->
    <template v-if="tab === 'tasks'">
      <section class="filters">
        <input v-model="keyword" class="input" type="search" placeholder="搜索标题 / 内容" />
        <div class="chips">
          <button
            v-for="lv in levels"
            :key="lv"
            type="button"
            class="chip"
            :class="{ on: levelFilter === lv }"
            @click="levelFilter = lv"
          >
            {{ lv === 'all' ? '全部等级' : LEVEL_META[lv].label }}
          </button>
          <button type="button" class="chip" :class="{ on: onlyFavorite }" @click="onlyFavorite = !onlyFavorite">
            ♡ 仅收藏
          </button>
          <button type="button" class="chip" :class="{ on: onlyDisabled }" @click="onlyDisabled = !onlyDisabled">
            仅已禁用
          </button>
        </div>
        <select v-model="categoryFilter" class="input">
          <option value="all">全部分类</option>
          <option v-for="c in CATEGORIES" :key="c" :value="c">{{ c }}</option>
        </select>
      </section>

      <p class="count">共 {{ filtered.length }} 张{{ filtered.length > 60 ? '，先展示前 60 张' : '' }}</p>

      <ul class="task-list">
        <li v-for="t in visibleList" :key="t.id" class="task glass" :class="[t.level, { off: isDisabled(t) }]">
          <div class="task-head">
            <span class="lv">{{ LEVEL_META[t.level].label }}</span>
            <span class="cat">{{ t.category }}</span>
            <span class="grow" />
            <button
              type="button"
              class="icon"
              :class="{ active: state.prefs.favoriteIds.includes(t.id) }"
              aria-label="收藏"
              @click="toggleFavorite(t.id)"
            >
              ♡
            </button>
            <button type="button" class="icon" aria-label="禁用" @click="toggleDisabled(t.id)">
              {{ isDisabled(t) ? '↺' : '⊘' }}
            </button>
          </div>
          <p class="task-title">{{ t.title }}</p>
          <p class="task-content">{{ t.content }}</p>
          <div class="task-foot">
            <span>{{ t.duration }}</span>
            <span>{{ CONTACT_META[t.contactType].label }}</span>
            <span class="dots">
              <i v-for="n in 5" :key="n" :class="{ on: n <= t.intensity }" />
            </span>
          </div>
        </li>
        <li v-if="!filtered.length" class="empty">没有匹配的任务</li>
      </ul>

      <section class="ban glass">
        <p class="section-label">禁止出现的标签</p>
        <p class="hint">勾选后，含此标签的任务不会再被抽到，随时可以改回来。</p>
        <div class="chips">
          <button
            v-for="key in tagKeys"
            :key="key"
            type="button"
            class="chip tag"
            :class="{ on: state.prefs.bannedTags.includes(key) }"
            @click="toggleBannedTag(key)"
          >
            {{ TAG_LABELS[key] }}
          </button>
        </div>
      </section>
    </template>

    <!-- 自定义任务 -->
    <template v-else-if="tab === 'custom'">
      <section class="form glass">
        <p class="section-label">新增任务卡</p>
        <label class="field">
          <span>等级</span>
          <select v-model="draft.level" class="input">
            <option v-for="lv in draftLevels" :key="lv" :value="lv">{{ LEVEL_META[lv].label }}</option>
          </select>
        </label>
        <label class="field">
          <span>分类</span>
          <select v-model="draft.category" class="input">
            <option v-for="c in CATEGORIES" :key="c" :value="c">{{ c }}</option>
          </select>
        </label>
        <label class="field">
          <span>标题</span>
          <input v-model="draft.title" class="input" type="text" placeholder="一句话概括" />
        </label>
        <label class="field">
          <span>内容</span>
          <textarea v-model="draft.content" class="input" rows="3" placeholder="具体怎么玩" />
        </label>
        <label class="field">
          <span>时长</span>
          <input v-model="draft.duration" class="input" type="text" placeholder="例如 3 分钟" />
        </label>
        <label class="field">
          <span>强度</span>
          <input v-model.number="draft.intensity" class="input" type="range" min="1" max="5" step="1" />
        </label>
        <label class="field">
          <span>接触</span>
          <select v-model="draft.contactType" class="input">
            <option v-for="(meta, key) in CONTACT_META" :key="key" :value="key">{{ meta.label }}</option>
          </select>
        </label>
        <label class="field">
          <span>标签</span>
          <input v-model="draft.tags" class="input" type="text" placeholder="逗号分隔，如 consent, kiss" />
        </label>
        <button class="btn primary" type="button" @click="submitTask">加入牌堆</button>
      </section>

      <p class="section-label">我的自定义卡（{{ state.prefs.customTasks.length }}）</p>
      <ul class="task-list">
        <li v-for="t in state.prefs.customTasks" :key="t.id" class="task glass">
          <div class="task-head">
            <span class="lv">{{ LEVEL_META[t.level].label }}</span>
            <span class="cat">{{ t.category }}</span>
            <span class="grow" />
            <button type="button" class="icon" aria-label="删除" @click="removeCustomTask(t.id)">✕</button>
          </div>
          <p class="task-title">{{ t.title }}</p>
          <p class="task-content">{{ t.content }}</p>
        </li>
        <li v-if="!state.prefs.customTasks.length" class="empty">还没有自定义卡</li>
      </ul>
    </template>

    <!-- 自定义事件 -->
    <template v-else-if="tab === 'events'">
      <section class="form glass">
        <p class="section-label">新增事件格文案</p>
        <label class="field">
          <span>内容</span>
          <textarea v-model="eventDraft.text" class="input" rows="2" placeholder="踩到事件格时显示的文字" />
        </label>
        <label class="field">
          <span>效果</span>
          <select v-model="eventDraft.effect" class="input">
            <option v-for="(label, key) in EFFECT_LABELS" :key="key" :value="key">{{ label }}</option>
          </select>
        </label>
        <button class="btn primary" type="button" @click="submitEvent">添加事件</button>
      </section>

      <ul class="event-list">
        <li v-for="e in state.prefs.customEvents" :key="e.id" class="event glass">
          <div class="event-body">
            <p class="event-text">{{ e.text }}</p>
            <p class="event-effect">{{ EFFECT_LABELS[e.effect] }}</p>
          </div>
          <button type="button" class="icon" aria-label="删除" @click="removeCustomEvent(e.id)">✕</button>
        </li>
        <li v-if="!state.prefs.customEvents.length" class="empty">还没有自定义事件</li>
      </ul>
    </template>

    <!-- 导入导出 -->
    <template v-else>
      <section class="form glass">
        <p class="section-label">备份与恢复</p>
        <p class="hint">导出内容包含收藏、禁用、自定义任务与自定义事件，不含对局进度，仍只保存在你自己的设备上。</p>
        <div class="io-actions">
          <button class="btn ghost" type="button" @click="doExport">生成 JSON</button>
          <button class="btn ghost" type="button" @click="copyExport">复制</button>
        </div>
        <textarea v-model="ioText" class="input mono" rows="10" placeholder="在这里粘贴 JSON 后点击导入" />
        <button class="btn primary" type="button" @click="doImport">导入</button>
      </section>
    </template>
  </div>
</template>

<style scoped lang="scss">
.collection {
  display: flex;
  flex-direction: column;
  gap: 14px;
  animation: fadeUp 0.42s ease both;
}

.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 4px;
}

.top-mid {
  text-align: center;
}

.title {
  font-size: 20px;
  letter-spacing: 0.14em;
  color: var(--gold-bright);
}

.sub {
  font-size: 11.5px;
  letter-spacing: 0.08em;
  color: var(--text-faint);
}

.icon-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 15px;
  color: var(--text-dim);
  border: 1px solid var(--glass-border);
  background: rgba(255, 255, 255, 0.04);
  transition: all 0.16s ease;

  &:hover {
    color: var(--gold-bright);
    border-color: var(--glass-border-strong);
  }

  &.ghost {
    visibility: hidden;
  }
}

.tabs {
  display: flex;
  gap: 6px;
  padding: 5px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);

  button {
    flex: 1;
    padding: 8px 0;
    border-radius: 999px;
    font-size: 13px;
    color: var(--text-dim);
    transition: all 0.18s ease;

    &.on {
      color: #2a0a12;
      background: linear-gradient(135deg, #f3d3a3, #e6b980 55%, #c08e57);
      box-shadow: 0 6px 16px rgba(230, 185, 128, 0.28);
      font-weight: 600;
    }
  }
}

.filters,
.form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.form {
  padding: 16px;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.count {
  font-size: 12px;
  letter-spacing: 0.06em;
  color: var(--text-faint);
}

.task-list,
.event-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.task {
  padding: 13px 15px 12px;
  border-left: 3px solid var(--glass-border);
  display: flex;
  flex-direction: column;
  gap: 7px;

  &.normal {
    border-left-color: var(--pink);
  }

  &.advanced {
    border-left-color: var(--gold);
  }

  &.spicy {
    border-left-color: var(--rose);
  }

  &.off {
    opacity: 0.4;
    filter: grayscale(0.6);
  }
}

.task-head {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  letter-spacing: 0.08em;
}

.lv {
  color: var(--gold-bright);
}

.cat {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  color: var(--text-dim);
}

.grow {
  flex: 1;
}

.icon {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 13px;
  color: var(--text-faint);
  transition: all 0.16s ease;

  &:hover {
    color: var(--gold-bright);
    background: rgba(255, 255, 255, 0.07);
  }

  &.active {
    color: var(--pink-hot);
  }
}

.task-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
}

.task-content {
  font-size: 13px;
  line-height: 1.66;
  color: var(--text-dim);
}

.task-foot {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 11.5px;
  color: var(--text-faint);
}

.dots {
  margin-left: auto;
  display: flex;
  gap: 3px;

  i {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.16);

    &.on {
      background: var(--pink-hot);
    }
  }
}

.ban {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.chip.tag {
  font-size: 12px;
}

.event {
  padding: 13px 15px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.event-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.event-text {
  font-size: 14px;
  line-height: 1.6;
}

.event-effect {
  font-size: 11.5px;
  color: var(--gold);
  opacity: 0.8;
}

.io-actions {
  display: flex;
  gap: 8px;

  .btn {
    flex: 1;
    padding: 10px 0;
    font-size: 13.5px;
  }
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;

  > span {
    font-size: 12px;
    letter-spacing: 0.1em;
    color: var(--text-faint);
  }
}

.form > .btn.primary {
  margin-top: 4px;
  padding: 12px 0;
}
</style>
