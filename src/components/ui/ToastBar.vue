<script setup lang="ts">
import { state } from '@/game/core'
</script>

<template>
  <Transition name="toast">
    <div v-if="state.toast" class="toast-wrap">
      <div class="toast glass">{{ state.toast }}</div>
    </div>
  </Transition>
</template>

<style scoped lang="scss">
.toast-wrap {
  position: fixed;
  left: 50%;
  bottom: calc(88px + var(--safe-bottom));
  transform: translateX(-50%);
  z-index: 60;
  pointer-events: none;
  width: max-content;
  max-width: 88vw;
}

.toast {
  padding: 11px 20px;
  font-size: 13.5px;
  letter-spacing: 0.03em;
  color: var(--gold-bright);
  text-align: center;
  border-color: var(--glass-border-strong);
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.24s ease, transform 0.24s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 10px);
}

.toast-enter-to {
  transform: translate(-50%, 0);
}
</style>
