/**
 * 黑胶盘外观与部分 UI 开关：底色、转速、示波器、唱臂；均持久化到 localStorage。
 */
import { ref, watch } from 'vue'

const STORAGE_COLOR = 'net-redio-vinyl-base-color'
const STORAGE_SPEED = 'net-redio-vinyl-spin-speed'
const STORAGE_SPECTRUM = 'net-redio-show-spectrum'
const STORAGE_TONEARM = 'net-redio-show-tonearm'

/** @typedef {'black' | 'white' | 'blue' | 'red' | 'yellow'} VinylBaseColorId */
/** @typedef {'default' | 'slow' | 'fast'} VinylSpinSpeedId */

export const VINYL_BASE_COLOR_OPTIONS = /** @type {const} */ ([
  { id: 'black', label: '黑' },
  { id: 'white', label: '白' },
  { id: 'blue', label: '蓝' },
  { id: 'red', label: '红' },
  { id: 'yellow', label: '黄' }
])

export const VINYL_SPIN_SPEED_OPTIONS = /** @type {const} */ ([
  { id: 'default', label: '默认', durationSec: 1.8 },
  { id: 'slow', label: '慢', durationSec: 4 },
  { id: 'fast', label: '快', durationSec: 0.92 }
])

/** @type {Record<VinylBaseColorId, string>} */
export const VINYL_DISC_BACKGROUNDS = {
  black:
    'radial-gradient(circle at 35% 30%, #2d3038 0%, #12141a 42%, #0a0b0f 100%)',
  white:
    'radial-gradient(circle at 35% 30%, #f4f5f8 0%, #d4d8e4 42%, #aeb4c4 100%)',
  blue:
    'radial-gradient(circle at 35% 30%, #3d5a8c 0%, #1a2d52 42%, #0d1528 100%)',
  red:
    'radial-gradient(circle at 35% 30%, #8c3d45 0%, #521a22 42%, #280d12 100%)',
  yellow:
    'radial-gradient(circle at 35% 30%, #c9a227 0%, #8a6a14 42%, #4a3a08 100%)'
}

const COLOR_IDS = new Set(VINYL_BASE_COLOR_OPTIONS.map((o) => o.id))
const SPEED_IDS = new Set(VINYL_SPIN_SPEED_OPTIONS.map((o) => o.id))

function readStoredColor () {
  try {
    const v = localStorage.getItem(STORAGE_COLOR)
    if (v && COLOR_IDS.has(v)) return /** @type {VinylBaseColorId} */ (v)
  } catch {
    /* ignore */
  }
  return /** @type {VinylBaseColorId} */ ('black')
}

function readStoredSpeed () {
  try {
    const v = localStorage.getItem(STORAGE_SPEED)
    if (v && SPEED_IDS.has(v)) return /** @type {VinylSpinSpeedId} */ (v)
  } catch {
    /* ignore */
  }
  return /** @type {VinylSpinSpeedId} */ ('default')
}

function readStoredShowSpectrum () {
  try {
    const v = localStorage.getItem(STORAGE_SPECTRUM)
    if (v === '0' || v === 'false' || v === 'no') return false
    if (v === '1' || v === 'true' || v === 'yes') return true
  } catch {
    /* ignore */
  }
  return true
}

function readStoredShowTonearm () {
  try {
    const v = localStorage.getItem(STORAGE_TONEARM)
    if (v === '0' || v === 'false' || v === 'no') return false
    if (v === '1' || v === 'true' || v === 'yes') return true
  } catch {
    /* ignore */
  }
  return true
}

/** 各选项变更时通过 watch 写入 localStorage */
export function useVinylAppearance () {
  const vinylBaseColor = ref(/** @type {VinylBaseColorId} */ (readStoredColor()))
  const vinylSpinSpeed = ref(/** @type {VinylSpinSpeedId} */ (readStoredSpeed()))
  const showSpectrum = ref(readStoredShowSpectrum())
  const showTonearm = ref(readStoredShowTonearm())

  watch(vinylBaseColor, (id) => {
    try {
      localStorage.setItem(STORAGE_COLOR, id)
    } catch {
      /* ignore */
    }
  })

  watch(vinylSpinSpeed, (id) => {
    try {
      localStorage.setItem(STORAGE_SPEED, id)
    } catch {
      /* ignore */
    }
  })

  watch(showSpectrum, (on) => {
    try {
      localStorage.setItem(STORAGE_SPECTRUM, on ? '1' : '0')
    } catch {
      /* ignore */
    }
  })

  watch(showTonearm, (on) => {
    try {
      localStorage.setItem(STORAGE_TONEARM, on ? '1' : '0')
    } catch {
      /* ignore */
    }
  })

  return { vinylBaseColor, vinylSpinSpeed, showSpectrum, showTonearm }
}

/** CSS 动画一圈时长（秒），供 NetRadioStage 注入 --vinyl-spin-duration */
export function vinylSpinDurationSec (speedId) {
  const row = VINYL_SPIN_SPEED_OPTIONS.find((o) => o.id === speedId)
  return row ? row.durationSec : 1.8
}
