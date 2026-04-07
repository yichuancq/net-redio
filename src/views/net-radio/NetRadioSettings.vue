<template>
  <div class="settings-view">
    <header class="settings-toolbar">
      <button
        type="button"
        class="settings-back"
        aria-label="返回主界面"
        title="返回"
        @click="emit('back')"
      >
        <span class="settings-back-icon" aria-hidden="true" />
      </button>
      <h1 class="settings-title">设置</h1>
    </header>
    <div class="settings-body">
      <section class="settings-block" aria-labelledby="settings-theme-accent">
        <h2 id="settings-theme-accent" class="settings-block-title">
          主题色
        </h2>
        <p class="settings-block-hint">
          所选颜色用作界面强调色（侧栏、按钮高亮、收藏角标、播放条等）；与明暗主题可同时使用。
        </p>
        <div
          v-if="recentDisplayHexes.length"
          class="theme-accent-recent"
          aria-labelledby="settings-theme-accent-recent"
        >
          <h3 id="settings-theme-accent-recent" class="theme-accent-subtitle">
            最近使用的颜色
          </h3>
          <div
            class="theme-accent-recent-row"
            role="list"
            aria-label="最近使用的主题色（最多 5 个）"
          >
            <button
              v-for="hex in recentDisplayHexes"
              :key="'r-' + hex"
              type="button"
              class="theme-accent-swatch"
              :class="{ 'theme-accent-swatch--selected': isAccentSelected(hex) }"
              role="listitem"
              :aria-pressed="isAccentSelected(hex)"
              :aria-label="`主题色 ${hex}`"
              :style="{ '--swatch': hex }"
              @click="pickAccent(hex)"
            >
              <span class="theme-accent-swatch__fill" aria-hidden="true" />
              <span
                v-if="isAccentSelected(hex)"
                class="theme-accent-swatch__check"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
        <div
          class="theme-accent-grid"
          role="list"
          aria-label="主题色色板"
        >
          <button
            v-for="hex in accentPalette"
            :key="hex"
            type="button"
            class="theme-accent-swatch theme-accent-swatch--grid"
            :class="{ 'theme-accent-swatch--selected': isAccentSelected(hex) }"
            role="listitem"
            :aria-pressed="isAccentSelected(hex)"
            :aria-label="`主题色 ${hex}`"
            :style="{ '--swatch': hex }"
            @click="pickAccent(hex)"
          >
            <span class="theme-accent-swatch__fill" aria-hidden="true" />
            <span
              v-if="isAccentSelected(hex)"
              class="theme-accent-swatch__check"
              aria-hidden="true"
            />
          </button>
        </div>
      </section>

      <section class="settings-block" aria-labelledby="settings-vinyl-color">
        <h2 id="settings-vinyl-color" class="settings-block-title">
          唱片底片颜色
        </h2>
        <p class="settings-block-hint">
          主界面黑胶盘底色（与主题明暗无关，按所选颜色显示）。
        </p>
        <div
          class="settings-segmented"
          role="radiogroup"
          aria-labelledby="settings-vinyl-color"
        >
          <label
            v-for="opt in colorOptions"
            :key="opt.id"
            class="settings-chip"
            :class="{ 'settings-chip--active': vinylBaseColor === opt.id }"
          >
            <input
              type="radio"
              class="settings-chip-input"
              name="vinyl-base-color"
              :value="opt.id"
              :checked="vinylBaseColor === opt.id"
              @change="onColorChange(opt.id)"
            >
            <span class="settings-chip-swatch" :data-color="opt.id" aria-hidden="true" />
            <span class="settings-chip-label">{{ opt.label }}</span>
          </label>
        </div>
      </section>

      <section class="settings-block" aria-labelledby="settings-vinyl-speed">
        <h2 id="settings-vinyl-speed" class="settings-block-title">
          唱片旋转速度
        </h2>
        <p class="settings-block-hint">
          播放时黑胶盘转动一圈所需时间（默认约 33⅓ 转观感）。
        </p>
        <div
          class="settings-slip"
          role="radiogroup"
          aria-labelledby="settings-vinyl-speed"
        >
          <div class="settings-slip-rail">
            <div
              class="settings-slip-thumb"
              :style="{ '--slip-i': String(speedIndex) }"
              aria-hidden="true"
            />
            <button
              v-for="opt in speedOptions"
              :key="opt.id"
              type="button"
              class="settings-slip-cell"
              :class="{ 'settings-slip-cell--active': vinylSpinSpeed === opt.id }"
              role="radio"
              :aria-checked="vinylSpinSpeed === opt.id"
              @click="onSpeedChange(opt.id)"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>
      </section>

      <section class="settings-block" aria-labelledby="settings-tonearm">
        <h2 id="settings-tonearm" class="settings-block-title">
          显示唱臂
        </h2>
        <p class="settings-block-hint">
          主界面唱片左上方的唱针摆臂；关闭后主界面不再显示唱臂。
        </p>
        <div class="settings-switch-row">
          <span class="settings-switch-text" aria-hidden="true">否</span>
          <button
            type="button"
            class="settings-switch"
            role="switch"
            :aria-checked="showTonearm"
            :aria-label="showTonearm ? '显示唱臂：开' : '显示唱臂：关'"
            @click="emit('update:showTonearm', !showTonearm)"
          >
            <span class="settings-switch-track">
              <span class="settings-switch-knob" />
            </span>
          </button>
          <span class="settings-switch-text" aria-hidden="true">是</span>
        </div>
      </section>

      <section class="settings-block" aria-labelledby="settings-spectrum">
        <h2 id="settings-spectrum" class="settings-block-title">
          显示示波器
        </h2>
        <p class="settings-block-hint">
          主界面底部播放栏左侧的电平波形；关闭后主界面不再显示该区域。
        </p>
        <div class="settings-switch-row">
          <span class="settings-switch-text" aria-hidden="true">否</span>
          <button
            type="button"
            class="settings-switch"
            role="switch"
            :aria-checked="showSpectrum"
            :aria-label="showSpectrum ? '显示示波器：开' : '显示示波器：关'"
            @click="emit('update:showSpectrum', !showSpectrum)"
          >
            <span class="settings-switch-track">
              <span class="settings-switch-knob" />
            </span>
          </button>
          <span class="settings-switch-text" aria-hidden="true">是</span>
        </div>
      </section>

      <p class="settings-meta">
        电台清单：<code>public/stations.json</code> · 更新命令 <code>npm run stations:somafm</code>
      </p>
    </div>
  </div>
</template>

<script setup>
/**
 * 设置页：主题色（最近 + 色板）、唱片颜色/转速、唱臂与示波器开关；状态经 v-model 与 App 同步。
 */
import { computed, defineEmits, defineProps } from 'vue'
import {
  VINYL_BASE_COLOR_OPTIONS,
  VINYL_SPIN_SPEED_OPTIONS
} from '../../composables/useVinylAppearance'
import {
  accentHexEqual,
  THEME_ACCENT_RECENT_MAX
} from '../../composables/useThemeAccentColor'
import { THEME_ACCENT_PALETTE } from '../../data/themeAccentPalette'

const props = defineProps({
  vinylBaseColor: { type: String, required: true },
  vinylSpinSpeed: { type: String, required: true },
  showTonearm: { type: Boolean, required: true },
  showSpectrum: { type: Boolean, required: true },
  effectiveAccentHex: { type: String, required: true },
  recentAccentHexes: { type: Array, default: () => [] }
})

const emit = defineEmits([
  'back',
  'update:vinylBaseColor',
  'update:vinylSpinSpeed',
  'update:showTonearm',
  'update:showSpectrum',
  'update:themeAccentHex'
])

const colorOptions = VINYL_BASE_COLOR_OPTIONS
const speedOptions = VINYL_SPIN_SPEED_OPTIONS
const accentPalette = THEME_ACCENT_PALETTE

/** 防御性截断，与 composable 中最多 5 条一致 */
const recentDisplayHexes = computed(() =>
  props.recentAccentHexes.slice(0, THEME_ACCENT_RECENT_MAX)
)

function isAccentSelected (hex) {
  return accentHexEqual(props.effectiveAccentHex, hex)
}

function pickAccent (hex) {
  emit('update:themeAccentHex', hex)
}

const speedIndex = computed(() => {
  const i = speedOptions.findIndex((o) => o.id === props.vinylSpinSpeed)
  return i >= 0 ? i : 0
})

function onColorChange (id) {
  emit('update:vinylBaseColor', id)
}

function onSpeedChange (id) {
  emit('update:vinylSpinSpeed', id)
}
</script>

<style scoped>
.settings-view {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--bg-root);
}

.settings-toolbar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px var(--main-pad-x) 10px;
  border-bottom: 1px solid var(--border);
}

.settings-back {
  flex-shrink: 0;
  width: 36px;
  height: 32px;
  margin: 0;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg-card);
  color: var(--text-muted);
  cursor: pointer;
  transition: background 0.15s, color 0.15s, border-color 0.15s;
}

.settings-back:hover {
  color: var(--accent);
  background: var(--bg-card-hover);
}

.settings-back:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.settings-back-icon {
  width: 18px;
  height: 18px;
  background: currentColor;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z'/%3E%3C/svg%3E")
    center / contain no-repeat;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z'/%3E%3C/svg%3E")
    center / contain no-repeat;
}

.settings-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.settings-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 14px var(--main-pad-x) 16px;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.settings-body::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

.settings-block {
  margin-bottom: 22px;
}

.settings-block-title {
  margin: 0 0 6px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.settings-block-hint {
  margin: 0 0 10px;
  font-size: 11px;
  line-height: 1.45;
  color: var(--text-muted);
}

.settings-segmented {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* 三档转速：轨道内滑块高亮 */
.settings-slip {
  max-width: 220px;
}

.settings-slip-rail {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: stretch;
  min-height: 30px;
  padding: 3px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--bg-card);
  box-sizing: border-box;
}

.settings-slip-thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  height: calc(100% - 6px);
  width: calc((100% - 6px) / 3);
  border-radius: 999px;
  background: var(--accent);
  opacity: 0.2;
  pointer-events: none;
  transition: transform 0.22s ease;
  transform: translateX(calc(100% * var(--slip-i, 0)));
  z-index: 0;
}

.settings-slip-cell {
  position: relative;
  z-index: 1;
  margin: 0;
  padding: 4px 4px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  transition: color 0.15s, font-weight 0.15s;
}

.settings-slip-cell:hover {
  color: var(--text-muted);
  filter: brightness(1.15);
}

.settings-slip-cell--active {
  color: var(--accent);
  font-weight: 600;
}

.settings-slip-cell:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

/* 示波器：是/否 滑动开关 */
.settings-switch-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.settings-switch-text {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-muted);
  min-width: 1.1em;
  text-align: center;
}

.settings-switch {
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  line-height: 0;
}

.settings-switch:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
  border-radius: 999px;
}

.settings-switch-track {
  display: block;
  width: 40px;
  height: 22px;
  border-radius: 11px;
  background: var(--surface-muted);
  border: 1px solid var(--border);
  box-sizing: border-box;
  position: relative;
  transition: background 0.2s ease, border-color 0.2s ease;
}

.settings-switch[aria-checked='true'] .settings-switch-track {
  background: var(--accent);
  border-color: transparent;
  opacity: 0.92;
}

.settings-switch-knob {
  position: absolute;
  top: 50%;
  left: 2px;
  width: 16px;
  height: 16px;
  margin-top: -8px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
  transition: transform 0.22s ease;
}

.settings-switch[aria-checked='true'] .settings-switch-knob {
  transform: translateX(18px);
}

html.theme-light .settings-switch-knob {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

.settings-chip {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-width: 52px;
  padding: 8px 10px 7px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg-card);
  cursor: pointer;
  transition:
    background 0.15s,
    border-color 0.15s,
    color 0.15s,
    box-shadow 0.15s;
}

.settings-chip:hover {
  background: var(--bg-card-hover);
}

.settings-chip--active {
  border-color: var(--accent);
  box-shadow: 0 0 0 1px var(--accent-dim);
  color: var(--accent);
}

.settings-chip--text-only {
  flex: 1;
  min-width: 0;
  flex-direction: row;
  gap: 0;
  padding: 9px 12px;
}

.settings-chip-input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
  margin: 0;
}

.settings-chip:focus-within {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.settings-chip-swatch {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: none;
}

.settings-chip-swatch[data-color='black'] {
  background: #2a2d35;
}

.settings-chip-swatch[data-color='white'] {
  background: #e4e7ef;
}

.settings-chip-swatch[data-color='blue'] {
  background: #355a8c;
}

.settings-chip-swatch[data-color='red'] {
  background: #a63d48;
}

.settings-chip-swatch[data-color='yellow'] {
  background: #c9a227;
}

html.theme-light .settings-chip-swatch {
  border-color: rgba(0, 0, 0, 0.18);
  box-shadow: none;
}

.settings-chip-label {
  font-size: 11px;
  font-weight: 500;
  line-height: 1.2;
}

.settings-chip--text-only .settings-chip-label {
  font-size: 12px;
}

.theme-accent-recent {
  margin-bottom: 14px;
}

.theme-accent-subtitle {
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
  letter-spacing: 0.02em;
}

.theme-accent-recent-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  max-width: 100%;
}

.theme-accent-grid {
  --theme-accent-grid-cell: 60px;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  overflow: hidden;
}

.theme-accent-swatch {
  position: relative;
  margin: 0;
  padding: 0;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border: 2px solid transparent;
  border-radius: 6px;
  cursor: pointer;
  background: transparent;
  box-sizing: border-box;
  overflow: hidden;
  transition: border-color 0.12s ease, transform 0.12s ease;
}

.theme-accent-swatch--grid {
  width: var(--theme-accent-grid-cell, 60px);
  height: var(--theme-accent-grid-cell, 60px);
  flex-shrink: 0;
}

.theme-accent-swatch:hover {
  transform: scale(1.04);
}

.theme-accent-swatch:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.theme-accent-swatch__fill {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--swatch);
  border-radius: 4px;
}

.theme-accent-swatch--selected {
  border-color: #0a0a0a;
}

html.theme-light .theme-accent-swatch--selected {
  border-color: #0f172a;
}

.theme-accent-swatch__check {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 14px;
  height: 14px;
  border-radius: 2px;
  background: #0a0a0a;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.35);
  pointer-events: none;
  z-index: 1;
}

.theme-accent-swatch__check::after {
  content: '';
  position: absolute;
  left: 4px;
  top: 4px;
  width: 5px;
  height: 8px;
  border: solid #fff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.settings-meta {
  margin: 20px 0 0;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-muted);
}

.settings-meta code {
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--surface-muted);
}
</style>
