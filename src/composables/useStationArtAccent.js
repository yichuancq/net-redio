import { ref, watch } from 'vue'

/**
 * @param {Record<string, unknown> | null} c
 * @returns {string}
 */
export function stationArtUrl (c) {
  if (!c) return ''
  for (const k of ['largeimage', 'image', 'favicon']) {
    const u = String(c[k] || '').trim()
    if (u) return u
  }
  return ''
}

const SAMPLE = 56

/**
 * 从图片 URL 提取偏主色 RGB（canvas 采样；跨域无 CORS 时失败并返回 null）
 * @param {string} url
 * @returns {Promise<[number, number, number] | null>}
 */
function extractRgbFromUrl (url) {
  return new Promise((resolve) => {
    if (!url || typeof url !== 'string') {
      resolve(null)
      return
    }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.decoding = 'async'
    const done = (/** @type {[number, number, number] | null} */ v) => resolve(v)
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = SAMPLE
        canvas.height = SAMPLE
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          done(null)
          return
        }
        ctx.drawImage(img, 0, 0, SAMPLE, SAMPLE)
        let data
        try {
          data = ctx.getImageData(0, 0, SAMPLE, SAMPLE).data
        } catch {
          done(null)
          return
        }
        let r = 0
        let g = 0
        let b = 0
        let n = 0
        // 先忽略过暗/过亮像素，避免封面黑边或留白拉低主色
        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3]
          if (a < 20) continue
          const rr = data[i]
          const gg = data[i + 1]
          const bb = data[i + 2]
          const lum = (0.299 * rr + 0.587 * gg + 0.114 * bb) / 255
          if (lum < 0.1 || lum > 0.96) continue
          r += rr
          g += gg
          b += bb
          n++
        }
        // 有效采样过少则退化为全图平均（仍跳过近透明像素）
        if (n < 8) {
          r = 0
          g = 0
          b = 0
          n = 0
          for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] < 20) continue
            r += data[i]
            g += data[i + 1]
            b += data[i + 2]
            n++
          }
        }
        if (n === 0) {
          done(null)
          return
        }
        done([
          Math.round(r / n),
          Math.round(g / n),
          Math.round(b / n)
        ])
      } catch {
        done(null)
      }
    }
    img.onerror = () => done(null)
    img.src = url
  })
}

/**
 * 随电台封面 URL 更新主色 [r,g,b] | null
 * @param {import('vue').Ref<string>} artUrlRef
 */
export function useStationArtAccent (artUrlRef) {
  const accentRgb = ref(/** @type {[number, number, number] | null} */ (null))
  /** 异步取色完成时若 URL 已切换，丢弃过期结果 */
  let seq = 0

  watch(
    artUrlRef,
    (url) => {
      const id = ++seq
      if (!url) {
        accentRgb.value = null
        return
      }
      extractRgbFromUrl(url).then((rgb) => {
        if (id !== seq) return
        accentRgb.value = rgb
      })
    },
    { immediate: true }
  )

  return { accentRgb }
}
