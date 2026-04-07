<template>
  <!-- 侧栏：固定「所有电台」+ 按大洲折叠的国家列表；与 App activeNavKey 联动 -->
  <button
    type="button"
    class="sidebar-toggle"
    :class="{ 'is-collapsed': !open }"
    :aria-expanded="open"
    aria-controls="sidebar-nav-radio"
    :aria-label="open ? '隐藏导航面板' : '显示导航面板'"
    @click="emit('update:open', !open)"
  >
    <span class="sidebar-toggle-chevron" aria-hidden="true" />
  </button>
  <aside
    id="sidebar-nav-radio"
    class="sidebar"
    :aria-hidden="!open"
  >
    <div class="brand">
      <span class="brand-mark" aria-hidden="true" />
      <div class="brand-text">
        <strong>NetRadio</strong>
        <span>免费流媒体 · stations.json</span>
      </div>
    </div>
    <div class="sidebar-nav-pinned">
      <button
        type="button"
        class="nav-item nav-item--all"
        :class="{ active: activeKey === 'all' }"
        @click="emit('select-all-stations')"
      >
        所有电台
      </button>
    </div>
    <nav class="nav" aria-label="电台导航">
      <details
        v-for="block in continentNav"
        :key="block.id"
        class="nav-continent"
      >
        <summary class="nav-continent-summary">
          {{ block.name }}
        </summary>
        <div
          v-if="block.countries.length"
          class="nav-country-list"
        >
          <button
            v-for="c in block.countries"
            :key="c.navKey"
            type="button"
            class="nav-item nav-item--country"
            :class="{ active: activeKey === c.navKey }"
            @click="emit('select-country', { code: c.code, label: c.label, navKey: c.navKey })"
          >
            <span class="nav-country-text">{{ c.label }}</span>
          </button>
        </div>
        <p
          v-else
          class="nav-continent-empty"
        >
          暂无
        </p>
      </details>
    </nav>
  </aside>
</template>

<script setup>
/**
 * 电台导航侧栏：折叠按钮、品牌区、洲际 details 与国家按钮。
 */
import { defineProps, defineEmits } from 'vue'

defineProps({
  open: { type: Boolean, required: true },
  activeKey: { type: String, required: true },
  continentNav: { type: Array, required: true }
})

const emit = defineEmits(['update:open', 'select-country', 'select-all-stations'])
</script>

<style>
.sidebar-toggle {
  position: absolute;
  top: 50%;
  left: calc(var(--sidebar-w) - 11px);
  z-index: 30;
  width: 22px;
  height: 52px;
  margin: 0;
  padding: 0;
  border: 1px solid var(--border);
  border-left: none;
  border-radius: 0 8px 8px 0;
  background: var(--bg-panel);
  color: var(--text-muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--toggle-shadow);
  transition:
    left 0.28s cubic-bezier(0.4, 0, 0.2, 1),
    background 0.15s,
    color 0.15s,
    border-color 0.15s;
}

.sidebar-toggle:hover {
  color: var(--accent);
  background: var(--bg-card-hover);
}

.sidebar-toggle:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.app.sidebar-collapsed .sidebar-toggle {
  left: 6px;
  border-left: 1px solid var(--border);
  border-radius: 8px;
  box-shadow: var(--toggle-shadow-collapsed);
}

.sidebar-toggle-chevron {
  display: block;
  width: 7px;
  height: 7px;
  border-top: 2px solid currentColor;
  border-right: 2px solid currentColor;
  transform: rotate(-135deg);
  margin-left: 3px;
  transition: transform 0.22s ease, margin 0.22s ease;
}

.sidebar-toggle.is-collapsed .sidebar-toggle-chevron {
  transform: rotate(45deg);
  margin-left: -1px;
}

.sidebar {
  grid-row: span 2;
  background: var(--bg-panel);
  border-right: 1px solid var(--border);
  padding: 12px 10px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
  transition: opacity 0.2s ease, border-color 0.2s ease;
}

.app.sidebar-collapsed .sidebar {
  border-right-color: transparent;
  pointer-events: none;
  opacity: 0;
}

.brand {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 固定在侧栏上部，不参与下方大洲列表滚动 */
.sidebar-nav-pinned {
  flex-shrink: 0;
  margin: 0 -2px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border);
}

.brand-mark {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: linear-gradient(135deg, var(--accent), var(--brand-end));
  box-shadow: 0 3px 14px var(--accent-dim);
  flex-shrink: 0;
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
  min-width: 0;
}

.brand-text strong {
  font-size: 14px;
  letter-spacing: 0.02em;
}

.brand-text span {
  font-size: 11px;
  color: var(--text-muted);
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-height: 0;
  overflow-y: auto;
  flex: 1;
  padding-top: 2px;
  padding-right: 2px;
}

.nav-item--all {
  width: 100%;
  font-weight: 600;
}

.nav-continent {
  border-radius: 6px;
}

.nav-continent-summary {
  list-style: none;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  cursor: pointer;
  padding: 6px 8px;
  border-radius: 6px;
  user-select: none;
  transition: background 0.15s, color 0.15s;
}

.nav-continent-summary::-webkit-details-marker {
  display: none;
}

.nav-continent-summary::before {
  content: '';
  display: inline-block;
  width: 0;
  height: 0;
  margin-right: 6px;
  border-left: 4px solid currentColor;
  border-top: 3px solid transparent;
  border-bottom: 3px solid transparent;
  vertical-align: middle;
  opacity: 0.55;
  transition: transform 0.15s;
}

.nav-continent[open] > .nav-continent-summary::before {
  transform: rotate(90deg);
}

.nav-continent-summary:hover {
  background: var(--surface-hover);
  color: var(--text);
}

.nav-country-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 2px 0 6px 4px;
}

.nav-item--country {
  padding: 5px 8px 5px 10px;
  font-size: 11px;
  gap: 6px;
}

.nav-country-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: left;
}

.nav-continent-empty {
  margin: 0;
  padding: 2px 8px 8px 14px;
  font-size: 10px;
  color: var(--text-muted);
  opacity: 0.65;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 8px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-muted);
  font-size: 12px;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s, color 0.15s;
}

.nav-item:hover {
  background: var(--surface-hover);
  color: var(--text);
}

.nav-item.active {
  background: var(--accent-dim);
  color: var(--accent);
  font-weight: 600;
}
</style>
