<template>
  <div class="stage">
    <div class="audio-stage">
      <div class="vinyl-deck">
        <div
          class="vinyl-wrap"
          :class="{ 'vinyl-wrap--pulse': current && isPlaying }"
        >
          <template v-if="current">
            <div
              class="vinyl-disc"
              :class="vinylDiscClass"
              :style="vinylDiscStyle"
            >
              <div class="vinyl-grooves" aria-hidden="true" />
              <div class="vinyl-highlight" aria-hidden="true" />
              <div class="vinyl-label">
                <img
                  v-if="artSrc && !artBroken"
                  :src="artSrc"
                  alt=""
                  class="vinyl-label-img"
                  @error="artBroken = true"
                >
                <span
                  v-else
                  class="vinyl-label-fallback"
                  aria-hidden="true"
                />
              </div>
            </div>
          </template>
          <template v-else>
            <div
              class="vinyl-disc"
              :class="vinylDiscClassIdle"
              :style="vinylDiscStyle"
            >
              <div class="vinyl-grooves" aria-hidden="true" />
              <div class="vinyl-highlight" aria-hidden="true" />
              <div class="vinyl-label">
                <span class="vinyl-label-fallback vinyl-label-fallback--muted" aria-hidden="true" />
              </div>
            </div>
          </template>
          <div
            v-if="showTonearm"
            class="tonearm"
            :class="{ 'tonearm--playing': current && isPlaying }"
            aria-hidden="true"
          >
            <div class="tonearm__pillar" />
            <div class="tonearm__swing">
              <div class="tonearm__tube" />
              <div class="tonearm__headshell">
                <span class="tonearm__stylus" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <template v-if="current">
        <p class="audio-title">{{ current.name }}</p>
        <p class="audio-sub">{{ subtitle }}</p>
      </template>
      <template v-else>
        <p class="audio-title">未选择电台</p>
        <p class="audio-sub">在下方免费流媒体列表中选择电台，浏览器将直连公开直播流</p>
      </template>
    </div>
  </div>
</template>

<script setup>
/**
 * 主界面唱片舞台：黑胶渐变、标签封面、唱臂动画；转速由 vinylSpinSpeed 映射为 CSS 变量。
 */
import { ref, watch, computed, defineProps } from 'vue'
import {
  VINYL_DISC_BACKGROUNDS,
  vinylSpinDurationSec
} from '../../composables/useVinylAppearance'
import { stationArtUrl } from '../../composables/useStationArtAccent'

const props = defineProps({
  current: { type: Object, default: null },
  isPlaying: { type: Boolean, required: true },
  subtitle: { type: String, default: '' },
  vinylBaseColor: {
    type: String,
    default: 'black'
  },
  vinylSpinSpeed: {
    type: String,
    default: 'default'
  },
  showTonearm: { type: Boolean, default: true }
})

const spinDuration = computed(() =>
  `${vinylSpinDurationSec(props.vinylSpinSpeed)}s`
)

const vinylDiscStyle = computed(() => ({
  background: VINYL_DISC_BACKGROUNDS[props.vinylBaseColor] || VINYL_DISC_BACKGROUNDS.black,
  '--vinyl-spin-duration': spinDuration.value
}))

const vinylDiscClass = computed(() => ({
  'vinyl-disc--spin': props.isPlaying,
  'vinyl-disc--pale-base':
    props.vinylBaseColor === 'white' || props.vinylBaseColor === 'yellow'
}))

const vinylDiscClassIdle = computed(() => ({
  'vinyl-disc--pale-base':
    props.vinylBaseColor === 'white' || props.vinylBaseColor === 'yellow'
}))

const artBroken = ref(false)

const artSrc = computed(() => stationArtUrl(props.current))

/** 换台时重置封面加载失败状态，避免沿用上一次的 @error */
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
.stage {
  margin-bottom: 8px;
}

.audio-stage {
  text-align: center;
  padding: 8px 10px 4px;
}

/* 唱臂叠在唱片左上（约 10 点钟外缘），唱片尺寸不变 */
.vinyl-deck {
  display: block;
  width: fit-content;
  margin: 0 auto 10px;
}

/* 外容器：不旋转；唱臂 absolute 相对本盒 */
.vinyl-wrap {
  position: relative;
  width: 118px;
  height: 118px;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: filter 0.3s ease;
}

.tonearm {
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
}

/* 底座压在盘面左上缘 */
.tonearm__pillar {
  position: absolute;
  top: 2px;
  left: -16px;
  right: auto;
  width: 22px;
  height: 24px;
  border-radius: 5px 5px 3px 3px;
  background: linear-gradient(270deg, #252830, #4c5058, #2e3138);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    inset 0 -2px 4px rgba(0, 0, 0, 0.35),
    0 3px 10px rgba(0, 0, 0, 0.4);
}

.tonearm__pillar::after {
  content: '';
  position: absolute;
  top: 6px;
  left: 50%;
  width: 10px;
  height: 10px;
  margin-left: -5px;
  border-radius: 50%;
  background: radial-gradient(circle at 65% 30%, #8a9098, #3a3d44 55%, #1e2126);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.45);
}

/* 支点在左上；摆动角度与原先唱臂在右侧时一致 */
.tonearm__swing {
  position: absolute;
  top: 20px;
  left: -8px;
  right: auto;
  width: 8px;
  height: 92px;
  transform-origin: 50% 0;
  transform: rotate(34deg);
  transition: transform 0.55s cubic-bezier(0.33, 1, 0.68, 1);
}

.tonearm--playing .tonearm__swing {
  transform: rotate(-24deg);
}

.tonearm__tube {
  width: 5px;
  height: 68px;
  margin: 0 auto;
  border-radius: 2px;
  background: linear-gradient(
    270deg,
    #1a1c20,
    #6a6e76 42%,
    #9ea2a8 50%,
    #5a5e64 58%,
    #22252a
  );
  box-shadow:
    -1px 0 2px rgba(0, 0, 0, 0.45),
    1px 0 1px rgba(255, 255, 255, 0.06);
}

.tonearm__headshell {
  position: relative;
  width: 15px;
  height: 20px;
  margin: -1px auto 0;
  border-radius: 3px 3px 5px 5px;
  background: linear-gradient(145deg, #454950, #1f2228);
  box-shadow:
    0 2px 6px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.tonearm__stylus {
  position: absolute;
  bottom: -5px;
  left: 50%;
  width: 2px;
  height: 6px;
  margin-left: -1px;
  border-radius: 0 0 1px 1px;
  background: linear-gradient(180deg, #b8bcc4, #6e737c);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

html.theme-light .tonearm__pillar {
  background: linear-gradient(270deg, #d8dce4, #f0f2f6, #c8ccd4);
  box-shadow:
    inset 0 1px 0 #fff,
    inset 0 -1px 2px rgba(0, 0, 0, 0.08),
    0 2px 8px rgba(0, 0, 0, 0.12);
}

html.theme-light .tonearm__pillar::after {
  background: radial-gradient(circle at 65% 30%, #fff, #a8aeb8 50%, #6a7078);
}

html.theme-light .tonearm__tube {
  background: linear-gradient(
    270deg,
    #6a6e76,
    #d4d8de 45%,
    #f2f4f7 50%,
    #b8bcc4 55%,
    #5c6068
  );
}

html.theme-light .tonearm__headshell {
  background: linear-gradient(145deg, #e2e6ee, #9ca0a8);
}

.vinyl-wrap--pulse {
  animation: vinyl-wrap-glow 2.4s ease-in-out infinite;
}

@keyframes vinyl-wrap-glow {
  0%,
  100% {
    filter: drop-shadow(0 0 0 transparent);
  }
  50% {
    filter: drop-shadow(0 4px 14px var(--accent-dim));
  }
}

/* 黑胶盘：播放时整体旋转 */
.vinyl-disc {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  box-shadow:
    0 6px 28px rgba(0, 0, 0, 0.55),
    0 1px 0 rgba(255, 255, 255, 0.06) inset,
    0 -2px 12px rgba(0, 0, 0, 0.4) inset;
}

/* 33⅓ RPM：60s ÷ (100/3) ≈ 1.8s / 圈 */
.vinyl-disc--spin {
  animation: vinyl-rotate var(--vinyl-spin-duration, 1.8s) linear infinite;
}

@keyframes vinyl-rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* 沟槽纹理 */
.vinyl-grooves {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: repeating-radial-gradient(
    circle at 50% 50%,
    rgba(0, 0, 0, 0.22) 0,
    rgba(0, 0, 0, 0.22) 1px,
    transparent 1px,
    transparent 3px
  );
  pointer-events: none;
  opacity: 0.9;
}

.vinyl-disc--pale-base .vinyl-grooves {
  background: repeating-radial-gradient(
    circle at 50% 50%,
    rgba(0, 0, 0, 0.28) 0,
    rgba(0, 0, 0, 0.28) 1px,
    transparent 1px,
    transparent 3px
  );
  opacity: 0.95;
}

/* 高光弧（仿反光） */
.vinyl-highlight {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: linear-gradient(
    125deg,
    rgba(255, 255, 255, 0.14) 0%,
    transparent 38%,
    transparent 62%,
    rgba(255, 255, 255, 0.04) 100%
  );
  pointer-events: none;
}

/* 中心贴图：封面 */
.vinyl-label {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 44%;
  height: 44%;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(145deg, var(--bg-card), var(--bg-card-hover));
  border: 3px solid #1e2128;
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.12) inset,
    0 3px 14px rgba(0, 0, 0, 0.65);
  z-index: 2;
}

.vinyl-label-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* 无封面时中心图标（与唱片同转） */
.vinyl-label-fallback {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--accent);
  opacity: 0.88;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z'/%3E%3C/svg%3E")
    center / 52% no-repeat;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z'/%3E%3C/svg%3E")
    center / 52% no-repeat;
}

.vinyl-label-fallback--muted {
  opacity: 0.35;
}

html.theme-light .vinyl-label {
  border-color: #d0d4dc;
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.5) inset,
    0 3px 12px rgba(0, 0, 0, 0.2);
}

html.theme-light .vinyl-disc:not(.vinyl-disc--pale-base) .vinyl-grooves {
  background: repeating-radial-gradient(
    circle at 50% 50%,
    rgba(0, 0, 0, 0.12) 0,
    rgba(0, 0, 0, 0.12) 1px,
    transparent 1px,
    transparent 3px
  );
}

@media (prefers-reduced-motion: reduce) {
  .vinyl-disc--spin {
    animation: none;
  }

  .vinyl-wrap--pulse {
    animation: none;
  }

  .tonearm__swing {
    transition: none;
  }
}

.audio-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  padding: 0 8px;
}

.audio-sub {
  margin: 4px 0 0;
  font-size: 11px;
  color: var(--text-muted);
  line-height: 1.35;
  padding: 0 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
