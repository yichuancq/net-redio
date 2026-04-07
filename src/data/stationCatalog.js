/**
 * stations.json 解析与查询：统一不同清单字段（SomaFM / Radio Browser 等），产出带 url 的标准对象。
 */
/** public/stations.json：顶层可为数组或 { stations | channels } */
/**
 * 单条原始记录 → 标准电台对象；无有效播放地址则返回 null。
 * @param {unknown} raw
 * @returns {Record<string, unknown> | null}
 */
export function normalizeStation (raw) {
  if (!raw || typeof raw !== 'object') return null
  const o = /** @type {Record<string, unknown>} */ (raw)
  const url = String(o.url_resolved || o.url || '').trim()
  if (!url) return null

  const pop =
    o.popularity != null && o.popularity !== ''
      ? Number(o.popularity)
      : parseInt(String(o.listeners ?? '0'), 10)

  const cc = String(
    o.countrycode ?? o.country_code ?? o.iso_3166_1_alpha_2 ?? ''
  )
    .trim()
    .toLowerCase()

  const apiId = String(o.id || '').trim()
  const stationuuid = String(
    o.stationuuid || o.stationUuid || (apiId ? `somafm-${apiId}` : '')
  ).trim()

  const title = String(o.title || '').trim()
  const legacyName = String(o.name || '').trim()
  const name =
    legacyName ||
    (title ? (apiId ? `SomaFM · ${title}` : title) : '未命名电台')

  const genre = String(o.genre || '').trim()
  const tags =
    o.tags != null && String(o.tags).trim()
      ? String(o.tags).trim()
      : genre.replace(/\|/g, ' ').trim()

  const hlsFlag =
    o.hls === 1 || o.hls === true || /\.m3u8(\?|$)/i.test(url) ? 1 : 0

  const description = String(o.description || '').trim()

  const out = {
    stationuuid: stationuuid || `u:${url.slice(0, 120)}`,
    name,
    country: String(o.country || '').trim(),
    countrycode: cc,
    url_resolved: url,
    bitrate: Number(o.bitrate) || 0,
    codec: String(o.codec || '').trim(),
    hls: hlsFlag,
    tags,
    popularity: Number.isFinite(pop) ? pop : 0
  }

  if (apiId) out.id = apiId
  if (title) out.title = title
  if (description) out.description = description
  if (genre) out.genre = genre
  const dj = String(o.dj || '').trim()
  if (dj) out.dj = dj
  const djmail = String(o.djmail || '').trim()
  if (djmail) out.djmail = djmail
  const image = String(o.image || '').trim()
  if (image) out.image = image
  const largeimage = String(o.largeimage || '').trim()
  if (largeimage) out.largeimage = largeimage
  const xlimage = String(o.xlimage || '').trim()
  if (xlimage) out.xlimage = xlimage
  const listeners = o.listeners != null ? String(o.listeners) : ''
  if (listeners) out.listeners = listeners
  const lastPlaying = String(o.lastPlaying || '').trim()
  if (lastPlaying) out.lastPlaying = lastPlaying
  const updated = String(o.updated || '').trim()
  if (updated) out.updated = updated
  const twitter = String(o.twitter || '').trim()
  if (twitter) out.twitter = twitter
  if (Array.isArray(o.playlists) && o.playlists.length) {
    out.playlists = o.playlists
  }

  return out
}

/**
 * @param {unknown} json
 * @returns {Record<string, unknown>[]}
 */
export function parseStationsPayload (json) {
  const raw = Array.isArray(json)
    ? json
    : json?.stations ?? json?.channels
  if (!Array.isArray(raw)) return []
  const out = []
  for (const item of raw) {
    const n = normalizeStation(item)
    if (n) out.push(n)
  }
  return out
}

/**
 * @param {Record<string, unknown>[]} list
 * @param {number} limit
 */
export function getPopularFromCatalog (list, limit) {
  return [...list]
    .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
    .slice(0, limit)
}

/**
 * @param {Record<string, unknown>[]} list
 * @param {string} iso2Lower
 * @param {number} limit
 */
export function getByCountryFromCatalog (list, iso2Lower, limit) {
  const cc = String(iso2Lower || '').trim().toLowerCase()
  if (!cc) return []
  return list
    .filter((s) => String(s.countrycode || '').toLowerCase() === cc)
    .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
    .slice(0, limit)
}

/** 搜索时拼成一大段小写字符串，用 includes 做子串匹配 */
function stationSearchHaystack (s) {
  return [
    s.name,
    s.title,
    s.country,
    s.tags,
    s.genre,
    s.description,
    s.dj,
    s.lastPlaying
  ]
    .filter(Boolean)
    .map((x) => String(x).toLowerCase())
    .join(' ')
}

export function matchesStationQuery (s, qRaw) {
  const ql = String(qRaw || '').trim().toLowerCase()
  if (!ql) return true
  return stationSearchHaystack(s).includes(ql)
}

/**
 * @param {Record<string, unknown>[]} list
 * @param {string} q
 * @param {number} limit
 */
export function searchCatalog (list, q, limit) {
  const ql = String(q || '').trim().toLowerCase()
  if (!ql) return getPopularFromCatalog(list, limit)
  return list.filter((s) => matchesStationQuery(s, ql))
    .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
    .slice(0, limit)
}
