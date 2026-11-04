<script setup lang="ts">
import { computed } from 'vue'
import { BOARD_CELLS, CELL_COUNT } from '@/game/board'
import { state } from '@/game/core'
import type { CellKind } from '@/types'

const CELL_STYLE: Record<CellKind, { ring: string; fill: string; text: string }> = {
  start: { ring: '#e6b980', fill: 'rgba(230,185,128,0.18)', text: '#ffe3b0' },
  normal: { ring: 'rgba(230,185,128,0.55)', fill: 'rgba(230,185,128,0.1)', text: '#e6b980' },
  advanced: { ring: 'rgba(232,99,143,0.7)', fill: 'rgba(232,99,143,0.14)', text: '#f2a7b8' },
  spicy: { ring: 'rgba(176,51,79,0.85)', fill: 'rgba(176,51,79,0.26)', text: '#ff9db4' },
  event: { ring: 'rgba(180,150,255,0.6)', fill: 'rgba(160,120,255,0.14)', text: '#d0b8ff' },
  lucky: { ring: 'rgba(255,227,176,0.85)', fill: 'rgba(255,227,176,0.16)', text: '#ffe3b0' },
  challenge: { ring: 'rgba(255,170,120,0.75)', fill: 'rgba(255,140,90,0.16)', text: '#ffc39b' },
  finish: { ring: 'rgba(255,255,255,0.8)', fill: 'rgba(255,255,255,0.18)', text: '#ffffff' }
}

const PLAYER_COLORS = ['#e8638f', '#6fb7e8']

const cells = computed(() =>
  BOARD_CELLS.map((c) => {
    const game = state.game
    const playersHere = game ? ([0, 1] as const).filter((side) => game.players[side].position === c.index) : []
    const isActive = game ? game.players[game.currentSide].position === c.index : false
    return { ...c, style: CELL_STYLE[c.kind], playersHere, isActive }
  })
)

const tokens = computed(() => {
  const game = state.game
  if (!game) return []
  return ([0, 1] as const).map((side) => {
    const cell = BOARD_CELLS[game.players[side].position]
    const dx = side === 0 ? -13 : 13
    const dy = side === 0 ? -11 : 11
    return {
      side,
      active: game.currentSide === side,
      style: {
        transform: `translate(${cell.x * 1000 - 500 + dx}px, ${cell.y * 1000 - 500 + dy}px)`,
        background: `radial-gradient(circle at 32% 26%, #fff8f0, ${PLAYER_COLORS[side]} 58%, ${PLAYER_COLORS[side]}99 100%)`
      }
    }
  })
})

const progress = computed(() => {
  const game = state.game
  if (!game) return { a: 0, b: 0 }
  const total = CELL_COUNT * game.roundTarget - 1
  return {
    a: Math.min(1, (game.laps[0] * CELL_COUNT + game.players[0].position) / total),
    b: Math.min(1, (game.laps[1] * CELL_COUNT + game.players[1].position) / total)
  }
})
</script>

<template>
  <div class="board-wrap">
    <svg class="board" viewBox="0 0 1000 1000" role="img" aria-label="飞行棋棋盘">
      <defs>
        <radialGradient id="boardBg" cx="50%" cy="45%" r="62%">
          <stop offset="0%" stop-color="#3a1424" />
          <stop offset="55%" stop-color="#1d0a14" />
          <stop offset="100%" stop-color="#0b0509" />
        </radialGradient>
        <filter id="softGlow">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect x="0" y="0" width="1000" height="1000" rx="46" fill="url(#boardBg)" />
      <rect
        x="14"
        y="14"
        width="972"
        height="972"
        rx="36"
        fill="none"
        stroke="rgba(230,185,128,0.18)"
        stroke-width="2"
      />
      <circle
        cx="500"
        cy="500"
        r="432"
        fill="none"
        stroke="rgba(230,185,128,0.16)"
        stroke-width="1.5"
        stroke-dasharray="10 12"
      />
      <circle
        cx="500"
        cy="500"
        r="456"
        fill="none"
        stroke="#e6b980"
        stroke-width="4"
        stroke-linecap="round"
        :stroke-dasharray="`${progress.b * 2860} 2860`"
        opacity="0.45"
        transform="rotate(-90 500 500)"
      />
      <circle
        cx="500"
        cy="500"
        r="456"
        fill="none"
        stroke="#e8638f"
        stroke-width="5"
        stroke-linecap="round"
        :stroke-dasharray="`${progress.a * 2860} 2860`"
        opacity="0.75"
        transform="rotate(-90 500 500)"
      />

      <g class="center-mark">
        <circle cx="500" cy="500" r="176" fill="none" stroke="rgba(230,185,128,0.28)" stroke-width="1.5" />
        <circle cx="500" cy="500" r="150" fill="none" stroke="rgba(230,185,128,0.14)" stroke-width="1" />
        <text x="500" y="466" text-anchor="middle" class="center-title">COUPLE</text>
        <text x="500" y="518" text-anchor="middle" class="center-title2">LUDO</text>
        <text x="500" y="558" text-anchor="middle" class="center-sub">私密飞行棋</text>
        <path d="M500 580 l8 16 l-8 -5 l-8 5 z" fill="#e6b980" opacity="0.8" />
      </g>

      <g v-for="cell in cells" :key="cell.index">
        <g :class="['cell', cell.kind, { active: cell.isActive }]">
          <circle
            :cx="cell.x * 1000"
            :cy="cell.y * 1000"
            :r="cell.isActive ? 30 : 26"
            :fill="cell.style.fill"
            :stroke="cell.style.ring"
            :stroke-width="cell.isActive ? 3 : 2"
            class="cell-circle"
          />
          <text
            :x="cell.x * 1000"
            :y="cell.y * 1000 + 5"
            text-anchor="middle"
            :fill="cell.style.text"
            class="cell-label"
          >{{ cell.label }}</text>
        </g>
        <circle
          v-for="side in cell.playersHere"
          :key="`p-${side}`"
          :cx="cell.x * 1000"
          :cy="cell.y * 1000"
          r="34"
          fill="none"
          :stroke="side === 0 ? '#e8638f' : '#6fb7e8'"
          stroke-width="1.5"
          opacity="0.5"
        />
      </g>

      <g class="tokens">
        <g
          v-for="token in tokens"
          :key="token.side"
          :class="['token', { active: token.active }]"
          :style="token.style"
        >
          <circle r="19" :style="{ fill: token.style.background }" />
          <circle r="19" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="1.6" />
          <circle r="6.5" fill="rgba(255,255,255,0.62)" cx="-4" cy="-5" />
        </g>
      </g>
    </svg>
  </div>
</template>


<style scoped lang="scss">
.board-wrap {
  position: relative;
  width: 100%;
  display: flex;
  justify-content: center;
}

.board {
  width: min(100%, 420px);
  height: auto;
  border-radius: 26px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6), inset 0 0 0 1px rgba(230, 185, 128, 0.16);
}

.center-title {
  font-family: var(--font-display);
  font-size: 46px;
  letter-spacing: 0.18em;
  fill: #e6b980;
}

.center-title2 {
  font-family: var(--font-display);
  font-size: 34px;
  letter-spacing: 0.5em;
  fill: #f2a7b8;
  opacity: 0.85;
}

.center-sub {
  font-size: 17px;
  letter-spacing: 0.3em;
  fill: rgba(230, 185, 128, 0.55);
}

.cell-label {
  font-size: 17px;
  font-weight: 600;
  pointer-events: none;
}

.cell-circle {
  transition: r 0.3s ease, stroke-width 0.3s ease;
}

.cell.active .cell-circle {
  animation: pulseGlow 2s ease-in-out infinite;
}

.cell.spicy .cell-circle {
  filter: drop-shadow(0 0 6px rgba(176, 51, 79, 0.6));
}

.tokens .token {
  transition: transform 0.5s cubic-bezier(0.34, 1.3, 0.5, 1);
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.55));
}

.tokens .token.active circle:first-child {
  animation: pulseGlow 1.8s ease-in-out infinite;
}

.tokens .token.active {
  filter: drop-shadow(0 0 12px rgba(255, 255, 255, 0.5));
}
</style>


