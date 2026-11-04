<script setup lang="ts">
import { computed } from 'vue'
import { state } from '@/game/core'
import HomeView from '@/views/HomeView.vue'
import SetupView from '@/views/SetupView.vue'
import GameView from '@/views/GameView.vue'
import CollectionView from '@/views/CollectionView.vue'
import ToastBar from '@/components/ui/ToastBar.vue'

const screen = computed(() => state.screen)
</script>

<template>
  <div class="app-shell">
    <div class="ambient">
      <span class="orb orb-1" />
      <span class="orb orb-2" />
      <span class="orb orb-3" />
      <span class="grain" />
    </div>

    <main class="app-main">
      <Transition name="screen" mode="out-in">
        <HomeView v-if="screen === 'home'" key="home" />
        <SetupView v-else-if="screen === 'setup'" key="setup" />
        <GameView v-else-if="screen === 'game'" key="game" />
        <CollectionView v-else key="collection" />
      </Transition>
    </main>

    <ToastBar />
  </div>
</template>

<style scoped lang="scss">
.app-shell {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  overflow: hidden;
}

.app-main {
  position: relative;
  z-index: 1;
  flex: 1;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
  padding: calc(12px + var(--safe-top)) 16px calc(16px + var(--safe-bottom));
}

.ambient {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(70px);
  opacity: 0.55;
  animation: floatSlow 12s ease-in-out infinite;
}

.orb-1 {
  width: 320px;
  height: 320px;
  top: -80px;
  left: -60px;
  background: radial-gradient(circle, rgba(122, 24, 48, 0.9), transparent 70%);
}

.orb-2 {
  width: 340px;
  height: 340px;
  top: 30%;
  right: -110px;
  background: radial-gradient(circle, rgba(59, 32, 80, 0.85), transparent 70%);
  animation-delay: -4s;
}

.orb-3 {
  width: 300px;
  height: 300px;
  bottom: -90px;
  left: 20%;
  background: radial-gradient(circle, rgba(230, 185, 128, 0.22), transparent 70%);
  animation-delay: -8s;
}

.grain {
  position: absolute;
  inset: 0;
  opacity: 0.05;
  background-image: repeating-linear-gradient(
    0deg,
    rgba(255, 255, 255, 0.5) 0px,
    rgba(255, 255, 255, 0.5) 1px,
    transparent 1px,
    transparent 3px
  );
}

.screen-enter-active,
.screen-leave-active {
  transition: opacity 0.32s ease, transform 0.32s ease;
}

.screen-enter-from {
  opacity: 0;
  transform: translateY(14px) scale(0.99);
}

.screen-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.99);
}
</style>
