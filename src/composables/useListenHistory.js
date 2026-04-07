import { ref } from 'vue'

const STORAGE_KEY = 'net-redio-listen-history-v1'
const MAX_ITEMS = 80

/**
 * @typedef {{ id: string, name: string, country: string, at: number }} ListenHistoryEntry
 */

function loadFromStorage () {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const arr = JSON.parse(raw)
    if (!Array.isArray(arr)) return []
    return arr
      .filter(
        (x) =>
          x &&
          typeof x === 'object' &&
          typeof x.id === 'string' &&
          x.id &&
          typeof x.name === 'string' &&
          typeof x.at === 'number'
      )
      .map((x) => ({
        id: x.id,
        name: x.name,
        country: typeof x.country === 'string' ? x.country : '',
        at: x.at
      }))
      .slice(0, MAX_ITEMS)
  } catch {
    return []
  }
}

function saveToStorage (list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {
    /* ignore */
  }
}

/**
 * 最近收听：按 stationMergeKey 去重，新收听置顶，持久化 localStorage。
 */
export function useListenHistory () {
  const listenHistory = ref(/** @type {ListenHistoryEntry[]} */ (loadFromStorage()))

  /**
   * @param {string} mergeKey App.stationMergeKey(station)
   * @param {Record<string, unknown>} station 当前目录中的原始电台对象
   */
  function recordListen (mergeKey, station) {
    if (!mergeKey || !station) return
    const name = String(station.name || '').trim() || '未命名电台'
    const country = String(station.country || '').trim()
    const entry = /** @type {ListenHistoryEntry} */ ({
      id: mergeKey,
      name,
      country,
      at: Date.now()
    })
    const rest = listenHistory.value.filter((x) => x.id !== mergeKey)
    listenHistory.value = [entry, ...rest].slice(0, MAX_ITEMS)
    saveToStorage(listenHistory.value)
  }

  function clearAll () {
    listenHistory.value = []
    saveToStorage([])
  }

  function removeItem (id) {
    if (!id) return
    listenHistory.value = listenHistory.value.filter((x) => x.id !== id)
    saveToStorage(listenHistory.value)
  }

  return { listenHistory, recordListen, clearAll, removeItem }
}
