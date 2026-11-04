<script setup lang="ts">
import { computed } from 'vue'
import { CONTACT_META, LEVEL_META } from '@/data/constants'
import { state } from '@/game/core'
import { chooseTask, completeTask, replaceCurrent, revealMystery, skipTask, useSkipCard } from '@/game/store'
import BaseModal from '@/components/ui/BaseModal.vue'

const draw = computed(() => state.draw)
const task = computed(() => (draw.value?.current ? draw.value.current : null))
const hidden = computed(() => !!draw.value?.hidden)

const levelMeta = computed(() => (draw.value ? LEVEL_META[draw.value.level] : LEVEL_META.normal))
const actorName = computed(() =>
  draw.value && state.game ? state.game.players[draw.value.actor].name : ''
)
const canUseSkipCard = computed(() => {
  if (!state.game || !draw.value) return false
  return state.game.players[draw.value.actor].skipCards > 0
})

const sourceLabel = computed(() => {
  switch (draw.value?.source) {
    case 'lucky':
      return '幸运卡'
    case 'choice':
      return '自由选择'
    case 'mystery':
      return '神秘卡'
    case 'custom':
      return '自定义事件'
    default:
      return levelMeta.value.label
  }
})
</script>

<template>
  <BaseModal
    :open="!!draw"
    :closable="false"
    :title="hidden ? '神秘任务' : sourceLabel"
    :subtitle="hidden ? '翻开之前，谁也不知道会是什么' : `${actorName} 的任务`"
  >
    <!-- 神秘卡：先翻牌 -->
    <div v-if="hidden" class="mystery">
      <button class="mystery-card" type="button" @click="revealMystery">
        <span class="mystery-mark">?</span>
        <span class="mystery-hint">点击翻开</span>
      </button>
      <p class="note">翻开后仍可跳过，任何时候都可以说不。</p>
    </div>

    <template v-else-if="task">
      <div v-if="draw?.double" class="double-banner">♡♡ 双倍挑战 · 双方共同完成</div>

      <div class="card" :class="task.level">
        <div class="card-top">
          <span class="pill" :style="{ color: LEVEL_META[task.level].accent }">
            {{ LEVEL_META[task.level].label }} · {{ LEVEL_META[task.level].sub }}
          </span>
          <span class="intensity">
            <i v-for="n in 5" :key="n" :class="{ on: n <= task.intensity }" />
          </span>
        </div>
        <h3 class="card-title serif">{{ task.title }}</h3>
        <p class="card-content">{{ task.content }}</p>
        <div class="card-meta">
          <span class="chip">{{ task.category }}</span>
          <span class="chip">⏱ {{ task.duration }}</span>
          <span class="chip contact">{{ CONTACT_META[task.contactType].label }}</span>
        </div>
        <p class="contact-hint">{{ CONTACT_META[task.contactType].hint }}</p>
      </div>

      <!-- 自选卡：三选一 -->
      <div v-if="draw && draw.source === 'choice' && draw.tasks.length > 1" class="choice-list">
        <button
          v-for="(t, i) in draw.tasks"
          :key="t.id"
          type="button"
          class="choice"
          :class="{ active: draw.current?.id === t.id }"
          @click="chooseTask(i)"
        >
          <strong>{{ i + 1 }}</strong>
          <span>{{ t.title }}</span>
        </button>
      </div>

      <p class="note">任何时候感到不适都可以直接跳过，不需要解释。</p>
    </template>

    <template #footer>
      <template v-if="hidden">
        <button class="btn ghost" type="button" @click="revealMystery">翻开</button>
        <button class="btn subtle" type="button" @click="skipTask">跳过</button>
      </template>
      <template v-else>
        <button class="btn ghost" type="button" @click="replaceCurrent">换一张</button>
        <button v-if="canUseSkipCard" class="btn subtle" type="button" @click="useSkipCard">
          用免任务卡
        </button>
        <button v-else class="btn subtle" type="button" @click="skipTask">跳过</button>
        <button class="btn primary" type="button" @click="completeTask">完成</button>
      </template>
    </template>
  </BaseModal>
</template>


<style scoped lang="scss">
.double-banner {
  margin-bottom: 12px;
  padding: 8px 14px;
  border-radius: 12px;
  font-size: 12.5px;
  letter-spacing: 0.06em;
  text-align: center;
  color: #ffe3b0;
  background: linear-gradient(90deg, rgba(232, 99, 143, 0.28), rgba(230, 185, 128, 0.2));
  border: 1px solid rgba(230, 185, 128, 0.35);
}

.card {
  position: relative;
  padding: 20px 18px 16px;
  border-radius: 20px;
  background: linear-gradient(160deg, rgba(255, 255, 255, 0.09), rgba(255, 255, 255, 0.02));
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
  animation: fadeUp 0.42s cubic-bezier(0.2, 0.9, 0.3, 1) both;

  &.advanced {
    border-color: rgba(232, 99, 143, 0.4);
    box-shadow: 0 18px 44px rgba(232, 99, 143, 0.18);
  }

  &.spicy {
    border-color: rgba(176, 51, 79, 0.55);
    box-shadow: 0 18px 48px rgba(176, 51, 79, 0.3);
  }
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.pill {
  font-size: 11.5px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.intensity {
  display: inline-flex;
  gap: 3px;

  i {
    width: 5px;
    height: 12px;
    border-radius: 3px;
    background: rgba(255, 255, 255, 0.14);

    &.on {
      background: linear-gradient(180deg, #ffe3b0, #e8638f);
    }
  }
}

.card-title {
  font-size: 21px;
  line-height: 1.4;
  color: var(--text-strong);
  margin-bottom: 10px;
}

.card-content {
  font-size: 14.5px;
  line-height: 1.85;
  color: var(--text);
  white-space: pre-wrap;
}

.card-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 14px;
}

.contact-hint {
  margin-top: 10px;
  font-size: 11.5px;
  color: var(--text-faint);
  letter-spacing: 0.04em;
}

.choice-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 14px;
}

.choice {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 14px;
  font-size: 13px;
  text-align: left;
  color: var(--text-dim);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.2s ease;

  strong {
    font-family: var(--font-display);
    color: var(--gold);
  }

  &.active {
    color: var(--text-strong);
    border-color: rgba(230, 185, 128, 0.5);
    background: rgba(230, 185, 128, 0.14);
  }
}

.mystery {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 0;
}

.mystery-card {
  width: 168px;
  height: 228px;
  border-radius: 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: linear-gradient(150deg, #4b1128, #1d0a14 70%);
  border: 1px solid rgba(230, 185, 128, 0.4);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.55);
  animation: floatSlow 4s ease-in-out infinite;
}

.mystery-mark {
  font-family: var(--font-display);
  font-size: 62px;
  color: var(--gold);
  text-shadow: 0 0 24px rgba(230, 185, 128, 0.5);
}

.mystery-hint {
  font-size: 11.5px;
  letter-spacing: 0.22em;
  color: var(--text-faint);
}

.note {
  margin-top: 14px;
  font-size: 11.5px;
  line-height: 1.7;
  text-align: center;
  color: var(--text-faint);
}
</style>
