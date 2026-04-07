/**
 * 从 SomaFM 官方 API 拉取频道列表，生成 public/stations.json。
 * 流地址规则与 api.somafm.com 提供的 MP3 播放列表文件名一致，对应 ice1.somafm.com。
 * @see https://somafm.com/
 * @see https://api.somafm.com/channels.json
 */

import fs from 'fs'
import https from 'https'
import path from 'path'
import { fileURLToPath } from 'url'
import { ISO2_ZH_COUNTRY_NAMES } from '../src/data/continentNavCountries.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(__dirname, '..')
const OUT = path.join(ROOT, 'public', 'stations.json')

const BITRATES = [320, 256, 130, 128, 80, 64, 32]

function fetchJson (url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': 'NetRadio/0.1 (station list sync)' } }, (res) => {
        let data = ''
        res.on('data', (c) => {
          data += c
        })
        res.on('end', () => {
          if (res.statusCode !== 200) {
            reject(new Error(`HTTP ${res.statusCode}`))
            return
          }
          try {
            resolve(JSON.parse(data))
          } catch (e) {
            reject(e)
          }
        })
      })
      .on('error', reject)
  })
}

/** 由最高音质 MP3 的 .pls 文件名推导 ice1 直连 MP3 URL */
function plsUrlToIceMp3 (plsUrl) {
  const base = plsUrl.split('/').pop().replace(/\.pls$/i, '')
  for (const b of BITRATES) {
    const s = String(b)
    if (base.endsWith(s) && base.length > s.length) {
      const ch = base.slice(0, -s.length)
      return { url: `https://ice1.somafm.com/${ch}-${b}-mp3`, bitrate: b }
    }
  }
  return { url: `https://ice1.somafm.com/${base}-128-mp3`, bitrate: 128 }
}

/** 与侧栏 ISO2 一致；country 使用与菜单相同的中文国名（continentNavCountries） */
function zhCountryName (iso2Lower) {
  const code = String(iso2Lower || '').toLowerCase()
  return ISO2_ZH_COUNTRY_NAMES[code] || code.toUpperCase()
}

/**
 * SomaFM 频道 id → 侧栏国家 ISO2（按音乐/文化关联归类，便于分国家浏览；未列出则 us）
 */
const SOMAFM_ISO2_BY_ID = {
  bossa: 'br',
  suburbsofgoa: 'in',
  thistle: 'gb',
  reggae: 'jm',
  u80s: 'gb',
  insound: 'gb',
  dubstep: 'gb',
  tikitime: 'fj',
  sonicuniverse: 'fr',
  digitalis: 'de',
  n5md: 'se',
  vaporwaves: 'jp',
  metal: 'no',
  folkfwd: 'ie',
  thetrip: 'nl'
}

/** 与 channels.json 单条字段对齐的本地扩展条目（无 Soma 官方 playlists 时用空数组） */
function channelShapedExtra ({
  stationuuid,
  title,
  description = '',
  dj = '',
  genre = '',
  countrycode,
  url_resolved,
  bitrate,
  codec,
  hls,
  popularity
}) {
  const id = stationuuid.replace(/^extra-/, '') || stationuuid
  return {
    id,
    title,
    description,
    dj,
    djmail: '',
    genre,
    image: '',
    largeimage: '',
    xlimage: '',
    listeners: String(popularity),
    lastPlaying: '',
    updated: '',
    twitter: '',
    playlists: [],
    stationuuid,
    name: title,
    country: zhCountryName(countrycode),
    countrycode,
    url_resolved,
    bitrate,
    codec,
    hls,
    popularity
  }
}

const EXTRA_STATIONS = [
  channelShapedExtra({
    stationuuid: 'extra-rp-main',
    title: 'Radio Paradise · Main Mix',
    genre: 'eclectic|rock',
    countrycode: 'us',
    url_resolved: 'https://stream.radioparadise.com/mp3-128',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 50
  }),
  channelShapedExtra({
    stationuuid: 'extra-meuh-fr',
    title: 'Radio Meuh',
    genre: 'eclectic|france',
    countrycode: 'fr',
    url_resolved: 'https://radiomeuh.ice.infomaniak.ch/radiomeuh-128.mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 40
  }),
  channelShapedExtra({
    stationuuid: 'extra-dlf-de',
    title: 'Deutschlandfunk',
    genre: 'news|culture',
    countrycode: 'de',
    url_resolved: 'https://st01.sslstream.dlf.de/dlf/01/128/mp3/stream.mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 45
  }),
  channelShapedExtra({
    stationuuid: 'extra-abc-jazz-au',
    title: 'ABC Jazz',
    genre: 'jazz|australia',
    countrycode: 'au',
    url_resolved: 'https://live-radio01.mediahubaustralia.com/JAZW/mp3/',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 38
  }),
  channelShapedExtra({
    stationuuid: 'extra-cbc-music-ca',
    title: 'CBC Music Eastern',
    genre: 'public|canada',
    countrycode: 'ca',
    url_resolved:
      'https://cbcliveradio-lh.akamaihd.net/i/CBCEAST_1@978917/master.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 42
  })
]

/** 香港、中国内地（HLS）；字段形状与 channels 条目一致 */
const CN_HK_STATIONS = [
  channelShapedExtra({
    stationuuid: 'extra-rthk-radio1',
    title: '香港电台 · 第一台',
    description: 'RTHK Radio 1',
    genre: 'news|hongkong',
    countrycode: 'hk',
    url_resolved:
      'https://rthkaudio1-lh.akamaihd.net/i/radio1_1@355864/master.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 64
  }),
  channelShapedExtra({
    stationuuid: 'extra-rthk-radio2',
    title: '香港电台 · 第二台',
    description: 'RTHK Radio 2',
    genre: 'info|hongkong',
    countrycode: 'hk',
    url_resolved:
      'https://rthkaudio2-lh.akamaihd.net/i/radio2_1@355865/master.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 63
  }),
  channelShapedExtra({
    stationuuid: 'extra-rthk-radio3',
    title: '香港电台 · 第三台（英语）',
    description: 'RTHK Radio 3',
    genre: 'english|hongkong',
    countrycode: 'hk',
    url_resolved:
      'https://rthkaudio3-lh.akamaihd.net/i/radio3_1@355866/master.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 62
  }),
  channelShapedExtra({
    stationuuid: 'extra-rthk-radio4',
    title: '香港电台 · 第四台（古典）',
    description: 'RTHK Radio 4',
    genre: 'classical|hongkong',
    countrycode: 'hk',
    url_resolved:
      'https://rthkaudio4-lh.akamaihd.net/i/radio4_1@355867/master.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 60
  }),
  channelShapedExtra({
    stationuuid: 'extra-rthk-putonghua',
    title: '香港电台 · 普通话频道',
    description: 'RTHK Putonghua',
    genre: 'mandarin|hongkong',
    countrycode: 'hk',
    url_resolved:
      'https://rthkaudio6-lh.akamaihd.net/i/radiopth_1@355869/master.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 61
  }),
  channelShapedExtra({
    stationuuid: 'extra-cnr-zgzs',
    title: '中央人民广播电台 · 中国之声',
    genre: 'news|china',
    countrycode: 'cn',
    url_resolved: 'https://ngcdn001.cnr.cn/live/zgzs/index.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 66
  }),
  channelShapedExtra({
    stationuuid: 'extra-cnr-jjzs',
    title: '中央人民广播电台 · 经济之声',
    genre: 'business|china',
    countrycode: 'cn',
    url_resolved: 'https://ngcdn002.cnr.cn/live/jjzs/index.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 62
  }),
  channelShapedExtra({
    stationuuid: 'extra-cnr-yyzs',
    title: '中央人民广播电台 · 音乐之声',
    genre: 'music|china',
    countrycode: 'cn',
    url_resolved: 'https://ngcdn003.cnr.cn/live/yyzs/index.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 61
  }),
  channelShapedExtra({
    stationuuid: 'extra-cnr-wyzs',
    title: '中央人民广播电台 · 文艺之声',
    genre: 'arts|china',
    countrycode: 'cn',
    url_resolved: 'https://ngcdn010.cnr.cn/live/wyzs/index.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 58
  })
]

async function main () {
  const { channels } = await fetchJson('https://api.somafm.com/channels.json')
  if (!Array.isArray(channels)) throw new Error('channels.json: missing channels array')

  const soma = []
  for (const ch of channels) {
    const mp3 = (ch.playlists || []).find(
      (p) => p.format === 'mp3' && p.quality === 'highest'
    )
    if (!mp3 || !mp3.url) continue
    const { url, bitrate } = plsUrlToIceMp3(mp3.url)
    const pop = parseInt(String(ch.listeners ?? '0'), 10)
    const countrycode = SOMAFM_ISO2_BY_ID[ch.id] || 'us'
    /** 与 https://api.somafm.com/channels.json 单条结构一致，并含本地播放/侧栏字段 */
    soma.push({
      id: ch.id,
      title: ch.title,
      description: String(ch.description || '').trim(),
      dj: String(ch.dj || ''),
      djmail: String(ch.djmail || ''),
      genre: String(ch.genre || ''),
      image: String(ch.image || ''),
      largeimage: String(ch.largeimage || ''),
      xlimage: String(ch.xlimage || ''),
      listeners: String(ch.listeners ?? '0'),
      lastPlaying: String(ch.lastPlaying || ''),
      updated: String(ch.updated || ''),
      twitter: String(ch.twitter || ''),
      playlists: Array.isArray(ch.playlists) ? ch.playlists : [],
      stationuuid: `somafm-${ch.id}`,
      name: `SomaFM · ${ch.title}`,
      country: zhCountryName(countrycode),
      countrycode,
      url_resolved: url,
      bitrate,
      codec: 'MP3',
      hls: 0,
      popularity: Number.isFinite(pop) ? pop : 0
    })
  }

  soma.sort((a, b) => b.popularity - a.popularity)
  const merged = [...soma, ...EXTRA_STATIONS, ...CN_HK_STATIONS]
  fs.mkdirSync(path.dirname(OUT), { recursive: true })
  fs.writeFileSync(
    OUT,
    JSON.stringify({ channels: merged }, null, 2),
    'utf8'
  )
  console.log(
    `Wrote ${soma.length} SomaFM + ${EXTRA_STATIONS.length} extra + ${CN_HK_STATIONS.length} 中港 → ${OUT}`
  )
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
