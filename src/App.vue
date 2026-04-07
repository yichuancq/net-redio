<template>
  <!-- 根布局：侧栏 + 主区（首页 / 设置 / 收听记录）+ 底栏播放器 -->
  <div class="app-canvas">
    <div class="app" :class="{ 'sidebar-collapsed': !sidebarOpen }">
      <NetRadioSidebar
        v-model:open="sidebarOpen"
        :active-key="activeNavKey"
        :continent-nav="continentNav"
        @select-country="onSelectCountry"
        @select-all-stations="onSelectAllStations"
      />
      <main class="main">
        <audio
          ref="audioRef"
          class="sr-only-audio"
          preload="none"
          @play="onAudioPlay"
          @pause="playing = false"
        />
        <template v-if="mainView === 'home'">
          <NetRadioToolbar
            :query="query"
            :theme="theme"
            :favorites-active="activeNavKey === 'favorites'"
            :favorite-count="favoriteCount"
            @update:query="query = $event"
            @toggle-theme="toggleTheme"
            @open-favorites="activeNavKey = 'favorites'"
            @open-settings="mainView = 'settings'"
          />
          <section
            class="main-stage"
            aria-label="当前播放"
            :style="mainStageBackdropStyle"
          >
            <p v-if="playError" class="error-line">{{ playError }}</p>
            <NetRadioStage
              :current="current"
              :is-playing="playing"
              :subtitle="stageSubtitle"
              :vinyl-base-color="vinylBaseColor"
              :vinyl-spin-speed="vinylSpinSpeed"
              :show-tonearm="showTonearm"
            />
          </section>
          <section class="content">
            <NetRadioStationGrid
              :stations="gridStations"
              :current-id="current ? stationMergeKey(current) : null"
              :is-favorite="isFavorite"
              :empty-hint="emptyGridHint"
              @select="onSelectGrid"
              @toggle-favorite="toggleFavorite"
            />
          </section>
        </template>
        <NetRadioSettings
          v-else-if="mainView === 'settings'"
          v-model:vinyl-base-color="vinylBaseColor"
          v-model:vinyl-spin-speed="vinylSpinSpeed"
          v-model:show-tonearm="showTonearm"
          v-model:show-spectrum="showSpectrum"
          :effective-accent-hex="effectiveAccentHex"
          :recent-accent-hexes="recentAccentHexes"
          @update:theme-accent-hex="setThemeAccent"
          @back="mainView = 'home'"
        />
        <NetRadioHistory
          v-else-if="mainView === 'history'"
          :items="listenHistory"
          @back="mainView = 'home'"
          @play="onHistoryPlay"
          @clear-all="clearAll"
          @remove-item="removeItem"
        />
      </main>
      <NetRadioPlayerBar
        :current="current"
        :playing-subtitle="playerSubtitle"
        :is-playing="playing"
        :muted="muted"
        :volume-percent="volumePercent"
        :show-spectrum="showSpectrum"
        @toggle-play="togglePlay"
        @toggle-mute="muted = !muted"
        @update:volume-percent="volumePercent = $event"
        @open-history="mainView = 'history'"
      />
    </div>
  </div>
</template>

<script setup>
/**
 * 应用根组件：加载 stations.json、侧栏导航筛选、音频/HLS 播放、收藏与设置状态汇总。
 */
import { ref, watch, computed, onMounted, onUnmounted, nextTick } from 'vue'
import Hls from 'hls.js'
import { useNetRadioTheme } from './composables/useNetRadioTheme'
import { useThemeAccentColor } from './composables/useThemeAccentColor'
import { useRadioFavorites } from './composables/useRadioFavorites'
import { useListenHistory } from './composables/useListenHistory'
import { useVinylAppearance } from './composables/useVinylAppearance'
import {
  stationArtUrl,
  useStationArtAccent
} from './composables/useStationArtAccent'
import NetRadioSidebar from './views/net-radio/NetRadioSidebar.vue'
import NetRadioToolbar from './views/net-radio/NetRadioToolbar.vue'
import NetRadioStage from './views/net-radio/NetRadioStage.vue'
import NetRadioStationGrid from './views/net-radio/NetRadioStationGrid.vue'
import NetRadioPlayerBar from './views/net-radio/NetRadioPlayerBar.vue'
import NetRadioSettings from './views/net-radio/NetRadioSettings.vue'
import NetRadioHistory from './views/net-radio/NetRadioHistory.vue'
import { getRadioContinentNav } from './data/radioContinentNav'
import {
  parseStationsPayload,
  getPopularFromCatalog,
  getByCountryFromCatalog,
  searchCatalog,
  matchesStationQuery
} from './data/stationCatalog'

/** 按国家或热门拉取时，单列表最大条数，避免一次渲染过大 */
const STATIONS_LIMIT = 200
const continentNav = getRadioContinentNav()

const { theme, toggleTheme } = useNetRadioTheme()
const { recentAccentHexes, setThemeAccent, effectiveAccentHex } =
  useThemeAccentColor(theme)
const { favoriteCount, isFavorite, toggleFavorite } = useRadioFavorites()
const { listenHistory, recordListen, clearAll, removeItem } = useListenHistory()
const { vinylBaseColor, vinylSpinSpeed, showSpectrum, showTonearm } =
  useVinylAppearance()

const sidebarOpen = ref(true)
const mainView = ref('home')
const activeNavKey = ref('all')
const query = ref('')
const audioRef = ref(null)
const stations = ref([])
const current = ref(null)

const currentArtUrl = computed(() => stationArtUrl(current.value))
const { accentRgb } = useStationArtAccent(currentArtUrl)

/** 主舞台区背景：随当前台封面主色轻微染色 */
const mainStageBackdropStyle = computed(() => {
  const rgb = accentRgb.value
  if (!rgb) return {}
  const [r, g, b] = rgb
  return {
    background: `rgba(${r},${g},${b},0.2)`
  }
})
const playing = ref(false)
const volumePercent = ref(85)
const muted = ref(false)
const playError = ref('')
const stationsCatalog = ref([])
const catalogLoading = ref(true)
const catalogLoadError = ref('')

/** hls.js 实例；切台或销毁时必须先 destroy，避免泄漏与双源播放 */
let hlsInstance = null

/** 电台 API 返回的 UUID 字段（不同源字段名不一） */
function stationUuid (s) {
  if (!s) return ''
  return s.stationuuid || s.stationUuid || s.changeuuid || ''
}

/**
 * 收藏与「当前播放」共用的稳定 id：优先 stationuuid，否则用流地址前缀，避免同名不同源冲突。
 */
function stationMergeKey (s) {
  if (!s) return ''
  const u = stationUuid(s)
  if (u) return u
  const url = (s.url_resolved || s.url || '').trim()
  if (url) return `u:${url}`
  return ''
}

function navCountryCode (navKey) {
  if (!navKey || !String(navKey).startsWith('country:')) return ''
  return String(navKey).slice('country:'.length).trim().toLowerCase()
}

/**
 * 侧栏当前导航 + 搜索框共同决定下方网格数据源：
 * favorites / all / country:xx 分支逻辑不同，「全部」无搜索时按 popularity 排序整表。
 */
const filteredStations = computed(() => {
  if (activeNavKey.value === 'favorites') {
    let list = stationsCatalog.value.filter((s) =>
      isFavorite(stationMergeKey(s))
    )
    const q = query.value.trim()
    if (q) {
      list = list.filter((s) => matchesStationQuery(s, q))
    }
    return list
  }

  const q = query.value.trim()

  if (activeNavKey.value === 'all') {
    if (q) {
      return searchCatalog(stationsCatalog.value, q, STATIONS_LIMIT)
    }
    return [...stationsCatalog.value].sort(
      (a, b) => (b.popularity || 0) - (a.popularity || 0)
    )
  }

  let list = stations.value
  const ccSel = navCountryCode(activeNavKey.value)
  if (ccSel) {
    list = list.filter(
      (s) => String(s.countrycode || '').toLowerCase() === ccSel
    )
  }
  if (q) {
    list = list.filter((s) => matchesStationQuery(s, q))
  }
  return list
})

/** 将目录原始字段整理成 NetRadioStationGrid 所需的行结构（封面、副标题、raw 回传） */
const gridStations = computed(() =>
  filteredStations.value.map((s, idx) => {
    const coverUrl = String(s.largeimage || s.image || '').trim()
    const desc = String(s.description || '').trim()
    const genreLine = String(s.genre || '')
      .replace(/\|/g, ' · ')
      .trim()
    const subParts = [
      s.country,
      genreLine,
      s.listeners ? `${s.listeners} 收听` : ''
    ].filter(Boolean)
    return {
      id: stationMergeKey(s) || `row-${idx}`,
      name: s.name,
      provider: subParts.join(' · '),
      description: desc || metaLine(s),
      coverUrl,
      live: true,
      type: s.hls ? 'hls' : 'audio',
      raw: s
    }
  })
)

/** 加载中 / 错误 / 无收藏 / 搜索无结果等文案分支 */
const emptyGridHint = computed(() => {
  if (catalogLoading.value) {
    return '正在加载 public/stations.json…'
  }
  if (catalogLoadError.value) {
    return catalogLoadError.value
  }
  if (activeNavKey.value === 'favorites' && favoriteCount.value === 0) {
    return '还没有收藏，在列表卡片上点星标添加'
  }
  if (activeNavKey.value === 'favorites' && query.value.trim()) {
    return '没有匹配的收藏电台'
  }
  if (
    activeNavKey.value.startsWith('country:') &&
    query.value.trim() &&
    !filteredStations.value.length
  ) {
    return '当前国家列表中没有匹配的电台，请调整搜索词'
  }
  if (
    activeNavKey.value.startsWith('country:') &&
    !query.value.trim() &&
    !filteredStations.value.length
  ) {
    return '该国在 stations.json 中暂无条目，可换国家'
  }
  if (
    activeNavKey.value === 'all' &&
    query.value.trim() &&
    !filteredStations.value.length
  ) {
    return '站内 stations.json 中暂无匹配的电台，可换关键词'
  }
  if (activeNavKey.value === 'all' && !stationsCatalog.value.length) {
    return '暂无电台数据'
  }
  return '没有匹配的电台'
})

/** 唱片下方副标题：优先正在播放文案，否则简介或 metaLine */
const stageSubtitle = computed(() => {
  if (!current.value) return ''
  const s = current.value
  if (s.lastPlaying) return String(s.lastPlaying)
  if (s.description) return String(s.description)
  return metaLine(s)
})

/** 底栏第二行：错误态 / lastPlaying / 默认提示 */
const playerSubtitle = computed(() => {
  if (playError.value) return playError.value
  if (current.value) {
    const lp = String(current.value.lastPlaying || '').trim()
    if (lp) return lp
    return '在线直播'
  }
  return '请从下方免费流媒体列表中选择'
})

/** 释放 HLS，普通 MP3/AAC 直链仅清实例即可 */
function destroyHls () {
  if (hlsInstance) {
    hlsInstance.destroy()
    hlsInstance = null
  }
}

/** 卡片/舞台副标题：国家、流派、码率等拼一行 */
function metaLine (s) {
  const parts = []
  if (s.country) parts.push(s.country)
  const g = String(s.genre || '')
    .replace(/\|/g, ' · ')
    .trim()
  if (g) parts.push(g)
  if (s.bitrate) parts.push(`${s.bitrate} kbps`)
  if (s.codec) parts.push(s.codec)
  if (s.listeners && !s.lastPlaying) {
    parts.push(`${s.listeners} 收听`)
  }
  return parts.join(' · ') || '网络电台'
}

function loadStationsByCountry (iso2Lower) {
  playError.value = ''
  const cc = String(iso2Lower || '').trim().toLowerCase()
  if (!cc) return

  stations.value = getByCountryFromCatalog(
    stationsCatalog.value,
    cc,
    STATIONS_LIMIT
  )
}

function loadPopular () {
  playError.value = ''
  stations.value = getPopularFromCatalog(stationsCatalog.value, STATIONS_LIMIT)
}

/** 启动时拉取 public/stations.json；Electron 下必须用相对当前页的 URL，避免 file:///stations.json */
async function loadStationsJson () {
  catalogLoading.value = true
  catalogLoadError.value = ''
  playError.value = ''
  // 相对当前页面解析，避免 Electron file:// 下 BASE_URL 为 / 时变成 file:///stations.json 导致加载失败
  const catalogUrl = new URL('stations.json', window.location.href).href
  try {
    const res = await fetch(catalogUrl)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    const list = parseStationsPayload(json)
    stationsCatalog.value = list
    if (!list.length) {
      catalogLoadError.value = 'stations.json 中没有有效电台（需含 url_resolved 或 url）'
      playError.value = catalogLoadError.value
    }
  } catch {
    stationsCatalog.value = []
    catalogLoadError.value = '无法加载 stations.json，请确认 public/stations.json 存在且为合法 JSON'
    playError.value = catalogLoadError.value
  } finally {
    catalogLoading.value = false
    loadPopular()
  }
}

function streamUrl (station) {
  return (station.url_resolved || station.url || '').trim()
}

/** 清单里 hls 标记或 .m3u8 后缀均走 hls.js（或 Safari 原生 HLS） */
function isHls (station, url) {
  if (station && station.hls === 1) return true
  return /\.m3u8(\?|$)/i.test(url)
}

/**
 * 绑定 audio 元素：直链设 src；HLS 用 hls.js attachMedia，fatal 错误时提示并销毁实例。
 */
function attachStream (station) {
  destroyHls()
  playError.value = ''
  const audio = audioRef.value
  if (!audio) return

  const url = streamUrl(station)
  if (!url) {
    playError.value = '该电台没有有效播放地址'
    return
  }

  const vol = muted.value ? 0 : Math.min(1, volumePercent.value / 100)
  audio.volume = vol

  if (isHls(station, url)) {
    if (Hls.isSupported()) {
      hlsInstance = new Hls({
        enableWorker: true,
        lowLatencyMode: true
      })
      hlsInstance.loadSource(url)
      hlsInstance.attachMedia(audio)
      hlsInstance.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          playError.value = '无法播放此 HLS 流（可能地区或网络限制）'
          destroyHls()
        }
      })
    } else if (audio.canPlayType('application/vnd.apple.mpegurl')) {
      audio.src = url
    } else {
      playError.value = '当前浏览器不支持 HLS 播放'
    }
  } else {
    audio.src = url
  }

  audio.play().catch(() => {
    playError.value = '无法自动播放，请点击播放或检查网络'
  })
}

function selectStation (station) {
  if (station) {
    const id = stationMergeKey(station)
    if (id) recordListen(id, station)
  }
  current.value = station
  nextTick(() => attachStream(station))
}

/** 收听记录中点选：回首页并在目录中查找该 id 对应电台后播放（清单已删则仅返回） */
function onHistoryPlay (id) {
  mainView.value = 'home'
  const found = stationsCatalog.value.find((s) => stationMergeKey(s) === id)
  if (found) {
    nextTick(() => selectStation(found))
  }
}

function onSelectGrid (row) {
  if (!row?.raw) return
  selectStation(row.raw)
}

function onAudioPlay () {
  playing.value = true
}

function togglePlay () {
  const audio = audioRef.value
  if (!audio || !current.value) return
  if (playing.value) audio.pause()
  else {
    playError.value = ''
    audio.play().catch(() => {
      playError.value = '播放失败，请尝试其他电台'
    })
  }
}

/** 音量与静音与 audio 元素实时同步（不依赖切台） */
watch([volumePercent, muted], () => {
  const audio = audioRef.value
  if (!audio) return
  audio.volume = muted.value ? 0 : Math.min(1, volumePercent.value / 100)
})

function onSelectAllStations () {
  activeNavKey.value = 'all'
  query.value = ''
}

function onSelectCountry ({ code, navKey }) {
  activeNavKey.value = navKey
  query.value = ''
  loadStationsByCountry(code)
}

onMounted(() => {
  loadStationsJson()
})

onUnmounted(() => {
  destroyHls()
})
</script>

<style>
.app-canvas {
  width: var(--app-w);
  height: var(--app-h);
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 10px;
  box-shadow: var(--canvas-shadow);
  transition: box-shadow 0.25s ease;
}

.app {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, var(--sidebar-w)) 1fr;
  grid-template-rows: 1fr var(--player-h);
  font-family: var(--font);
  color: var(--text);
  transition: grid-template-columns 0.28s cubic-bezier(0.4, 0, 0.2, 1);
}

.app.sidebar-collapsed {
  grid-template-columns: minmax(0, 0px) 1fr;
}

.main {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: var(--bg-root);
}

.main .toolbar {
  flex-shrink: 0;
}

/* 工具栏下方固定板块：唱片与标题，不参与下方列表滚动 */
.main-stage {
  flex-shrink: 0;
  padding: 4px var(--main-pad-x) 10px;
  border-bottom: 1px solid var(--border);
  background: var(--bg-root);
  transition: background 0.55s ease;
}

.content {
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  padding: 8px var(--main-pad-x) 10px;
  scrollbar-gutter: stable;
}

.error-line {
  margin: 0 0 6px;
  font-size: 11px;
  color: var(--text-muted);
  line-height: 1.35;
}

.sr-only-audio {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
