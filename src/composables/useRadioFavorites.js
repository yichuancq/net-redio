/**
 * 收藏电台 id 列表（字符串），与 App.stationMergeKey 返回值对应；持久化 localStorage。
 */
import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'net-redio-favorite-station-ids-v1'

function loadIds () {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? arr.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function useRadioFavorites () {
  const favoriteIds = ref(loadIds())

  function persist () {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteIds.value))
    } catch {
      /* ignore */
    }
  }

  watch(favoriteIds, persist, { deep: true })

  const favoriteCount = computed(() => favoriteIds.value.length)

  const favoriteSet = computed(() => new Set(favoriteIds.value))

  function isFavorite (id) {
    return favoriteSet.value.has(id)
  }

  function toggleFavorite (id) {
    if (!id) return
    const cur = [...favoriteIds.value]
    const i = cur.indexOf(id)
    if (i >= 0) cur.splice(i, 1)
    else cur.push(id)
    favoriteIds.value = cur
  }

  return {
    favoriteCount,
    isFavorite,
    toggleFavorite
  }
}
