<script setup lang="ts">
defineProps<{
  open: boolean
  title?: string
  subtitle?: string
  closable?: boolean
}>()

const emit = defineEmits<{ (e: 'close'): void }>()
</script>

<template>
  <Transition name="modal">
    <div v-if="open" class="modal-backdrop" @click.self="closable !== false && emit('close')">
      <div class="modal-panel glass" :class="{ wide: $attrs.wide !== undefined }">
        <header v-if="title" class="modal-head">
          <div>
            <p class="modal-title serif">{{ title }}</p>
            <p v-if="subtitle" class="modal-sub">{{ subtitle }}</p>
          </div>
          <button v-if="closable !== false" class="close" type="button" aria-label="关闭" @click="emit('close')">
            ✕
          </button>
        </header>
        <div class="modal-body">
          <slot />
        </div>
        <footer v-if="$slots.footer" class="modal-foot">
          <slot name="footer" />
        </footer>
      </div>
    </div>
  </Transition>
</template>

<style scoped lang="scss">
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 16px;
  padding-bottom: calc(16px + var(--safe-bottom));
  background: rgba(6, 3, 8, 0.72);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.modal-panel {
  width: 100%;
  max-width: 520px;
  max-height: 86dvh;
  display: flex;
  flex-direction: column;
  background: var(--glass-strong);
  border-color: var(--glass-border-strong);
  animation: popIn 0.3s ease both;
  overflow: hidden;
}

.modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 20px 12px;
  border-bottom: 1px solid rgba(230, 185, 128, 0.16);
}

.modal-title {
  font-size: 18px;
  color: var(--gold-bright);
}

.modal-sub {
  margin-top: 4px;
  font-size: 12px;
  color: var(--text-faint);
  line-height: 1.6;
}

.close {
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 12px;
  color: var(--text-dim);
  background: rgba(255, 255, 255, 0.06);
}

.modal-body {
  padding: 16px 20px;
  overflow-y: auto;
  flex: 1;
}

.modal-foot {
  padding: 12px 20px calc(18px + var(--safe-bottom));
  border-top: 1px solid rgba(230, 185, 128, 0.14);
  display: flex;
  gap: 10px;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.26s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
