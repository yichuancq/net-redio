<template>
  <!-- 三列电台卡片：点击选台；星标 @click.stop 避免触发行点击 -->
  <div>
    <h2 class="section-title">{{ sectionTitle }}</h2>
    <div class="grid">
      <button
        v-for="(s, idx) in stations"
        :key="s.id"
        type="button"
        class="card"
        :class="{ active: currentId === s.id }"
        :aria-label="`电台 ${idx + 1}，${s.name}`"
        @click="emit('select', s)"
      >
        <div
          class="card-avatar"
          :class="{ 'has-cover': !!s.coverUrl }"
          :data-type="s.type"
          :style="s.coverUrl ? { backgroundImage: 'url(' + JSON.stringify(s.coverUrl) + ')' } : undefined"
        >
          <span v-if="s.live" class="card-live">LIVE</span>
        </div>
        <div class="card-body">
          <span class="card-name"><span class="card-name-num">{{ idx + 1 }}.</span>{{ s.name }}</span>
          <span v-if="s.provider" class="card-provider">{{ s.provider }}</span>
          <span class="card-desc">{{ s.description }}</span>
        </div>
        <button
          type="button"
          class="card-fav"
          :class="{ 'card-fav--on': isFavorite(s.id) }"
          :aria-pressed="isFavorite(s.id)"
          :aria-label="isFavorite(s.id) ? `取消收藏 ${s.name}` : `收藏 ${s.name}`"
          @click.stop="emit('toggle-favorite', s.id)"
        >
          <span class="card-fav-icon" aria-hidden="true" />
        </button>
      </button>
    </div>
    <p v-if="!stations.length" class="empty">{{ emptyHint }}</p>
  </div>
</template>

<script setup>
/**
 * 流媒体电台网格列表；isFavorite 由父组件注入（与 station id 一致）。
 */
import { defineProps, defineEmits } from 'vue'

defineProps({
  stations: { type: Array, required: true },
  currentId: { type: String, default: null },
  isFavorite: { type: Function, required: true },
  emptyHint: { type: String, default: '没有匹配的电台' },
  sectionTitle: { type: String, default: '免费流媒体电台' }
})

const emit = defineEmits(['select', 'toggle-favorite'])
</script>

<style>
.section-title {
  margin: 0 0 6px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.card {
  position: relative;
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 10px;
  padding: 8px 36px 8px 8px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg-card);
  color: inherit;
  cursor: pointer;
  text-align: left;
  overflow: hidden;
  transition: transform 0.15s, border-color 0.15s, background 0.15s;
}

.card:hover {
  transform: translateY(-2px);
  background: var(--bg-card-hover);
  border-color: var(--card-active-border);
}

.card.active {
  border-color: var(--accent);
  box-shadow: 0 0 0 1px var(--accent);
}

/* 与底栏 now-thumb 一致的小方头像 */
.card-avatar {
  position: relative;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: linear-gradient(135deg, #2a2f3d, #1a1d26);
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.card-avatar[data-type='hls'],
.card-avatar[data-type='mp4'],
.card-avatar[data-type='dash'] {
  background: linear-gradient(135deg, #1e3a5f, #12141a);
}

.card-avatar[data-type='audio'] {
  background: linear-gradient(135deg, #3d2a5f, #12141a);
}

.card-avatar.has-cover[data-type='hls'],
.card-avatar.has-cover[data-type='mp4'],
.card-avatar.has-cover[data-type='dash'],
.card-avatar.has-cover[data-type='audio'] {
  background-color: var(--bg-card);
}

html.theme-light .card-avatar {
  background: linear-gradient(135deg, #d5dce8, #c4ccd8);
}

html.theme-light .card-avatar[data-type='hls'],
html.theme-light .card-avatar[data-type='mp4'],
html.theme-light .card-avatar[data-type='dash'] {
  background: linear-gradient(135deg, #b8cef0, #9eb6dc);
}

html.theme-light .card-avatar[data-type='audio'] {
  background: linear-gradient(135deg, #d4c8ec, #bfb0df);
}

html.theme-light .card-avatar.has-cover[data-type='hls'],
html.theme-light .card-avatar.has-cover[data-type='mp4'],
html.theme-light .card-avatar.has-cover[data-type='dash'],
html.theme-light .card-avatar.has-cover[data-type='audio'] {
  background-color: var(--bg-card);
}

.card-avatar .card-live {
  z-index: 1;
}

.card-name-num {
  margin-right: 0.28em;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: var(--accent);
  opacity: 0.95;
}

.card-fav {
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 2;
  width: 26px;
  height: 26px;
  margin: 0;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.45);
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s, transform 0.12s;
}

.card-fav:hover {
  background: rgba(0, 0, 0, 0.65);
  transform: scale(1.06);
}

.card-fav:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}

.card-fav-icon {
  width: 14px;
  height: 14px;
  background: currentColor;
  opacity: 0.85;
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.03 4.38.38-3.32 2.88 1 4.28L12 15.4z'/%3E%3C/svg%3E");
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.03 4.38.38-3.32 2.88 1 4.28L12 15.4z'/%3E%3C/svg%3E");
  mask-size: contain;
  -webkit-mask-size: contain;
  mask-repeat: no-repeat;
  -webkit-mask-repeat: no-repeat;
  mask-position: center;
  -webkit-mask-position: center;
}

.card-fav--on {
  color: #ffb020;
  background: rgba(0, 0, 0, 0.55);
}

.card-fav--on .card-fav-icon {
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z'/%3E%3C/svg%3E");
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z'/%3E%3C/svg%3E");
  opacity: 1;
}

html.theme-light .card-fav {
  background: rgba(255, 255, 255, 0.65);
  color: #3d4a5c;
}

html.theme-light .card-fav:hover {
  background: rgba(255, 255, 255, 0.9);
}

html.theme-light .card-fav--on {
  color: #c2410c;
}

.card-live {
  position: absolute;
  right: 2px;
  bottom: 2px;
  font-size: 7px;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: #fff;
  background: rgba(0, 0, 0, 0.6);
  padding: 0.1rem 0.25rem;
  border-radius: 3px;
  line-height: 1;
}

.card-body {
  flex: 1;
  min-width: 0;
  padding: 0 0 2px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-height: 0;
}

.card-name {
  font-size: 12px;
  font-weight: 600;
  line-height: 1.25;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-provider {
  font-size: 9px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--accent);
  opacity: 0.95;
}

.card-desc {
  font-size: 10px;
  color: var(--text-muted);
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.empty {
  color: var(--text-muted);
  font-size: 12px;
  padding: 24px;
  text-align: center;
}
</style>
