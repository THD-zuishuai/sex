<script setup lang="ts">
/**
 * 核心圣诞树：全部由 SVG 构成（一层背景轮廓 + 10 层针叶裙边 + 螺旋灯串
 * + 15 颗玻璃球 + 树顶星 + 三只礼物），坐标来自 scene/tree.ts 的种子生成。
 * 视觉：深绿植绒质感 + 金色边缘光 + 加色发光灯珠。
 */
import { computed, ref } from 'vue';
import { TREE, VIEW } from '@/scene/tree';

const emit = defineEmits<{ (e: 'star'): void; (e: 'gift', id: number): void }>();

const backBulbs = computed(() => TREE.bulbs.filter((b) => !b.front));
const frontBulbs = computed(() => TREE.bulbs.filter((b) => b.front));

/** 开过的礼物保持开盖，作为真实状态而不是纯视觉假象 */
const opened = ref<number[]>([]);

function onGift(id: number) {
  if (!opened.value.includes(id)) opened.value = [...opened.value, id];
  emit('gift', id);
}
</script>

<template>
  <svg
    class="tree-svg"
    :viewBox="`0 0 ${VIEW.w} ${VIEW.h}`"
    preserveAspectRatio="xMidYMax meet"
    role="img"
    aria-label="点亮的圣诞树，树顶有一颗可点击的金色星星"
  >
    <defs>
      <radialGradient id="treeAura">
        <stop offset="0%" stop-color="#2f8f6d" stop-opacity="0.42" />
        <stop offset="55%" stop-color="#1b5a4a" stop-opacity="0.16" />
        <stop offset="100%" stop-color="#0a1f2a" stop-opacity="0" />
      </radialGradient>

      <linearGradient id="tierFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2b825f" />
        <stop offset="38%" stop-color="#1c6349" />
        <stop offset="72%" stop-color="#144a3c" />
        <stop offset="100%" stop-color="#0e3630" />
      </linearGradient>

      <linearGradient id="tierOcclusion" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#00120e" stop-opacity="0.62" />
        <stop offset="34%" stop-color="#00120e" stop-opacity="0.08" />
        <stop offset="100%" stop-color="#00120e" stop-opacity="0" />
      </linearGradient>

      <linearGradient id="rimStroke" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#7defc0" stop-opacity="0" />
        <stop offset="22%" stop-color="#7defc0" stop-opacity="0.28" />
        <stop offset="50%" stop-color="#b8ffe0" stop-opacity="0.44" />
        <stop offset="78%" stop-color="#7defc0" stop-opacity="0.28" />
        <stop offset="100%" stop-color="#7defc0" stop-opacity="0" />
      </linearGradient>

      <linearGradient id="snowDrift" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#a8ded8" stop-opacity="0.34" />
        <stop offset="40%" stop-color="#4d8d8c" stop-opacity="0.3" />
        <stop offset="100%" stop-color="#06171e" stop-opacity="0.1" />
      </linearGradient>

      <linearGradient id="tierShade" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#001410" stop-opacity="0.62" />
        <stop offset="26%" stop-color="#001410" stop-opacity="0.06" />
        <stop offset="55%" stop-color="#3fbf92" stop-opacity="0.1" />
        <stop offset="76%" stop-color="#001410" stop-opacity="0.14" />
        <stop offset="100%" stop-color="#001410" stop-opacity="0.66" />
      </linearGradient>

      <radialGradient id="bulbHalo">
        <stop offset="0%" stop-color="#fff3cf" stop-opacity="0.85" />
        <stop offset="40%" stop-color="#ffce7c" stop-opacity="0.35" />
        <stop offset="100%" stop-color="#ffb85c" stop-opacity="0" />
      </radialGradient>

      <radialGradient id="ornRed" cx="35%" cy="28%" r="75%">
        <stop offset="0%" stop-color="#ffb3bd" />
        <stop offset="38%" stop-color="#e0455e" />
        <stop offset="100%" stop-color="#7d0f22" />
      </radialGradient>
      <radialGradient id="ornGold" cx="35%" cy="28%" r="75%">
        <stop offset="0%" stop-color="#fff6d5" />
        <stop offset="38%" stop-color="#f2c479" />
        <stop offset="100%" stop-color="#8f5c14" />
      </radialGradient>
      <radialGradient id="ornGreen" cx="35%" cy="28%" r="75%">
        <stop offset="0%" stop-color="#b7fbd9" />
        <stop offset="38%" stop-color="#3fd39a" />
        <stop offset="100%" stop-color="#0a5342" />
      </radialGradient>
      <radialGradient id="ornPink" cx="35%" cy="28%" r="75%">
        <stop offset="0%" stop-color="#ffd9e2" />
        <stop offset="38%" stop-color="#ef7f9b" />
        <stop offset="100%" stop-color="#8c1836" />
      </radialGradient>

      <radialGradient id="treeLight">
        <stop offset="0%" stop-color="#7ff0c0" stop-opacity="0.3" />
        <stop offset="46%" stop-color="#54c99a" stop-opacity="0.14" />
        <stop offset="100%" stop-color="#2f8f6d" stop-opacity="0" />
      </radialGradient>

      <radialGradient id="starAura">
        <stop offset="0%" stop-color="#fff8dc" stop-opacity="0.95" />
        <stop offset="26%" stop-color="#ffd98a" stop-opacity="0.34" />
        <stop offset="56%" stop-color="#ffb757" stop-opacity="0.18" />
        <stop offset="100%" stop-color="#ff9f3d" stop-opacity="0" />
      </radialGradient>

      <linearGradient id="starFill" x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0%" stop-color="#fffdf0" />
        <stop offset="42%" stop-color="#ffe3a5" />
        <stop offset="100%" stop-color="#e0a248" />
      </linearGradient>

      <linearGradient id="trunkFill" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#3a2416" />
        <stop offset="45%" stop-color="#5b3a22" />
        <stop offset="100%" stop-color="#2a1810" />
      </linearGradient>

      <radialGradient id="groundSnow">
        <stop offset="0%" stop-color="#b9e6de" stop-opacity="0.5" />
        <stop offset="60%" stop-color="#5f9c98" stop-opacity="0.14" />
        <stop offset="100%" stop-color="#0b2430" stop-opacity="0" />
      </radialGradient>
    </defs>

    <!-- 树背后的光晕，让树从夜色里"浮"出来 -->
    <circle cx="200" cy="400" r="286" fill="url(#treeAura)" />

    <!-- 背景轮廓：缝隙里的暗部，撑出体积 -->
    <path :d="TREE.back" fill="#07201d" opacity="0.95" />

    <!-- 针叶裙边：由下往上叠，上层压住下层形成层次 -->
    <g class="tiers">
      <path
        v-for="(t, i) in TREE.tiers"
        :key="`t${i}`"
        :d="t.body"
        fill="url(#tierFill)"
      />
      <path
        v-for="(t, i) in TREE.tiers"
        :key="`oc${i}`"
        :d="t.body"
        fill="url(#tierOcclusion)"
      />
      <path
        v-for="(t, i) in TREE.tiers"
        :key="`s${i}`"
        :d="t.body"
        fill="url(#tierShade)"
      />
      <path
        v-for="(t, i) in TREE.tiers"
        :key="`r${i}`"
        :d="t.rim"
        fill="none"
        stroke="url(#rimStroke)"
        stroke-width="1.15"
        stroke-linecap="round"
      />
    </g>

    <!-- 正面柔光：让树体有受光的体积感 -->
    <ellipse
      cx="196"
      cy="430"
      rx="152"
      ry="250"
      fill="url(#treeLight)"
      style="mix-blend-mode: screen"
    />

    <!-- 灯串导线 -->
    <path
      :d="TREE.garland"
      fill="none"
      stroke="#ffd58a"
      stroke-width="0.6"
      stroke-opacity="0.14"
    />

    <!-- 树体内部细碎光点 -->
    <g class="gems">
      <circle
        v-for="(g, i) in TREE.gems"
        :key="`g${i}`"
        :cx="g.x"
        :cy="g.y"
        :r="g.r"
        fill="#a9f6d4"
        :opacity="g.o"
        :style="{ '--dl': `${g.delay}s`, '--du': `${g.dur}s` }"
      />
    </g>

    <!-- 背面的灯（暗一些，形成前后景） -->
    <g class="bulbs back">
      <g
        v-for="(b, i) in backBulbs"
        :key="`bb${i}`"
        :style="{ '--dl': `${b.delay}s`, '--du': `${b.dur}s` }"
      >
        <circle :cx="b.x" :cy="b.y" :r="b.r * 3" fill="url(#bulbHalo)" opacity="0.16" />
        <circle :cx="b.x" :cy="b.y" :r="b.r" :fill="b.color" opacity="0.5" />
      </g>
    </g>

    <!-- 玻璃装饰球 -->
    <g class="ornaments">
      <g
        v-for="(o, i) in TREE.ornaments"
        :key="`o${i}`"
        :style="{ '--dl': `${o.delay}s`, '--du': `${o.dur}s` }"
      >
        <circle :cx="o.x" :cy="o.y" :r="o.r" :fill="`url(#${['ornRed', 'ornGold', 'ornGreen', 'ornPink'][i % 4]})`" />
        <circle :cx="o.x - o.r * 0.3" :cy="o.y - o.r * 0.34" :r="o.r * 0.22" fill="#fff" opacity="0.85" />
        <rect :x="o.x - 1.6" :y="o.y - o.r - 2.4" width="3.2" height="2.8" rx="1" fill="#e6c07a" />
        <line :x1="o.x" :y1="o.y - o.r - 5" :x2="o.x" :y2="o.y - o.r - 2.4" stroke="#e6c07a" stroke-width="0.6" opacity="0.7" />
      </g>
    </g>

    <!-- 正面的灯（带加色光晕） -->
    <g class="bulbs front">
      <g
        v-for="(b, i) in frontBulbs"
        :key="`fb${i}`"
        :style="{ '--dl': `${b.delay}s`, '--du': `${b.dur}s` }"
      >
        <circle :cx="b.x" :cy="b.y" :r="b.r * 3.9" fill="url(#bulbHalo)" opacity="0.52" />
        <circle :cx="b.x" :cy="b.y" :r="b.r" :fill="b.color" />
        <circle :cx="b.x" :cy="b.y" :r="b.r * 0.46" fill="#fffdf4" opacity="0.92" />
      </g>
    </g>

    <!-- 雪地 + 树干 -->
    <ellipse cx="200" cy="640" rx="192" ry="34" fill="url(#groundSnow)" />
    <rect x="186" y="596" width="28" height="46" rx="3" fill="url(#trunkFill)" />

    <!-- 礼物盒（可点击） -->
    <g
      v-for="g in TREE.gifts"
      :key="`gift${g.id}`"
      :transform="`translate(${g.x},${g.y})`"
      class="gift-anchor"
    >
      <g
        :class="['gift', opened.includes(g.id) ? 'is-open' : '']"
        role="button"
        tabindex="0"
        :aria-label="`打开第 ${g.id + 1} 个礼物盒`"
        :style="{ '--d': `${g.delay}s` }"
        @click.stop="onGift(g.id)"
        @keydown.enter.stop.prevent="onGift(g.id)"
        @keydown.space.stop.prevent="onGift(g.id)"
      >
        <ellipse :cx="g.w / 2" :cy="g.h + 5" :rx="g.w * 0.62" :ry="7" fill="#0a2a2a" opacity="0.34" />

        <!-- 盒身 -->
        <rect :width="g.w" :height="g.h" rx="2.5" :fill="g.body" />
        <rect :x="g.w * 0.58" :width="g.w * 0.42" :height="g.h" :fill="g.bodyDark" opacity="0.34" />
        <rect :x="g.w * 0.415" :width="g.w * 0.17" :height="g.h" :fill="g.ribbon" opacity="0.92" />
        <rect :x="g.w * 0.03" :y="g.h * 0.5" :width="g.w * 0.94" :height="g.h * 0.06" fill="#fff" opacity="0.06" />

        <!-- 盒盖 -->
        <g class="lid">
          <rect :x="-5" :y="-g.lid" :width="g.w + 10" :height="g.lid" rx="2" :fill="g.body" />
          <rect :x="-5" :y="-g.lid" :width="g.w + 10" :height="g.lid * 0.35" rx="2" fill="#fff" opacity="0.12" />
          <rect :x="-2" :y="-g.lid" :width="g.w + 4" :height="g.lid" :fill="g.bodyDark" opacity="0.3" />
          <rect
            :x="g.w / 2 - g.w * 0.085"
            :y="-g.lid - 0.5"
            :width="g.w * 0.17"
            :height="g.lid + 1"
            :fill="g.ribbon"
          />
          <!-- 蝴蝶结 -->
          <ellipse
            :cx="g.w / 2 - 6"
            :cy="-g.lid - 5"
            rx="7.5"
            ry="4.6"
            :fill="g.bow"
            :transform="`rotate(-22 ${g.w / 2 - 6} ${-g.lid - 5})`"
          />
          <ellipse
            :cx="g.w / 2 + 6"
            :cy="-g.lid - 5"
            rx="7.5"
            ry="4.6"
            :fill="g.bow"
            :transform="`rotate(22 ${g.w / 2 + 6} ${-g.lid - 5})`"
          />
          <circle :cx="g.w / 2" :cy="-g.lid - 5" r="3.4" :fill="g.ribbon" />
        </g>

        <!-- 开盖后溢出的暖光 -->
        <ellipse class="spill" :cx="g.w / 2" :cy="-g.lid - 8" :rx="g.w * 0.42" :ry="16" fill="url(#bulbHalo)" />
      </g>
    </g>

    <!-- 树顶星：呼吸光 + 缓慢旋转的光芒 + 点击区域 -->
    <g
      class="topper"
      role="button"
      tabindex="0"
      aria-label="点亮圣诞树，触发全屏庆祝"
      @click.stop="emit('star')"
      @keydown.enter.stop.prevent="emit('star')"
      @keydown.space.stop.prevent="emit('star')"
    >
      <circle class="star-aura" :cx="TREE.star.cx" :cy="TREE.star.cy" r="88" fill="url(#starAura)" />
      <g class="rays">
        <path
          v-for="(r, i) in TREE.star.rays"
          :key="`ray${i}`"
          :d="r"
          stroke="#ffe8b6"
          :stroke-width="i % 2 === 0 ? 1.6 : 1"
          stroke-linecap="round"
          opacity="0.34"
        />
      </g>
      <path
        class="star-core"
        :d="TREE.star.path"
        fill="url(#starFill)"
        stroke="#fff6da"
        stroke-width="0.8"
        stroke-opacity="0.8"
      />
      <circle :cx="TREE.star.cx" :cy="TREE.star.cy - 3" r="4.5" fill="#fffdf2" opacity="0.9" />
      <circle class="hit" :cx="TREE.star.cx" :cy="TREE.star.cy" r="52" fill="transparent" />
    </g>
  </svg>
</template>

<style scoped>
.tree-svg {
  width: 100%;
  height: 100%;
  overflow: visible;
  filter: drop-shadow(0 18px 34px rgba(0, 0, 0, 0.55));
}

/* 灯珠闪烁：只有 opacity，且每颗灯延迟/周期都不同，不会齐刷刷地闪 */
.bulbs > g {
  animation: twinkle var(--du, 3s) ease-in-out infinite;
  animation-delay: var(--dl, 0s);
}

.back {
  opacity: 0.85;
}

.gems circle {
  animation: twinkle var(--du, 7s) ease-in-out infinite;
  animation-delay: var(--dl, 0s);
}

.ornaments > g {
  animation: floaty var(--du, 4s) ease-in-out infinite;
  animation-delay: var(--dl, 0s);
  transform-box: fill-box;
  transform-origin: 50% 0%;
}

/* 礼物轻微浮动，三只不同相位 */
.gift {
  animation: floaty 5.2s ease-in-out infinite;
  animation-delay: var(--d, 0s);
  transform-box: fill-box;
  transform-origin: 50% 100%;
  cursor: pointer;
  outline: none;
}

.gift .lid {
  transition: transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1);
  transform-box: fill-box;
  transform-origin: 0% 100%;
}

.gift:focus-visible {
  outline: none;
}

.gift-anchor:hover .lid {
  transform: translateY(-3px) rotate(-5deg);
}

/* 开盖状态：盖子掀起 + 溢光 */
.gift .spill {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.gift.is-open .lid {
  transform: translateY(-30px) rotate(-22deg);
}

.gift.is-open .spill {
  opacity: 1;
  animation: glowPulse 2.6s ease-in-out infinite;
}

.gift.is-open {
  cursor: default;
}

/* 星星 */
.topper {
  cursor: pointer;
  outline: none;
}

.star-aura {
  transform-box: fill-box;
  transform-origin: center;
  animation: breathe 3.8s ease-in-out infinite;
}

.rays {
  transform-box: fill-box;
  transform-origin: center;
  animation: raySpin 90s linear infinite;
}

.star-core {
  transform-box: fill-box;
  transform-origin: center;
  animation: breathe 3.8s ease-in-out infinite;
  animation-delay: -0.9s;
}

.hit {
  cursor: pointer;
  pointer-events: all;
}

.topper:focus-visible .star-core {
  stroke: #fff;
  stroke-width: 2.4;
}

.tiers {
  transform-box: fill-box;
}
</style>
