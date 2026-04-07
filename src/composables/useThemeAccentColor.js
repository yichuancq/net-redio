/**
 * 用户自定义界面强调色：写入 document 的 --accent / --accent-dim / --brand-end 等。
 * 未选过主题色时 themeAccentHex 为空，回落到 net-tv-tokens.css 的明暗默认色。
 */
import { ref, watch, computed } from 'vue'

const STORAGE_ACCENT = 'net-redio-theme-accent'
const STORAGE_RECENT = 'net-redio-theme-accent-recent'

/** 最近使用的主题色最多保留条数 */
export const THEME_ACCENT_RECENT_MAX = 5

export const BUILTIN_ACCENT_DARK = '#3d8bfd'
export const BUILTIN_ACCENT_LIGHT = '#2563eb'

function readStoredAccent () {
  try {
    const v = localStorage.getItem(STORAGE_ACCENT)
    if (v && /^#[0-9A-Fa-f]{6}$/.test(v.trim())) {
      return v.trim().toLowerCase()
    }
  } catch {
    /* ignore */
  }
  return ''
}

/** 去重并保持顺序，最多 THEME_ACCENT_RECENT_MAX 条（与存储顺序一致，新选用的在前） */
function normalizeRecentList (arr) {
  if (!Array.isArray(arr)) return []
  const seen = new Set()
  const out = []
  for (const item of arr) {
    if (typeof item !== 'string' || !/^#[0-9A-Fa-f]{6}$/i.test(item)) continue
    const h = item.toLowerCase()
    if (seen.has(h)) continue
    seen.add(h)
    out.push(h)
    if (out.length >= THEME_ACCENT_RECENT_MAX) break
  }
  return out
}

function readStoredRecent () {
  try {
    const raw = localStorage.getItem(STORAGE_RECENT)
    const v = raw ? JSON.parse(raw) : []
    return normalizeRecentList(v)
  } catch {
    /* ignore */
  }
  return []
}

/** 仅有当前色、尚无「最近」列表时，用当前色初始化一条，避免设置页空白 */
function seedRecentIfNeeded (accent, recent) {
  if (!accent || recent.length > 0) return recent
  try {
    localStorage.setItem(STORAGE_RECENT, JSON.stringify([accent]))
  } catch {
    /* ignore */
  }
  return [accent]
}

function hexToRgb (hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return m
    ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)]
    : null
}

function toHex (r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((x) =>
        Math.max(0, Math.min(255, x))
          .toString(16)
          .padStart(2, '0')
      )
      .join('')
  )
}

/** 播放条渐变终点色：在 accent 与紫色之间插值，避免渐变两端完全相同 */
function brandEndFromAccent (rgb) {
  const end = [124, 92, 255]
  const t = 0.38
  return toHex(
    Math.round(rgb[0] + (end[0] - rgb[0]) * t),
    Math.round(rgb[1] + (end[1] - rgb[1]) * t),
    Math.round(rgb[2] + (end[2] - rgb[2]) * t)
  )
}

/** 明暗主题下 dim / 卡片描边透明度略有不同 */
function applyDomAccent (hex, isLight) {
  const rgb = hexToRgb(hex)
  if (!rgb) return
  const dimA = isLight ? 0.14 : 0.15
  const borderA = isLight ? 0.45 : 0.35
  const el = document.documentElement
  el.style.setProperty('--accent', hex)
  el.style.setProperty(
    '--accent-dim',
    `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${dimA})`
  )
  el.style.setProperty('--brand-end', brandEndFromAccent(rgb))
  el.style.setProperty(
    '--card-active-border',
    `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${borderA})`
  )
}

function clearDomAccent () {
  const el = document.documentElement
  for (const p of [
    '--accent',
    '--accent-dim',
    '--brand-end',
    '--card-active-border'
  ]) {
    el.style.removeProperty(p)
  }
}

/**
 * @param {import('vue').Ref<string>} themeRef 'light' | 'dark'
 */
export function useThemeAccentColor (themeRef) {
  const accent0 = readStoredAccent()
  let recent0 = readStoredRecent()
  recent0 = seedRecentIfNeeded(accent0, recent0)
  recent0 = normalizeRecentList(recent0).slice(0, THEME_ACCENT_RECENT_MAX)
  try {
    const hadRecentKey = localStorage.getItem(STORAGE_RECENT) !== null
    if (hadRecentKey || recent0.length) {
      localStorage.setItem(STORAGE_RECENT, JSON.stringify(recent0))
    }
  } catch {
    /* ignore */
  }

  const themeAccentHex = ref(accent0)
  const recentAccentHexes = ref(recent0)

  function persistRecent () {
    const trimmed = normalizeRecentList(recentAccentHexes.value).slice(
      0,
      THEME_ACCENT_RECENT_MAX
    )
    recentAccentHexes.value = trimmed
    try {
      localStorage.setItem(STORAGE_RECENT, JSON.stringify(trimmed))
    } catch {
      /* ignore */
    }
  }

  function touchRecent (hex) {
    const h = hex.toLowerCase()
    recentAccentHexes.value = [
      h,
      ...recentAccentHexes.value.filter((x) => x !== h)
    ].slice(0, THEME_ACCENT_RECENT_MAX)
    persistRecent()
  }

  function setThemeAccent (hex) {
    const h = String(hex).trim().toLowerCase()
    if (!/^#[0-9a-f]{6}$/.test(h)) return
    themeAccentHex.value = h
    try {
      localStorage.setItem(STORAGE_ACCENT, h)
    } catch {
      /* ignore */
    }
    touchRecent(h)
  }

  function syncDom () {
    if (themeAccentHex.value) {
      applyDomAccent(themeAccentHex.value, themeRef.value === 'light')
    } else {
      clearDomAccent()
    }
  }

  watch([themeAccentHex, themeRef], syncDom, { immediate: true })

  /** 设置页高亮用：无自定义存储时与 CSS 默认强调色一致 */
  const effectiveAccentHex = computed(() =>
    themeAccentHex.value ||
    (themeRef.value === 'light' ? BUILTIN_ACCENT_LIGHT : BUILTIN_ACCENT_DARK)
  )

  return {
    themeAccentHex,
    recentAccentHexes,
    setThemeAccent,
    effectiveAccentHex
  }
}

export function accentHexEqual (a, b) {
  const na = String(a).trim().toLowerCase()
  const nb = String(b).trim().toLowerCase()
  return na === nb
}
