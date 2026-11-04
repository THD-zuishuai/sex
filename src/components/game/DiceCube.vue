<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  value: number
  rolling: boolean
  disabled: boolean
  color: string
}>()

const emit = defineEmits<{ (e: 'roll'): void }>()

/** 点数对应的点位布局（3×3 网格，1-9 索引） */
const PIP_MAP: Record<number, number[]> = {
  1: [5],
  2: [1, 9],
  3: [1, 5, 9],
  4: [1, 3, 7, 9],
  5: [1, 3, 5, 7, 9],
  6: [1, 3, 4, 6, 7, 9]
}

const pips = computed(() => {
  const n = props.value >= 1 && props.value <= 6 ? props.value : 0
  return PIP_MAP[n] ?? []
})
</script>

<template>
  <button
    class="dice"
    type="button"
    :class="{ rolling, disabled }"
    :disabled="disabled || rolling"
    aria-label="掷骰子"
    @click="emit('roll')"
  >
    <span class="dice-glow" :style="{ background: `radial-gradient(circle, ${color}55, transparent 70%)` }" />
    <span class="dice-face">
      <span v-if="!value" class="dice-idle">掷</span>
      <span v-else class="pip-grid">
        <span v-for="i in 9" :key="i" class="pip-cell">
          <span v-if="pips.includes(i)" class="pip" :style="{ background: color }" />
        </span>
      </span>
    </span>
    <span class="dice-shadow" />
  </button>
</template>

<style scoped lang="scss">
.dice {
  position: relative;
  width: 84px;
  height: 84px;
  border-radius: 22px;
  padding: 0;
  background: linear-gradient(150deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.02));
  border: 1px solid rgba(255, 255, 255, 0.22);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3), inset 0 -8px 18px rgba(0, 0, 0, 0.4),
    0 12px 26px rgba(0, 0, 0, 0.5);
  transition: transform 0.18s ease, box-shadow 0.2s ease;
  backdrop-filter: blur(10px);

  &:active:not(:disabled) {
    transform: scale(0.94);
  }

  &.disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  &.rolling {
    animation: diceShake 0.16s linear infinite;
  }
}

.dice-glow {
  position: absolute;
  inset: -22px;
  border-radius: 50%;
  filter: blur(10px);
  opacity: 0.8;
  animation: pulseGlow 2.4s ease-in-out infinite;
  pointer-events: none;
}

.dice-face {
  position: absolute;
  inset: 9px;
  border-radius: 15px;
  background: linear-gradient(160deg, #fdf7ee 0%, #efe1cd 55%, #d9c3a6 100%);
  display: grid;
  place-items: center;
  box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.8), inset 0 -3px 8px rgba(122, 90, 50, 0.35);
}

.dice-idle {
  font-family: var(--font-display);
  font-size: 24px;
  color: #6b4a2a;
  letter-spacing: 0.1em;
}

.pip-grid {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
  padding: 7px;
  gap: 1px;
}

.pip-cell {
  display: grid;
  place-items: center;
}

.pip {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  box-shadow: inset 0 -1px 2px rgba(0, 0, 0, 0.35);
}

.dice-shadow {
  position: absolute;
  left: 50%;
  bottom: -14px;
  width: 56px;
  height: 10px;
  transform: translateX(-50%);
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  filter: blur(6px);
}

@keyframes diceShake {
  0% {
    transform: rotate(-7deg) translateY(0);
  }
  50% {
    transform: rotate(7deg) translateY(-4px);
  }
  100% {
    transform: rotate(-7deg) translateY(0);
  }
}
</style>
