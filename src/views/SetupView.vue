<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { MODE_META, TAG_LABELS } from '@/data/constants'
import { state, stats } from '@/game/core'
import { startGame, toggleBannedTag } from '@/game/store'
import type { GameMode } from '@/types'

const form = reactive({
  nameA: state.settings.names[0] || '她',
  nameB: state.settings.names[1] || '他',
  mode: state.settings.mode as GameMode,
  consent: false
})

const showSafety = ref(false)
const modes: GameMode[] = ['normal', 'advanced', 'progressive']
const error = ref('')

const bannedList = computed(() => Object.keys(TAG_LABELS))
const bannedCount = computed(() => state.prefs.bannedTags.length)

function back(): void {
  state.screen = 'home'
}

function submit(): void {
  const a = form.nameA.trim() || '她'
  const b = form.nameB.trim() || '他'
  if (a === b) {
    error.value = '两位玩家的昵称不能相同'
    return
  }
  if (!form.consent) {
    error.value = '请先确认双方已成年并自愿参与'
    return
  }
  error.value = ''
  startGame([a, b], form.mode)
}
</script>

<template>
  <div class="setup">
    <header class="head">
      <button class="back" type="button" aria-label="返回" @click="back">←</button>
      <div>
        <h1 class="title serif">准备开局</h1>
        <p class="sub">输入昵称，选择今晚的氛围</p>
      </div>
    </header>

    <section class="glass block">
      <p class="label">两位玩家</p>
      <div class="players">
        <label class="player a">
          <span class="dot" />
          <input v-model="form.nameA" maxlength="8" type="text" placeholder="她" />
        </label>
        <span class="vs">×</span>
        <label class="player b">
          <span class="dot" />
          <input v-model="form.nameB" maxlength="8" type="text" placeholder="他" />
        </label>
      </div>
      <p class="hint">最多 8 个字，先掷骰的一方先手</p>
    </section>

    <section class="block">
      <p class="label">游戏模式</p>
      <div class="mode-list">
        <button
          v-for="m in modes"
          :key="m"
          type="button"
          class="mode"
          :class="[m, { active: form.mode === m }]"
          @click="form.mode = m"
        >
          <div class="mode-head">
            <span class="mode-name">{{ MODE_META[m].name }}</span>
            <span class="mode-en">{{ MODE_META[m].en }}</span>
          </div>
          <p class="mode-desc">{{ MODE_META[m].desc }}</p>
          <p class="mode-hint">{{ MODE_META[m].hint }}</p>
        </button>
      </div>
    </section>

    <section class="glass block safety">
      <button class="safety-head" type="button" @click="showSafety = !showSafety">
        <span>
          <span class="label inline">安全设置</span>
          <span class="safety-sub">已禁用 {{ bannedCount }} 类标签 · 当前可用 {{ stats.available }} 张</span>
        </span>
        <span class="chev" :class="{ open: showSafety }">⌄</span>
      </button>

      <Transition name="fold">
        <div v-if="showSafety" class="tag-list">
          <button
            v-for="tag in bannedList"
            :key="tag"
            type="button"
            class="tag"
            :class="{ banned: state.prefs.bannedTags.includes(tag) }"
            @click="toggleBannedTag(tag)"
          >
            {{ TAG_LABELS[tag] }}
          </button>
        </div>
      </Transition>
      <p class="hint">点选任意标签即可彻底从牌堆中移除相关内容，随时可恢复。</p>
    </section>

    <label class="consent">
      <input v-model="form.consent" type="checkbox" />
      <span>
        我们均已年满 18 周岁，且在完全自愿的前提下开始这一局。<br />
        任何一方随时可以说「停」，对方必须立即停止。
      </span>
    </label>

    <p v-if="error" class="error">{{ error }}</p>

    <button class="btn primary big" type="button" @click="submit">开始游戏</button>
  </div>
</template>

<style scoped lang="scss">
.setup {
  display: flex;
  flex-direction: column;
  gap: 18px;
  animation: fadeUp 0.45s ease both;
}

.head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-top: 6px;
}

.back {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 16px;
  color: var(--text-dim);
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.title {
  font-size: 24px;
  color: var(--text-strong);
  letter-spacing: 0.04em;
}

.sub {
  margin-top: 3px;
  font-size: 11.5px;
  letter-spacing: 0.16em;
  color: var(--text-faint);
}

.block {
  padding: 16px;
  border-radius: 18px;
}

.label {
  display: block;
  font-size: 11px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--gold);
  opacity: 0.8;

  &.inline {
    display: inline;
  }
}

.players {
  margin-top: 12px;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 10px;
}

.player {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 12px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);

  input {
    width: 100%;
    min-width: 0;
    font-size: 14.5px;
    color: var(--text-strong);
    background: transparent;

    &::placeholder {
      color: var(--text-faint);
    }
  }

  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  &.a .dot {
    background: #e8638f;
    box-shadow: 0 0 10px rgba(232, 99, 143, 0.8);
  }

  &.b .dot {
    background: #6fb7e8;
    box-shadow: 0 0 10px rgba(111, 183, 232, 0.8);
  }

  &:focus-within {
    border-color: rgba(230, 185, 128, 0.5);
  }
}

.vs {
  font-family: var(--font-display);
  font-size: 15px;
  color: var(--text-faint);
}

.hint {
  margin-top: 10px;
  font-size: 11px;
  line-height: 1.7;
  color: var(--text-faint);
}

.mode-list {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mode {
  padding: 14px 16px;
  border-radius: 18px;
  text-align: left;
  color: var(--text-dim);
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  transition: all 0.24s ease;

  &.active {
    color: var(--text-strong);
    background: rgba(255, 255, 255, 0.07);
    border-color: rgba(230, 185, 128, 0.55);
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35), inset 0 0 0 1px rgba(230, 185, 128, 0.18);
  }

  &.advanced.active {
    border-color: rgba(232, 99, 143, 0.6);
  }

  &.progressive.active {
    border-color: rgba(176, 51, 79, 0.7);
  }
}

.mode-head {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.mode-name {
  font-size: 14.5px;
  letter-spacing: 0.05em;
}

.mode-en {
  font-size: 10px;
  letter-spacing: 0.26em;
  text-transform: uppercase;
  color: var(--gold);
  opacity: 0.65;
}

.mode-desc {
  margin-top: 7px;
  font-size: 12.5px;
  line-height: 1.75;
}

.mode-hint {
  margin-top: 5px;
  font-size: 11px;
  color: var(--text-faint);
}

.safety {
  padding: 14px 16px;
}

.safety-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  text-align: left;
}

.safety-sub {
  display: block;
  margin-top: 5px;
  font-size: 11.5px;
  color: var(--text-faint);
}

.chev {
  font-size: 16px;
  color: var(--text-faint);
  transition: transform 0.24s ease;

  &.open {
    transform: rotate(180deg);
  }
}

.tag-list {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-height: 220px;
  overflow-y: auto;
  padding-right: 2px;
}

.tag {
  padding: 6px 11px;
  border-radius: 999px;
  font-size: 11.5px;
  color: var(--text-dim);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.18s ease;

  &.banned {
    color: #ff9db4;
    background: rgba(176, 51, 79, 0.22);
    border-color: rgba(176, 51, 79, 0.5);
    text-decoration: line-through;
  }
}

.fold-enter-active,
.fold-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
  transform-origin: top;
}

.fold-enter-from,
.fold-leave-to {
  opacity: 0;
  transform: scaleY(0.9);
}

.consent {
  display: flex;
  gap: 10px;
  padding: 14px 16px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid rgba(255, 255, 255, 0.08);
  cursor: pointer;

  input {
    margin-top: 2px;
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    accent-color: #e8638f;
  }

  span {
    font-size: 11.5px;
    line-height: 1.8;
    color: var(--text-dim);
  }
}

.error {
  font-size: 12px;
  color: #ff9db4;
  text-align: center;
}

.btn.big {
  padding: 16px;
  font-size: 15.5px;
  border-radius: 18px;
  flex-direction: column;
  gap: 3px;
}
</style>


