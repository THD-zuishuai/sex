<script setup lang="ts">
import { computed } from 'vue'
import { MODE_META } from '@/data/constants'
import { state, stats } from '@/game/core'
import { resetGame } from '@/game/store'

const hasSave = computed(() => !!state.game && !state.game.finished)

function goSetup(): void {
  state.screen = 'setup'
}

function continueGame(): void {
  if (!state.game) return
  state.screen = 'game'
}

function goCollection(): void {
  state.screen = 'collection'
}

function startFresh(): void {
  resetGame()
  state.screen = 'setup'
}
</script>

<template>
  <div class="home">
    <header class="hero">
      <p class="eyebrow">18+ · 仅供成年伴侣</p>
      <h1 class="brand serif">
        <span class="brand-line">Couple</span>
        <span class="brand-line accent">Ludo</span>
      </h1>
      <p class="tagline">双人同屏 · 情趣飞行棋</p>
      <p class="intro">
        180 张原创分级任务卡，从暧昧热身走到私密挑战。<br />
        一切节奏都由你们决定，任何时候都可以说不。
      </p>
    </header>

    <section class="stat-row">
      <div class="stat">
        <strong>{{ stats.total }}</strong>
        <span>任务卡</span>
      </div>
      <div class="stat">
        <strong>{{ stats.favorites }}</strong>
        <span>已收藏</span>
      </div>
      <div class="stat">
        <strong>{{ stats.available }}</strong>
        <span>当前可用</span>
      </div>
    </section>

    <section class="actions">
      <button v-if="hasSave" class="btn primary big" type="button" @click="continueGame">
        继续未完成的局
        <small>{{ state.game?.players[state.game.currentSide].name }} 的回合</small>
      </button>

      <button class="btn primary big" type="button" @click="goSetup">
        {{ hasSave ? '重新开一局' : '开始游戏' }}
        <small>输入昵称 · 选择氛围</small>
      </button>

      <div class="secondary">
        <button class="btn ghost" type="button" @click="goCollection">
          任务库
          <small>筛选 / 收藏 / 自定义</small>
        </button>
        <button v-if="hasSave" class="btn subtle" type="button" @click="startFresh">
          结束本局
          <small>会清空进度存档</small>
        </button>
      </div>
    </section>

    <section class="modes">
      <p class="section-label">三种氛围</p>
      <div class="mode-list">
        <div v-for="(meta, key) in MODE_META" :key="key" class="mode glass">
          <p class="mode-name">{{ meta.name }}</p>
          <p class="mode-en">{{ meta.en }}</p>
          <p class="mode-desc">{{ meta.desc }}</p>
          <p class="mode-hint">{{ meta.hint }}</p>
        </div>
      </div>
    </section>

    <footer class="consent">
      <p class="consent-title">同意与安全</p>
      <ul>
        <li>本游戏面向 18 岁以上的成年伴侣，请在双方自愿的前提下进行。</li>
        <li>任何任务都可以直接跳过，也可以随时用一句话叫停，不需要理由。</li>
        <li>建议事先约定你们的「安全词」，并确认彼此的边界与身体状况。</li>
        <li>所有数据仅保存在本机浏览器，不会上传到任何服务器。</li>
      </ul>
    </footer>
  </div>
</template>

<style scoped lang="scss">
.home {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding-bottom: 12px;
  animation: fadeUp 0.5s ease both;
}

.hero {
  padding-top: 18px;
  text-align: center;
}

.eyebrow {
  font-size: 11px;
  letter-spacing: 0.32em;
  text-transform: uppercase;
  color: var(--gold);
  opacity: 0.85;
}

.brand {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  line-height: 0.96;
}

.brand-line {
  display: block;
  font-size: clamp(52px, 17vw, 84px);
  letter-spacing: -0.01em;
  color: var(--text-strong);

  &.accent {
    color: transparent;
    background: linear-gradient(100deg, #e6b980 5%, #f2a7b8 45%, #e8638f 75%, #b0334f 100%);
    -webkit-background-clip: text;
    background-clip: text;
    letter-spacing: 0.02em;
  }
}

.tagline {
  margin-top: 14px;
  font-size: 13px;
  letter-spacing: 0.4em;
  color: var(--text-dim);
}

.intro {
  margin-top: 14px;
  font-size: 13px;
  line-height: 1.9;
  color: var(--text-faint);
}

.stat-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.stat {
  padding: 12px 8px;
  border-radius: 16px;
  text-align: center;
  background: rgba(255, 255, 255, 0.045);
  border: 1px solid rgba(255, 255, 255, 0.08);

  strong {
    display: block;
    font-family: var(--font-display);
    font-size: 22px;
    color: var(--gold-bright);
  }

  span {
    font-size: 11px;
    letter-spacing: 0.1em;
    color: var(--text-faint);
  }
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.btn.big {
  padding: 16px 20px;
  flex-direction: column;
  gap: 4px;
  font-size: 15.5px;
  border-radius: 18px;

  small {
    font-size: 11px;
    font-weight: 400;
    letter-spacing: 0.1em;
    opacity: 0.6;
  }
}

.secondary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;

  .btn {
    flex-direction: column;
    gap: 3px;
    padding: 13px 12px;
    border-radius: 16px;

    small {
      font-size: 10.5px;
      opacity: 0.55;
    }
  }
}

.section-label {
  font-size: 11px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--text-faint);
  margin-bottom: 10px;
}

.mode-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mode {
  padding: 14px 16px;
}

.mode-name {
  font-size: 14.5px;
  color: var(--text-strong);
  letter-spacing: 0.06em;
}

.mode-en {
  margin-top: 2px;
  font-size: 10.5px;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: var(--gold);
  opacity: 0.7;
}

.mode-desc {
  margin-top: 8px;
  font-size: 12.5px;
  line-height: 1.75;
  color: var(--text-dim);
}

.mode-hint {
  margin-top: 6px;
  font-size: 11px;
  color: var(--text-faint);
}

.consent {
  padding: 14px 16px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.07);

  ul {
    margin: 8px 0 0;
    padding-left: 16px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  li {
    font-size: 11.5px;
    line-height: 1.75;
    color: var(--text-faint);
  }
}

.consent-title {
  font-size: 11px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--gold);
  opacity: 0.75;
}
</style>
