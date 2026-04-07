<template>
  <footer class="player-bar" role="region" aria-label="播放控制">
    <div class="now">
      <div
        class="now-thumb"
        :class="{ 'now-thumb--art': !!artSrc && !artBroken }"
        :data-on="!!current"
      >
        <img
          v-if="artSrc && !artBroken"
          :src="artSrc"
          alt=""
          class="now-thumb-img"
          @error="artBroken = true"
        >
      </div>
      <div class="now-meta">
        <span class="now-title">{{ current ? current.name : '未播放' }}</span>
        <span class="now-detail">{{ playingSubtitle }}</span>
      </div>
    </div>
    <div class="player-bar-center">
      <div
        v-if="showSpectrum"
        class="spectrum-slot"
        :class="{ 'spectrum-slot--idle': !current }"
        aria-hidden="true"
        title="电平指示"
      >
        <NetRadioPlayerBarSpectrum
          :is-playing="isPlaying"
          :muted="muted"
        />
      </div>
      <div class="transport">
        <button
          type="button"
          class="btn-round"
          :disabled="!current"
          :aria-label="isPlaying ? '暂停' : '播放'"
          @click="emit('toggle-play')"
        >
          <span v-if="isPlaying" class="ic-pause" />
          <span v-else class="ic-play" />
        </button>
      </div>
      <div class="volume-block">
        <button
          type="button"
          class="btn-icon"
          :aria-label="muted ? '取消静音' : '静音'"
          @click="emit('toggle-mute')"
        >
          <span :class="muted ? 'ic-mute' : 'ic-vol'" />
        </button>
        <input
          :value="volumePercent"
          type="range"
          min="0"
          max="100"
          class="vol-slider"
          aria-label="音量"
          @input="emit('update:volumePercent', Number($event.target.value))"
        >
      </div>
    </div>
    <div class="player-bar-end">
      <button
        type="button"
        class="btn-icon btn-icon--history"
        aria-label="收听记录"
        title="收听记录"
        @click="emit('open-history')"
      >
        <span class="ic-history" aria-hidden="true" />
      </button>
    </div>
  </footer>
</template>

<script setup>
/**
 * 底部播放条三栏：左当前曲目 | 中示波器+播放+音量（整组在条内水平居中）| 右收听记录。
 */
import { ref, watch, computed, defineProps, defineEmits } from 'vue'
import NetRadioPlayerBarSpectrum from './NetRadioPlayerBarSpectrum.vue'

const props = defineProps({
  current: { type: Object, default: null },
  playingSubtitle: { type: String, required: true },
  isPlaying: { type: Boolean, required: true },
  muted: { type: Boolean, required: true },
  volumePercent: { type: Number, required: true },
  showSpectrum: { type: Boolean, default: true }
})

const emit = defineEmits([
  'toggle-play',
  'toggle-mute',
  'update:volumePercent',
  'open-history'
])

const artBroken = ref(false)

const artSrc = computed(() => {
  const c = props.current
  if (!c) return ''
  for (const k of ['largeimage', 'image', 'favicon']) {
    const u = String(c[k] || '').trim()
    if (u) return u
  }
  return ''
})

/** 换台后允许重新尝试加载封面图 */
watch(
  () =>
    [
      props.current?.stationuuid,
      props.current?.url_resolved,
      props.current?.image,
      props.current?.largeimage,
      props.current?.favicon
    ].join('|'),
  () => {
    artBroken.value = false
  }
)
</script>

<style>
/* 三区域：左右各 1fr 均分剩余空间，中间 auto 为控件宽度 → 播放与音量整体视觉居中 */
.player-bar {
  grid-column: 2;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  column-gap: 12px;
  padding: 0 var(--player-pad-right);
  background: var(--bg-panel);
  border-top: 1px solid var(--border);
  min-height: 0;
}

.now {
  grid-column: 1;
  justify-self: start;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
  max-width: min(52vw, 380px);
}

.player-bar-center {
  grid-column: 2;
  justify-self: center;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.player-bar-end {
  grid-column: 3;
  justify-self: end;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.btn-icon--history {
  margin-left: 2px;
}

.ic-history {
  width: 18px;
  height: 18px;
  background: currentColor;
  mask-size: contain;
  mask-repeat: no-repeat;
  mask-position: center;
  -webkit-mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-position: center;
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z'/%3E%3C/svg%3E");
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z'/%3E%3C/svg%3E");
}

/* 示波器：播放键左侧，固定尺寸避免无台/播放时底栏跳动；高度与主按钮接近便于扫视 */
.spectrum-slot {
  width: clamp(72px, 18vw, 104px);
  height: 30px;
  flex-shrink: 0;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid var(--border);
  background: #0c0e14;
  box-sizing: border-box;
  opacity: 1;
}

.spectrum-slot--idle {
  opacity: 0.45;
}

.now-thumb {
  position: relative;
  overflow: hidden;
  width: 40px;
  height: 40px;
  border-radius: 6px;
  flex-shrink: 0;
  background: var(--bg-card);
  border: 1px solid var(--border);
}

.now-thumb[data-on='true'] {
  background: linear-gradient(135deg, var(--accent), var(--brand-end));
}

.now-thumb--art[data-on='true'] {
  background: var(--bg-card);
}

.now-thumb-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.now-meta {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.now-title {
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.now-detail {
  font-size: 10px;
  color: var(--text-muted);
}

.transport {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.btn-round {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: var(--accent);
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.12s, opacity 0.12s;
}

.btn-round:hover:not(:disabled) {
  transform: scale(1.05);
}

.btn-round:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.ic-play,
.ic-pause {
  width: 18px;
  height: 18px;
  background: currentColor;
  mask-size: contain;
  mask-repeat: no-repeat;
  mask-position: center;
  -webkit-mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-position: center;
}

.ic-play {
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M8 5v14l11-7z'/%3E%3C/svg%3E");
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M8 5v14l11-7z'/%3E%3C/svg%3E");
  margin-left: 3px;
}

.ic-pause {
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M6 19h4V5H6v14zm8-14v14h4V5h-4z'/%3E%3C/svg%3E");
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M6 19h4V5H6v14zm8-14v14h4V5h-4z'/%3E%3C/svg%3E");
}

.volume-block {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  width: 128px;
  min-width: 100px;
  max-width: 148px;
  padding-right: 2px;
  box-sizing: border-box;
}

.btn-icon {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-icon:hover {
  color: var(--text);
  background: var(--surface-muted);
}

.ic-vol,
.ic-mute {
  width: 18px;
  height: 18px;
  background: currentColor;
  mask-size: contain;
  mask-repeat: no-repeat;
  -webkit-mask-size: contain;
  -webkit-mask-repeat: no-repeat;
}

.ic-vol {
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z'/%3E%3C/svg%3E");
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z'/%3E%3C/svg%3E");
}

.ic-mute {
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z'/%3E%3C/svg%3E");
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z'/%3E%3C/svg%3E");
}

.vol-slider {
  flex: 1;
  min-width: 0;
  width: 100%;
  height: 20px;
  margin: 0;
  padding: 0 6px;
  box-sizing: border-box;
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  cursor: pointer;
}

.vol-slider::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: 2px;
  background: var(--vol-track);
}

.vol-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 12px;
  height: 12px;
  margin-top: -4px;
  border-radius: 50%;
  background: var(--accent);
  cursor: pointer;
  box-shadow: 0 0 0 2px var(--bg-panel);
}

.vol-slider::-moz-range-track {
  height: 4px;
  border-radius: 2px;
  background: var(--vol-track);
}

.vol-slider::-moz-range-thumb {
  width: 12px;
  height: 12px;
  border: none;
  border-radius: 50%;
  background: var(--accent);
  cursor: pointer;
  box-shadow: 0 0 0 2px var(--bg-panel);
}
</style>
