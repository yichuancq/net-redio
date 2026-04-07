<template>
  <div class="history-view">
    <header class="history-toolbar">
      <button
        type="button"
        class="history-back"
        aria-label="返回主界面"
        title="返回"
        @click="emit('back')"
      >
        <span class="history-back-icon" aria-hidden="true" />
      </button>
      <h1 class="history-title">收听记录</h1>
      <button
        type="button"
        class="history-clear-all"
        :disabled="!items.length"
        @click="onClearAllClick"
      >
        清空全部
      </button>
    </header>
    <div class="history-body">
      <p v-if="!items.length" class="history-empty">
        暂无收听记录。在电台列表中选择电台播放后，会按时间显示在这里。
      </p>
      <ul
        v-else
        class="history-list"
        aria-label="最近收听"
      >
        <li
          v-for="row in items"
          :key="row.id"
          class="history-item"
        >
          <div class="history-row">
            <button
              type="button"
              class="history-row-play"
              @click="emit('play', row.id)"
            >
              <span class="history-row-main">
                <span class="history-row-name">{{ row.name }}</span>
                <span
                  v-if="row.country"
                  class="history-row-country"
                >{{ row.country }}</span>
              </span>
            </button>
            <div class="history-row-tail">
              <time
                class="history-row-time"
                :datetime="new Date(row.at).toISOString()"
              >{{ formatAt(row.at) }}</time>
              <button
                type="button"
                class="history-delete"
                :aria-label="`删除 ${row.name}`"
                title="删除此条"
                @click.stop="emit('remove-item', row.id)"
              >
                <span class="history-delete-icon" aria-hidden="true" />
              </button>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
/**
 * 收听记录页：与设置页相同的主区占位与返回逻辑，列表项点击回首页并播放对应电台。
 */
import { defineEmits, defineProps } from 'vue'

const props = defineProps({
  items: { type: Array, default: () => [] }
})

const emit = defineEmits(['back', 'play', 'clear-all', 'remove-item'])

function onClearAllClick () {
  if (!props.items.length) return
  emit('clear-all')
}

function formatAt (ts) {
  try {
    return new Date(ts).toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return ''
  }
}
</script>

<style scoped>
.history-view {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--bg-root);
}

.history-toolbar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px var(--main-pad-x) 10px;
  border-bottom: 1px solid var(--border);
}

.history-toolbar .history-title {
  flex: 1;
  min-width: 0;
}

.history-clear-all {
  flex-shrink: 0;
  margin: 0;
  padding: 6px 10px;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg-card);
  color: var(--text-muted);
  cursor: pointer;
  transition: background 0.15s, color 0.15s, border-color 0.15s, opacity 0.15s;
}

.history-clear-all:hover:not(:disabled) {
  color: var(--accent);
  border-color: var(--accent);
  background: var(--bg-card-hover);
}

.history-clear-all:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.history-clear-all:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.history-back {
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

.history-back:hover {
  color: var(--accent);
  background: var(--bg-card-hover);
}

.history-back:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.history-back-icon {
  width: 18px;
  height: 18px;
  background: currentColor;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z'/%3E%3C/svg%3E")
    center / contain no-repeat;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z'/%3E%3C/svg%3E")
    center / contain no-repeat;
}

.history-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.history-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 14px var(--main-pad-x) 16px;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.history-body::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

.history-empty {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-muted);
}

.history-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.history-item {
  margin: 0 0 6px;
}

.history-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg-card);
  color: inherit;
  box-sizing: border-box;
  transition: background 0.15s, border-color 0.15s;
}

.history-row-play {
  flex: 1;
  min-width: 0;
  margin: 0;
  padding: 0;
  display: block;
  border: none;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  font: inherit;
}

.history-row-tail {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

.history-delete {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  margin: 0;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.history-delete:hover {
  color: #f87171;
  background: var(--surface-muted);
}

.history-delete:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.history-delete-icon {
  width: 16px;
  height: 16px;
  background: currentColor;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z'/%3E%3C/svg%3E")
    center / contain no-repeat;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'%3E%3Cpath d='M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z'/%3E%3C/svg%3E")
    center / contain no-repeat;
}

.history-row:hover {
  background: var(--bg-card-hover);
  border-color: var(--card-active-border);
}

.history-row-play:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
  border-radius: 4px;
}

.history-row-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.history-row-name {
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.history-row-country {
  font-size: 10px;
  color: var(--text-muted);
}

.history-row-time {
  flex-shrink: 0;
  font-size: 10px;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}
</style>
