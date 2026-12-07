<script setup lang="ts">
/**
 * MERRY CHRISTMAS · 极光圣诞夜
 * 层级：天空渐变 → 极光/雪山(Landscape) → 星雪画布 → 文字&圣诞树 → 烟花画布 → 控制条
 */
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import Landscape from '@/components/Landscape.vue';
import ChristmasTree from '@/components/ChristmasTree.vue';
import BlessingCard from '@/components/BlessingCard.vue';
import { SceneEngine } from '@/scene/engine';
import { MusicBox } from '@/audio/musicBox';
import { TREE, VIEW } from '@/scene/tree';

const BLESSINGS = [
  '愿你今年许下的每个愿望，都在某个飘雪的夜里悄悄成真。',
  '愿所有美好，如约而至；愿所有等待，都有回响。',
  '星光不问赶路人，圣诞总会替你把灯留着。',
  '愿这个冬夜之后，你的世界依旧温暖、明亮、被人惦记。',
  '今晚的雪，替我把祝福轻轻落在你肩上。',
  '愿你所念皆如愿，所行化坦途，所遇皆温柔。'
];

const bgEl = ref<HTMLCanvasElement | null>(null);
const fxEl = ref<HTMLCanvasElement | null>(null);
const treeEl = ref<InstanceType<typeof ChristmasTree> | null>(null);
const titleEl = ref<HTMLElement | null>(null);

const musicOn = ref(false);
const cardOpen = ref(false);
const blessing = ref(BLESSINGS[0]);
const celebrating = ref(false);
const interacted = ref(false);

let engine: SceneEngine | null = null;
const music = new MusicBox();
let flashTimer = 0;

/* --------------------------- 视口高度（微信/iOS 工具栏） --------------------------- */

function syncHeight() {
  const h = Math.round(window.innerHeight);
  document.documentElement.style.setProperty('--app-h', `${h}px`);
  engine?.resize();
  fitTitle();
  syncAnchor();
}

/** 按实际字宽缩放标题，保证任何机型 / 字体回退下都不会横向溢出 */
function fitTitle() {
  const el = titleEl.value;
  if (!el) return;
  const avail = el.clientWidth - 14;
  if (avail <= 0) return;
  el.querySelectorAll<HTMLElement>('.t1, .t2').forEach((line) => {
    line.style.setProperty('--fit', '1');
    const w = line.scrollWidth;
    line.style.setProperty('--fit', w > avail ? (avail / w).toFixed(4) : '1');
  });
}

/** 把金尘环绕锚点对齐到圣诞树（按 viewBox 实际绘制区域换算） */
function syncAnchor() {
  const el = treeEl.value?.$el as SVGSVGElement | undefined;
  if (!el || !engine) return;
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const scale = Math.min(r.width / VIEW.w, r.height / VIEW.h);
  const pw = VIEW.w * scale;
  const ph = VIEW.h * scale;
  engine.setAnchor(
    r.left + r.width / 2,
    r.top + r.height - ph * 0.44,
    pw * 0.54,
    ph * 0.3
  );
}

/* --------------------------------- 交互 --------------------------------- */

function markInteracted() {
  if (!interacted.value) interacted.value = true;
}

function celebrate() {
  markInteracted();
  engine?.celebrate();
  music.chime();

  // 先复位再置位，保证连续点击也能重新播放 CSS 闪光
  celebrating.value = false;
  requestAnimationFrame(() => {
    celebrating.value = true;
  });
  if (flashTimer) clearTimeout(flashTimer);
  flashTimer = window.setTimeout(() => {
    celebrating.value = false;
  }, 1600);
}

/** 把 viewBox 坐标换算成屏幕坐标，让烟花精确地从礼盒位置升起 */
function burstAtTreePoint(vx: number, vy: number) {
  const el = treeEl.value?.$el as SVGSVGElement | undefined;
  if (!el) return;
  const r = el.getBoundingClientRect();
  const scale = Math.min(r.width / VIEW.w, r.height / VIEW.h);
  const ox = r.left + (r.width - VIEW.w * scale) / 2;
  const oy = r.top + (r.height - VIEW.h * scale); // preserveAspectRatio 为 YMax，底部对齐
  engine?.burstAt(ox + vx * scale, oy + vy * scale, 1.1);
}

function onGift(id: number) {
  markInteracted();
  const gift = TREE.gifts[id];
  blessing.value = BLESSINGS[Math.floor(Math.random() * BLESSINGS.length)];
  cardOpen.value = true;
  music.pluck();
  if (gift) burstAtTreePoint(gift.x + gift.w / 2, gift.y - 10);
}

function onStagePointerDown(e: PointerEvent) {
  const target = e.target as Element | null;
  if (target?.closest?.('[data-ui]')) return;
  markInteracted();
  engine?.burstAt(e.clientX, e.clientY, 0.95);
}

async function toggleMusic() {
  markInteracted();
  if (musicOn.value) {
    music.disable();
    musicOn.value = false;
    return;
  }
  try {
    await music.enable();
    musicOn.value = true;
  } catch {
    musicOn.value = false;
  }
}

function onVisibility() {
  if (document.hidden) music.suspend();
  else music.resume();
}

/* -------------------------------- 生命周期 -------------------------------- */

onMounted(() => {
  syncHeight();
  if (bgEl.value && fxEl.value) {
    engine = new SceneEngine(bgEl.value, fxEl.value);
    engine.resize();
  }
  void nextTick(() => {
    fitTitle();
    syncAnchor();
  });
  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      fitTitle();
      syncAnchor();
    });
  }
  window.addEventListener('resize', syncHeight, { passive: true });
  window.addEventListener('orientationchange', syncHeight, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', syncHeight);
  window.removeEventListener('orientationchange', syncHeight);
  document.removeEventListener('visibilitychange', onVisibility);
  if (flashTimer) clearTimeout(flashTimer);
  engine?.destroy();
  engine = null;
  music.disable();
});
</script>

<template>
  <div
    class="stage"
    :class="{ 'is-celebrating': celebrating, 'has-interacted': interacted }"
    @pointerdown="onStagePointerDown"
  >
    <!-- 1 · 极光 + 雪山 + 小屋 -->
    <Landscape class="layer landscape" />

    <!-- 2 · 星空 / 飘雪 / 金尘 / 烟花（单循环驱动） -->
    <canvas ref="bgEl" class="layer canvas-bg" aria-hidden="true"></canvas>
    <canvas ref="fxEl" class="layer canvas-fx" aria-hidden="true"></canvas>

    <!-- 3 · 暗角，增加电影感 -->
    <div class="vignette" aria-hidden="true"></div>

    <!-- 4 · 内容 -->
    <main class="content">
      <header class="head">
        <p class="eyebrow"><i></i>DECEMBER · 25<i></i></p>
        <h1 ref="titleEl" class="title">
          <span class="t1">MERRY</span>
          <span class="t2">CHRISTMAS</span>
        </h1>
        <p class="subtitle">The magic of Christmas is here.</p>
        <p class="bless">愿所有美好，如约而至</p>
      </header>

      <div class="tree-area">
        <ChristmasTree ref="treeEl" @star="celebrate" @gift="onGift" />
      </div>
    </main>

    <!-- 5 · 庆祝闪光 -->
    <div class="flash" aria-hidden="true"></div>

    <!-- 6 · 控制条 -->
    <div class="bottom" data-ui>
      <button
        class="glass"
        :class="{ on: musicOn }"
        :aria-pressed="musicOn"
        aria-label="背景音乐开关"
        @click="toggleMusic"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path
            d="M9.2 18.4a2.5 2.5 0 1 1-2.5-2.5c.3 0 .6.05.9.15V6.2l9-2.1v3.1l-6.6 1.55v9.65z"
            fill="currentColor"
          />
        </svg>
      </button>

      <p class="hint">轻触夜空 · 点亮烟花</p>

      <button class="glass" aria-label="重新播放庆祝动画" @click="celebrate">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path
            d="M12 5.2a6.8 6.8 0 1 1-6.5 4.8"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
          />
          <path d="M12 2.2v6l-5-3z" fill="currentColor" />
        </svg>
      </button>
    </div>

    <BlessingCard :open="cardOpen" :text="blessing" @close="cardOpen = false" />
  </div>
</template>

<style scoped>
.stage {
  position: relative;
  width: 100%;
  height: var(--app-h);
  overflow: hidden;
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  background:
    radial-gradient(120% 58% at 50% 2%, #10314c 0%, #07182c 44%, rgba(7, 24, 44, 0) 74%),
    linear-gradient(180deg, #06101f 0%, #061524 34%, #04161a 60%, #030b0f 100%);
}

.layer {
  position: absolute;
  inset: 0;
  /* canvas 是替换元素，只写 inset 不会撑开，必须显式给宽高 */
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.landscape {
  z-index: 1;
}

.canvas-bg {
  z-index: 2;
  display: block;
}

.canvas-fx {
  z-index: 4;
  display: block;
}

.vignette {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  background: radial-gradient(
    124% 86% at 50% 42%,
    rgba(0, 0, 0, 0) 42%,
    rgba(0, 0, 0, 0.28) 76%,
    rgba(0, 0, 0, 0.55) 100%
  );
}

/* ---------------------------------- 文字 ---------------------------------- */

.content {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  max-width: 480px;
  margin: 0 auto;
  padding: calc(var(--safe-top) + 18px) 16px 0;
}

.content :deep(.tree-svg) {
  pointer-events: none;
}

.content :deep(.topper),
.content :deep(.gift) {
  pointer-events: auto;
}

.head {
  position: relative;
  text-align: center;
  flex: 0 0 auto;
  animation: veilIn 1.1s ease-out both;
}

.eyebrow {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 9px;
  letter-spacing: 0.34em;
  text-indent: 0.34em;
  color: rgba(255, 214, 150, 0.62);
  margin-bottom: 12px;
}

.eyebrow i {
  width: 26px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 214, 150, 0.55), transparent);
}

.title {
  font-family: var(--font-display);
  font-weight: 400;
  line-height: 0.94;
}

.title span {
  display: block;
  background: linear-gradient(
    176deg,
    #fffaec 0%,
    #ffe6b4 26%,
    #f3c47c 52%,
    #d9a253 72%,
    #fff4d2 100%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 3px 14px rgba(255, 178, 74, 0.32));
  transform: scale(var(--fit, 1));
  transform-origin: 50% 0;
  transition: filter 0.5s ease;
}

.t1 {
  font-size: clamp(17px, 5.6vw, 27px);
  letter-spacing: 0.42em;
  padding-left: 0.42em;
  padding-bottom: 0.12em;
  white-space: nowrap;
}

.t2 {
  font-size: clamp(27px, 10.2vw, 46px);
  letter-spacing: 0.03em;
  padding-left: 0.03em;
  white-space: nowrap;
}

.is-celebrating .title span {
  filter: drop-shadow(0 3px 16px rgba(255, 196, 96, 0.55))
    drop-shadow(0 0 26px rgba(255, 226, 168, 0.45));
}

.subtitle {
  margin-top: 14px;
  font-family: var(--font-display);
  font-style: italic;
  font-size: clamp(11.5px, 3.3vw, 14px);
  letter-spacing: 0.06em;
  color: rgba(232, 238, 246, 0.62);
}

.bless {
  margin-top: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  font-size: clamp(11.5px, 3.4vw, 13.5px);
  letter-spacing: 0.26em;
  text-indent: 0.26em;
  color: rgba(255, 231, 191, 0.8);
}

.bless::before,
.bless::after {
  content: "";
  width: 18px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 214, 150, 0.5), transparent);
}

/* ---------------------------------- 树 ---------------------------------- */

.tree-area {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  margin: 2px 0 0;
  padding: 0 6px calc(58px + var(--safe-bottom));
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

/* --------------------------------- 控制条 --------------------------------- */

.bottom {
  position: absolute;
  left: 0;
  right: 0;
  bottom: calc(var(--safe-bottom) + 12px);
  z-index: 6;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 18px;
  animation: veilIn 1.2s ease-out both;
  animation-delay: 0.3s;
}

.glass {
  position: relative;
  flex: 0 0 auto;
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: rgba(255, 236, 205, 0.9);
  border: 1px solid rgba(255, 214, 140, 0.3);
  background: linear-gradient(180deg, rgba(18, 42, 48, 0.86), rgba(6, 17, 22, 0.92));
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  box-shadow:
    inset 0 1px 0 rgba(255, 236, 200, 0.16),
    0 6px 18px rgba(0, 0, 0, 0.45);
  transition: transform 0.18s ease, color 0.25s ease, border-color 0.25s ease;
}

.glass:active {
  transform: scale(0.93);
}

.glass.on {
  color: #ffe3ab;
  border-color: rgba(255, 214, 140, 0.6);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.16),
    0 0 18px rgba(255, 186, 92, 0.4);
}

.glass.on::after {
  content: "";
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  border: 1px solid rgba(255, 214, 140, 0.34);
  animation: glowPulse 2.6s ease-in-out infinite;
}

.hint {
  flex: 1 1 auto;
  text-align: center;
  font-size: 10.5px;
  letter-spacing: 0.24em;
  text-indent: 0.24em;
  color: rgba(242, 234, 216, 0.72);
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.6);
  animation: hintBreathe 4.2s ease-in-out infinite;
  transition: opacity 0.6s ease;
}

.has-interacted .hint {
  opacity: 0.34;
  animation: none;
}

/* 小屏（iPhone SE / 老安卓）：压缩标题区，把高度让给圣诞树 */
@media (max-height: 720px) {
  .content {
    padding-top: calc(var(--safe-top) + 10px);
  }

  .eyebrow {
    margin-bottom: 7px;
    font-size: 8.5px;
  }

  .t1 {
    font-size: clamp(15px, 4.8vw, 22px);
  }

  .t2 {
    font-size: clamp(24px, 9vw, 40px);
  }

  .subtitle {
    margin-top: 8px;
    font-size: 11px;
  }

  .bless {
    margin-top: 7px;
    font-size: 11px;
  }

  .tree-area {
    padding-bottom: calc(48px + var(--safe-bottom));
  }

  .glass {
    width: 42px;
    height: 42px;
  }
}

/* --------------------------------- 闪光 --------------------------------- */

.flash {
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    62% 46% at 50% 26%,
    rgba(255, 238, 198, 0.85) 0%,
    rgba(255, 190, 108, 0.3) 34%,
    rgba(255, 160, 70, 0) 68%
  );
}

.is-celebrating .flash {
  animation: flashOut 1.5s ease-out both;
}
</style>
