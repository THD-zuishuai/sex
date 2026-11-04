<script setup lang="ts">
import { computed } from 'vue'
import { state } from '@/game/core'
import { dismissSpecial, useSpecial } from '@/game/store'
import BaseModal from '@/components/ui/BaseModal.vue'

const card = computed(() => state.special)
const eventText = computed(() => state.customEventText)
/** 这些卡需要先确认效果，再抽卡 */
const CONFIRM_FIRST = ['skip']
const showConfirm = computed(() => !!card.value && CONFIRM_FIRST.includes(card.value.id))
</script>

<template>
  <BaseModal :open="!!card" :closable="false" title="特殊卡" :subtitle="card?.name">
    <div v-if="card" class="special" :class="card.id">
      <div class="icon">{{ card.icon }}</div>
      <h3 class="name serif">{{ card.name }}</h3>
      <p class="desc">{{ card.description }}</p>

      <div v-if="eventText" class="event">
        <span class="event-label">本回合事件</span>
        <p>{{ eventText }}</p>
      </div>

      <div v-if="card.id === 'custom'" class="event-hint">
        事件来自你们的自定义列表，可在「任务库 → 自定义事件」中增删。
      </div>
    </div>

    <template #footer>
      <button class="btn ghost" type="button" @click="dismissSpecial">放弃这张</button>
      <button v-if="showConfirm" class="btn primary" type="button" @click="useSpecial">收下</button>
      <button v-else class="btn primary" type="button" @click="useSpecial">立即使用</button>
    </template>
  </BaseModal>
</template>

<style scoped lang="scss">
.special {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 6px 0 2px;
}

.icon {
  width: 76px;
  height: 76px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-family: var(--font-display);
  font-size: 28px;
  letter-spacing: 0.06em;
  color: var(--gold-bright);
  background: radial-gradient(circle at 34% 28%, rgba(255, 255, 255, 0.22), rgba(232, 99, 143, 0.22) 60%, rgba(0, 0, 0, 0.2));
  border: 1px solid rgba(230, 185, 128, 0.45);
  box-shadow: 0 0 0 6px rgba(230, 185, 128, 0.07), 0 12px 30px rgba(0, 0, 0, 0.5);
  animation: popIn 0.4s cubic-bezier(0.2, 1.4, 0.4, 1) both;
}

.name {
  margin-top: 14px;
  font-size: 19px;
  color: var(--text-strong);
  letter-spacing: 0.08em;
}

.desc {
  margin-top: 8px;
  font-size: 13.5px;
  line-height: 1.8;
  color: var(--text-dim);
  max-width: 22em;
}

.event {
  width: 100%;
  margin-top: 16px;
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px dashed rgba(230, 185, 128, 0.35);
  text-align: left;

  p {
    font-size: 13.5px;
    line-height: 1.75;
    color: var(--text-strong);
  }
}

.event-label {
  display: block;
  margin-bottom: 6px;
  font-size: 10.5px;
  letter-spacing: 0.18em;
  color: var(--gold);
  text-transform: uppercase;
}

.event-hint {
  margin-top: 12px;
  font-size: 11.5px;
  line-height: 1.7;
  color: var(--text-faint);
}

.special.skip .icon {
  color: #b8e0ff;
  border-color: rgba(111, 183, 232, 0.5);
  box-shadow: 0 0 0 6px rgba(111, 183, 232, 0.08), 0 12px 30px rgba(0, 0, 0, 0.5);
}

.special.mystery .icon {
  color: #d0b8ff;
  border-color: rgba(180, 150, 255, 0.5);
}

.special.lucky .icon,
.special.wild .icon {
  color: #ffe3b0;
}
</style>
