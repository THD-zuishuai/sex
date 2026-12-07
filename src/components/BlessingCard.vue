<script setup lang="ts">
/**
 * 圣诞祝福卡：开礼物后弹出。真状态（可关闭、可再次点开），不是纯视觉假象。
 */
import { watch, ref } from 'vue';

const props = defineProps<{ open: boolean; text: string }>();
const emit = defineEmits<{ (e: 'close'): void }>();

const shown = ref(false);

watch(
  () => props.open,
  (v) => {
    shown.value = v;
  }
);

function close() {
  shown.value = false;
  emit('close');
}
</script>

<template>
  <Transition name="fade">
    <div v-if="shown" class="mask" data-ui @click.self="close">
      <div class="card" role="dialog" aria-modal="true" aria-label="圣诞祝福">
        <div class="shine"></div>
        <p class="kicker">A GIFT FOR YOU</p>
        <div class="rule">
          <span></span>
          <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
            <path
              d="M12 1.6l2.4 7.2 7.2 2.4-7.2 2.4-2.4 7.2-2.4-7.2L2.4 11.2l7.2-2.4z"
              fill="#ffd88a"
            />
          </svg>
          <span></span>
        </div>
        <h2>圣诞快乐</h2>
        <p class="msg">{{ text }}</p>
        <p class="sign">— With love, tonight —</p>
        <button class="ok" @click="close">收下这份祝福</button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.mask {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px;
  background: rgba(3, 8, 16, 0.62);
  -webkit-backdrop-filter: blur(7px);
  backdrop-filter: blur(7px);
}

.card {
  position: relative;
  width: 100%;
  max-width: 320px;
  padding: 30px 24px 26px;
  text-align: center;
  border-radius: 22px;
  border: 1px solid rgba(255, 214, 140, 0.42);
  background:
    radial-gradient(120% 80% at 50% -10%, rgba(255, 206, 128, 0.16), transparent 60%),
    linear-gradient(165deg, #0d2b2c 0%, #08201f 52%, #06121c 100%);
  box-shadow:
    0 26px 60px rgba(0, 0, 0, 0.6),
    0 0 0 6px rgba(255, 214, 140, 0.04),
    inset 0 1px 0 rgba(255, 240, 200, 0.16);
  animation: cardIn 0.5s cubic-bezier(0.2, 0.9, 0.3, 1.1) both;
  overflow: hidden;
}

.shine {
  position: absolute;
  inset: -40% -60% auto -60%;
  height: 120%;
  background: radial-gradient(50% 50% at 50% 0%, rgba(255, 226, 168, 0.14), transparent 70%);
  pointer-events: none;
}

.kicker {
  font-size: 9.5px;
  letter-spacing: 0.36em;
  text-indent: 0.36em;
  color: rgba(255, 216, 138, 0.66);
  margin-bottom: 12px;
}

.rule {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 14px;
}

.rule span {
  width: 46px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 214, 140, 0.7), transparent);
}

h2 {
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-indent: 0.14em;
  color: #ffeec8;
  margin-bottom: 14px;
  text-shadow: 0 2px 18px rgba(255, 186, 92, 0.35);
}

.msg {
  font-size: 14px;
  line-height: 2;
  letter-spacing: 0.06em;
  color: rgba(240, 236, 226, 0.86);
  min-height: 3em;
}

.sign {
  margin-top: 14px;
  font-family: var(--font-display);
  font-style: italic;
  font-size: 11.5px;
  letter-spacing: 0.14em;
  color: rgba(255, 216, 138, 0.5);
}

.ok {
  margin-top: 22px;
  width: 100%;
  min-height: 46px;
  border-radius: 999px;
  font-size: 13px;
  letter-spacing: 0.16em;
  color: #1b1206;
  background: linear-gradient(180deg, #ffe9b6 0%, #f0bf6d 55%, #d99b41 100%);
  box-shadow:
    0 10px 26px rgba(240, 180, 80, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.ok:active {
  transform: scale(0.97);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.28s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
