<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { MODE_META } from '@/data/constants'
import { state } from '@/game/core'
import { declineUpgrade, resetGame, rollDice, upgradeLevel } from '@/game/store'
import BoardRing from '@/components/game/BoardRing.vue'
import DiceCube from '@/components/game/DiceCube.vue'
import TaskCardModal from '@/components/game/TaskCardModal.vue'
import SpecialCardModal from '@/components/game/SpecialCardModal.vue'
import BaseModal from '@/components/ui/BaseModal.vue'

const showLog = ref(false)
const showFinish = ref(false)

const game = computed(() => state.game)

const players = computed(() => {
  if (!state.game) return []
  return ([0, 1] as const).map((side) => {
    const p = state.game!.players[side]
    return {
      side,
      name: p.name,
      position: p.position,
      laps: state.game!.laps[side],
      completed: p.completed,
      skipCards: p.skipCards,
      active: state.game!.currentSide === side
    }
  })
})

const current = computed(() => (state.game ? state.game.players[state.game.currentSide] : null))

const roundProgress = computed(() => {
  if (!state.game) return ''
  const laps = Math.min(state.game.laps[0], state.game.laps[1])
  return `${laps} / ${state.game.roundTarget} 圈`
})

const modeName = computed(() => (state.game ? MODE_META[state.game.mode].name : ''))

const canRollNow = computed(
  () => !!state.game && !state.game.finished && state.canRoll && !state.rolling && !state.draw && !state.special
)

const rollHint = computed(() => {
  if (!state.game) return ''
  if (state.game.finished) return '本局已结束'
  if (state.rolling) return '骰子翻滚中…'
  if (state.draw) return '先处理任务卡'
  if (state.special) return '先处理特殊卡'
  if (!state.canRoll) return '等待回合结算'
  return '点击骰子开始'
})

const winnerName = computed(() => {
  if (!state.game || state.game.winner === null) return ''
  return state.game.players[state.game.winner].name
})

onMounted(() => {
  if (state.game?.finished) showFinish.value = true
})

function quit(): void {
  if (window.confirm('结束本局并返回首页？当前进度会被清除。')) {
    showFinish.value = false
    resetGame()
  }
}

function goCollection(): void {
  state.screen = 'collection'
}

function dismissFinish(): void {
  showFinish.value = false
}
</script>

<template>
  <div v-if="game" class="game">
    <header class="top">
      <button class="icon-btn" type="button" aria-label="返回" @click="quit">←</button>
      <div class="top-mid">
        <span class="mode-name">{{ modeName }}</span>
        <span class="progress">共同进度 {{ roundProgress }}</span>
      </div>
      <button class="icon-btn" type="button" aria-label="任务库" @click="goCollection">☰</button>
    </header>

    <section class="scoreboard">
      <div
        v-for="p in players"
        :key="p.side"
        class="player-card"
        :class="[p.side === 0 ? 'a' : 'b', { active: p.active }]"
      >
        <div class="player-head">
          <span class="badge">{{ p.name.slice(0, 1) }}</span>
          <div class="player-info">
            <p class="player-name">{{ p.name }}</p>
            <p class="player-meta">{{ p.laps }} 圈 · 完成 {{ p.completed }}</p>
          </div>
          <span v-if="p.skipCards > 0" class="skip-card" :title="`免任务卡 ×${p.skipCards}`">
            ⤺{{ p.skipCards }}
          </span>
        </div>
        <div class="player-bar">
          <span class="fill" :style="{ width: `${(p.position / 39) * 100}%` }" />
        </div>
        <p v-if="p.active" class="turn-tag">当前回合</p>
      </div>
    </section>

    <section class="stage">
      <BoardRing />
      <div class="dice-zone">
        <DiceCube
          :value="state.dice"
          :rolling="state.rolling"
          :disabled="!canRollNow"
          :color="game.currentSide === 0 ? '#e8638f' : '#6fb7e8'"
          @roll="rollDice"
        />
        <div class="dice-text">
          <p class="turn-name">
            <span class="dot" :class="game.currentSide === 0 ? 'a' : 'b'" />
            {{ current?.name }} 的回合
          </p>
          <p class="roll-hint">{{ rollHint }}</p>
        </div>
      </div>
    </section>

    <section v-if="state.levelUpHint" class="levelup glass">
      <p class="levelup-text">{{ state.levelUpHint }}</p>
      <div class="levelup-actions">
        <button class="btn subtle sm" type="button" @click="declineUpgrade">保持当前</button>
        <button class="btn primary sm" type="button" @click="upgradeLevel">双方确认升级</button>
      </div>
    </section>

    <section class="log-area">
      <button class="log-toggle" type="button" @click="showLog = !showLog">
        回合记录
        <span class="chev" :class="{ open: showLog }">⌄</span>
      </button>
      <Transition name="fold">
        <ul v-if="showLog" class="log-list">
          <li v-for="entry in game.logs" :key="entry.id">{{ entry.text }}</li>
          <li v-if="!game.logs.length" class="empty">还没有记录</li>
        </ul>
      </Transition>
      <p v-if="!showLog && game.logs.length" class="log-latest">{{ game.logs[0].text }}</p>
    </section>

    <TaskCardModal />
    <SpecialCardModal />

    <BaseModal
      :open="showFinish || game.finished"
      title="今晚结束"
      :subtitle="winnerName ? `${winnerName} 率先抵达终点` : '本局已结束'"
      :closable="false"
    >
      <div class="finish">
        <p class="finish-crown">♛</p>
        <p class="finish-name">{{ winnerName }}</p>
        <div class="finish-stats">
          <div v-for="p in players" :key="p.side">
            <strong>{{ p.completed }}</strong>
            <span>{{ p.name }} 完成任务</span>
          </div>
        </div>
        <p class="finish-note">过程比输赢重要，抱一会儿吧。</p>
      </div>
      <template #footer>
        <button class="btn ghost" type="button" @click="dismissFinish">看看棋盘</button>
        <button class="btn primary" type="button" @click="quit">回到首页</button>
      </template>
    </BaseModal>
  </div>

  <div v-else class="empty-state">
    <p>还没有进行中的对局</p>
    <button class="btn primary" type="button" @click="state.screen = 'home'">返回首页</button>
  </div>
</template>

<style scoped lang="scss">
.game {
  display: flex;
  flex-direction: column;
  gap: 14px;
  animation: fadeUp 0.42s ease both;
}

.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 4px;
}

.icon-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 15px;
  color: var(--text-dim);
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
}

.top-mid {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.mode-name {
  font-size: 13px;
  letter-spacing: 0.16em;
  color: var(--gold-bright);
}

.progress {
  font-size: 10.5px;
  letter-spacing: 0.1em;
  color: var(--text-faint);
}

.scoreboard {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.player-card {
  position: relative;
  padding: 10px 12px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.045);
  border: 1px solid rgba(255, 255, 255, 0.08);
  transition: all 0.28s ease;

  &.active {
    background: rgba(255, 255, 255, 0.08);
  }

  &.a.active {
    border-color: rgba(232, 99, 143, 0.6);
    box-shadow: 0 10px 26px rgba(232, 99, 143, 0.16);
  }

  &.b.active {
    border-color: rgba(111, 183, 232, 0.6);
    box-shadow: 0 10px 26px rgba(111, 183, 232, 0.16);
  }
}

.player-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.badge {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 12px;
  font-weight: 600;
  color: #1a0a10;
  flex-shrink: 0;
}

.player-card.a .badge {
  background: linear-gradient(150deg, #ffd9e4, #e8638f);
}

.player-card.b .badge {
  background: linear-gradient(150deg, #d7eeff, #6fb7e8);
}

.player-info {
  min-width: 0;
  flex: 1;
}

.player-name {
  font-size: 13.5px;
  color: var(--text-strong);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.player-meta {
  margin-top: 1px;
  font-size: 10px;
  color: var(--text-faint);
  letter-spacing: 0.06em;
}

.skip-card {
  font-size: 11px;
  padding: 2px 7px;
  border-radius: 999px;
  color: #b8e0ff;
  background: rgba(111, 183, 232, 0.16);
  border: 1px solid rgba(111, 183, 232, 0.35);
}

.player-bar {
  margin-top: 9px;
  height: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  overflow: hidden;

  .fill {
    display: block;
    height: 100%;
    border-radius: 999px;
    transition: width 0.55s cubic-bezier(0.34, 1.2, 0.5, 1);
  }
}

.player-card.a .fill {
  background: linear-gradient(90deg, #e8638f, #f2a7b8);
}

.player-card.b .fill {
  background: linear-gradient(90deg, #6fb7e8, #b8e0ff);
}

.turn-tag {
  position: absolute;
  top: -8px;
  right: 10px;
  padding: 2px 8px;
  font-size: 9.5px;
  letter-spacing: 0.14em;
  border-radius: 999px;
  color: #1a0a10;
  background: var(--gold-bright);
  animation: pulseGlow 2.4s ease-in-out infinite;
}
.stage {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 8px 0 4px;
}

.dice-zone {
  display: flex;
  align-items: center;
  gap: 18px;
}

.dice-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.turn-name {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  color: var(--text-strong);
  letter-spacing: 0.05em;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;

  &.a {
    background: #e8638f;
    box-shadow: 0 0 8px rgba(232, 99, 143, 0.9);
  }

  &.b {
    background: #6fb7e8;
    box-shadow: 0 0 8px rgba(111, 183, 232, 0.9);
  }
}

.roll-hint {
  font-size: 11px;
  color: var(--text-faint);
  letter-spacing: 0.06em;
}

.levelup {
  padding: 12px 14px;
  border-color: rgba(230, 185, 128, 0.4);
  animation: fadeUp 0.36s ease both;
}

.levelup-text {
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--gold-bright);
}

.levelup-actions {
  margin-top: 10px;
  display: flex;
  gap: 8px;
}

.btn.sm {
  padding: 8px 14px;
  font-size: 12px;
  border-radius: 12px;
  flex: 1;
}

.log-area {
  padding: 12px 14px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid rgba(255, 255, 255, 0.07);
}

.log-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--text-faint);
}

.chev {
  font-size: 14px;
  transition: transform 0.22s ease;

  &.open {
    transform: rotate(180deg);
  }
}

.log-list {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  max-height: 170px;
  overflow-y: auto;

  li {
    font-size: 12px;
    line-height: 1.65;
    color: var(--text-dim);
    padding-left: 10px;
    position: relative;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 8px;
      width: 3px;
      height: 3px;
      border-radius: 50%;
      background: var(--gold);
      opacity: 0.6;
    }

    &.empty {
      color: var(--text-faint);
      padding-left: 0;

      &::before {
        display: none;
      }
    }
  }
}

.log-latest {
  margin-top: 8px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--text-dim);
}

.fold-enter-active,
.fold-leave-active {
  transition: opacity 0.22s ease;
}

.fold-enter-from,
.fold-leave-to {
  opacity: 0;
}

.finish {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 4px 0;
}

.finish-crown {
  font-size: 36px;
  color: var(--gold-bright);
  text-shadow: 0 0 26px rgba(230, 185, 128, 0.6);
  animation: popIn 0.5s cubic-bezier(0.2, 1.4, 0.4, 1) both;
}

.finish-name {
  font-family: var(--font-display);
  font-size: 26px;
  color: var(--text-strong);
}

.finish-stats {
  margin-top: 14px;
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;

  div {
    padding: 12px;
    border-radius: 14px;
    text-align: center;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.09);
  }

  strong {
    display: block;
    font-family: var(--font-display);
    font-size: 22px;
    color: var(--gold-bright);
  }

  span {
    font-size: 11px;
    color: var(--text-faint);
  }
}

.finish-note {
  margin-top: 14px;
  font-size: 12px;
  color: var(--text-faint);
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;

  p {
    font-size: 13px;
    color: var(--text-faint);
  }
}
</style>
