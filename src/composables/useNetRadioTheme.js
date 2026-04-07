/**
 * 明暗主题：在 html 根上切换 theme-light class，与 net-tv-tokens.css 变量联动。
 */
import { ref, watch } from 'vue'

const THEME_STORAGE_KEY = 'net-redio-theme'

function readStoredTheme () {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY)
    if (v === 'light' || v === 'dark') return v
  } catch {
    /* ignore */
  }
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: light)').matches) {
    return 'light'
  }
  return 'dark'
}

function applyThemeClass (mode) {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('theme-light', mode === 'light')
}

export function useNetRadioTheme () {
  const theme = ref(readStoredTheme())

  function toggleTheme () {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }

  watch(
    theme,
    (mode) => {
      applyThemeClass(mode)
      try {
        localStorage.setItem(THEME_STORAGE_KEY, mode)
      } catch {
        /* ignore */
      }
    },
    { immediate: true }
  )

  return { theme, toggleTheme }
}
