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
  }),
  channelShapedExtra({
    stationuuid: 'extra-torontocast-example',
    title: 'TorontoCast Example',
    description: 'Icecast/Shoutcast 流示例',
    genre: 'example|test',
    countrycode: 'ca',
    url_resolved: 'https://cast1.torontocast.com:4610/stream',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 50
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
  }),
  channelShapedExtra({
    stationuuid: 'extra-cnr-dszs',
    title: '中央人民广播电台 · 经典音乐广播',
    description: 'CNR Classic Music Radio 101.8',
    genre: 'classical|china',
    countrycode: 'cn',
    url_resolved: 'https://ngcdn004.cnr.cn/live/dszs/index.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 55
  }),
  channelShapedExtra({
    stationuuid: 'extra-cnr-zhzs',
    title: '中央人民广播电台 · 中华之声',
    genre: 'news|china',
    countrycode: 'cn',
    url_resolved: 'https://ngcdn005.cnr.cn/live/zhzs/index.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 52
  }),
  channelShapedExtra({
    stationuuid: 'extra-cnr-szzs',
    title: '中央人民广播电台 · 神州之声',
    genre: 'news|china',
    countrycode: 'cn',
    url_resolved: 'https://ngcdn006.cnr.cn/live/szzs/index.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 50
  }),
  channelShapedExtra({
    stationuuid: 'extra-cnr-hxzs',
    title: '中央人民广播电台 · 华夏之声',
    genre: 'news|china',
    countrycode: 'cn',
    url_resolved: 'https://ngcdn007.cnr.cn/live/hxzs/index.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 48
  }),
  channelShapedExtra({
    stationuuid: 'extra-cnr-lnzs',
    title: '中央人民广播电台 · 老年之声',
    genre: 'talk|china',
    countrycode: 'cn',
    url_resolved: 'https://ngcdn011.cnr.cn/live/lnzs/index.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 45
  }),
  channelShapedExtra({
    stationuuid: 'extra-cnr-xczs',
    title: '中央人民广播电台 · 中国乡村之声',
    genre: 'rural|china',
    countrycode: 'cn',
    url_resolved: 'https://ngcdn017.cnr.cn/live/xczs/index.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 42
  }),
  channelShapedExtra({
    stationuuid: 'extra-cri-hyhq',
    title: '中国国际广播电台 · 环球资讯广播',
    description: 'CRI Global News Radio FM90.5',
    genre: 'news|china',
    countrycode: 'cn',
    url_resolved: 'https://sk.cri.cn/hyhq.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 60
  }),
  channelShapedExtra({
    stationuuid: 'extra-cri-hitfm',
    title: '中国国际广播电台 · Hit FM',
    description: 'CRI Hit FM 88.7',
    genre: 'pop|china',
    countrycode: 'cn',
    url_resolved: 'https://sk.cri.cn/887.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 58
  }),
  channelShapedExtra({
    stationuuid: 'extra-cri-easyfm',
    title: '中国国际广播电台 · 轻松调频',
    description: 'CRI Easy FM 91.5',
    genre: 'easylistening|china',
    countrycode: 'cn',
    url_resolved: 'https://sk.cri.cn/915.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 56
  }),
  channelShapedExtra({
    stationuuid: 'extra-cri-nhzs',
    title: '中国国际广播电台 · 南海之声',
    description: 'CRI Nanhai Voice',
    genre: 'news|china',
    countrycode: 'cn',
    url_resolved: 'https://sk.cri.cn/nhzs.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 45
  }),
  channelShapedExtra({
    stationuuid: 'extra-cri-hxfh',
    title: '中国国际广播电台 · 海峡飞虹',
    description: 'CRI Strait Flying Rainbow',
    genre: 'news|china',
    countrycode: 'cn',
    url_resolved: 'https://sk.cri.cn/hxfh.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 44
  }),
  channelShapedExtra({
    stationuuid: 'extra-bj-news',
    title: '北京新闻广播',
    description: 'Beijing News Radio FM100.6',
    genre: 'news|china',
    countrycode: 'cn',
    url_resolved: 'https://audio0.bjradio.com.cn/bjxwgb/m3u8/playlist.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 55
  }),
  channelShapedExtra({
    stationuuid: 'extra-bj-music',
    title: '北京音乐广播',
    description: 'Beijing Music Radio FM97.4',
    genre: 'music|china',
    countrycode: 'cn',
    url_resolved: 'https://audio0.bjradio.com.cn/bjyygb/m3u8/playlist.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 54
  }),
  channelShapedExtra({
    stationuuid: 'extra-bj-traffic',
    title: '北京交通广播',
    description: 'Beijing Traffic Radio FM103.9',
    genre: 'traffic|china',
    countrycode: 'cn',
    url_resolved: 'https://audio0.bjradio.com.cn/bjjtgb/m3u8/playlist.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 53
  }),
  channelShapedExtra({
    stationuuid: 'extra-bj-arts',
    title: '北京文艺广播',
    description: 'Beijing Arts Radio FM87.6',
    genre: 'arts|china',
    countrycode: 'cn',
    url_resolved: 'https://audio0.bjradio.com.cn/bjwygb/m3u8/playlist.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 50
  }),
  channelShapedExtra({
    stationuuid: 'extra-sh-news',
    title: '上海人民广播电台',
    description: 'Shanghai People\'s Radio FM93.4',
    genre: 'news|china',
    countrycode: 'cn',
    url_resolved: 'https://lhttp.qingting.fm/live/275/64k.mp3',
    bitrate: 64,
    codec: 'MP3',
    hls: 0,
    popularity: 52
  }),
  channelShapedExtra({
    stationuuid: 'extra-sh-pop',
    title: '上海流行音乐频率 · 动感101',
    description: 'Shanghai Pop Music Radio FM101.7',
    genre: 'pop|china',
    countrycode: 'cn',
    url_resolved: 'https://lhttp.qingting.fm/live/273/64k.mp3',
    bitrate: 64,
    codec: 'MP3',
    hls: 0,
    popularity: 55
  }),
  channelShapedExtra({
    stationuuid: 'extra-sh-classic',
    title: '上海经典音乐频率 · 经典947',
    description: 'Shanghai Classic Music Radio FM94.7',
    genre: 'classical|china',
    countrycode: 'cn',
    url_resolved: 'https://lhttp.qingting.fm/live/277/64k.mp3',
    bitrate: 64,
    codec: 'MP3',
    hls: 0,
    popularity: 48
  }),
  channelShapedExtra({
    stationuuid: 'extra-sh-traffic',
    title: '上海交通广播',
    description: 'Shanghai Traffic Radio FM105.7',
    genre: 'traffic|china',
    countrycode: 'cn',
    url_resolved: 'https://lhttp.qingting.fm/live/279/64k.mp3',
    bitrate: 64,
    codec: 'MP3',
    hls: 0,
    popularity: 50
  }),
  channelShapedExtra({
    stationuuid: 'extra-gd-music',
    title: '广东电台音乐之声',
    description: 'Guangdong Music Radio FM99.3',
    genre: 'music|china',
    countrycode: 'cn',
    url_resolved: 'https://lhttp.qingting.fm/live/244/64k.mp3',
    bitrate: 64,
    codec: 'MP3',
    hls: 0,
    popularity: 48
  }),
  channelShapedExtra({
    stationuuid: 'extra-gd-traffic',
    title: '广东羊城交通广播',
    description: 'Guangdong Traffic Radio FM105.2',
    genre: 'traffic|china',
    countrycode: 'cn',
    url_resolved: 'https://lhttp.qingting.fm/live/250/64k.mp3',
    bitrate: 64,
    codec: 'MP3',
    hls: 0,
    popularity: 46
  }),
  channelShapedExtra({
    stationuuid: 'extra-gz-news',
    title: '广州新闻资讯广播',
    description: 'Guangzhou News Radio FM96.2',
    genre: 'news|china',
    countrycode: 'cn',
    url_resolved: 'https://lhttp.qingting.fm/live/252/64k.mp3',
    bitrate: 64,
    codec: 'MP3',
    hls: 0,
    popularity: 45
  }),
  channelShapedExtra({
    stationuuid: 'extra-sz-news',
    title: '深圳新闻广播',
    description: 'Shenzhen News Radio FM89.8',
    genre: 'news|china',
    countrycode: 'cn',
    url_resolved: 'https://lhttp.qingting.fm/live/1266/64k.mp3',
    bitrate: 64,
    codec: 'MP3',
    hls: 0,
    popularity: 47
  }),
  channelShapedExtra({
    stationuuid: 'extra-sz-music',
    title: '深圳音乐广播',
    description: 'Shenzhen Music Radio FM97.1',
    genre: 'music|china',
    countrycode: 'cn',
    url_resolved: 'https://lhttp.qingting.fm/live/1267/64k.mp3',
    bitrate: 64,
    codec: 'MP3',
    hls: 0,
    popularity: 46
  }),
  channelShapedExtra({
    stationuuid: 'extra-sz-traffic',
    title: '深圳交通广播',
    description: 'Shenzhen Traffic Radio FM106.2',
    genre: 'traffic|china',
    countrycode: 'cn',
    url_resolved: 'https://lhttp.qingting.fm/live/1268/64k.mp3',
    bitrate: 64,
    codec: 'MP3',
    hls: 0,
    popularity: 45
  })
]

const EN_STATIONS = [
  channelShapedExtra({
    stationuuid: 'extra-bbc-radio1',
    title: 'BBC Radio 1',
    description: 'Contemporary hits and pop music',
    genre: 'pop|uk',
    countrycode: 'gb',
    url_resolved: 'https://as-hls-ww-live.akamaized.net/pool_904/live/ww/bbc_radio_one/bbc_radio_one.isml/bbc_radio_one-audio%3d96000.norewind.m3u8',
    bitrate: 96,
    codec: 'AAC',
    hls: 1,
    popularity: 80
  }),
  channelShapedExtra({
    stationuuid: 'extra-bbc-radio2',
    title: 'BBC Radio 2',
    description: 'Adult contemporary music',
    genre: 'adult|uk',
    countrycode: 'gb',
    url_resolved: 'https://as-hls-ww-live.akamaized.net/pool_904/live/ww/bbc_radio_two/bbc_radio_two.isml/bbc_radio_two-audio%3d96000.norewind.m3u8',
    bitrate: 96,
    codec: 'AAC',
    hls: 1,
    popularity: 78
  }),
  channelShapedExtra({
    stationuuid: 'extra-bbc-radio3',
    title: 'BBC Radio 3',
    description: 'Classical music and arts',
    genre: 'classical|uk',
    countrycode: 'gb',
    url_resolved: 'https://as-hls-ww-live.akamaized.net/pool_904/live/ww/bbc_radio_three/bbc_radio_three.isml/bbc_radio_three-audio%3d96000.norewind.m3u8',
    bitrate: 96,
    codec: 'AAC',
    hls: 1,
    popularity: 65
  }),
  channelShapedExtra({
    stationuuid: 'extra-bbc-radio4',
    title: 'BBC Radio 4',
    description: 'News, current affairs and drama',
    genre: 'news|uk',
    countrycode: 'gb',
    url_resolved: 'https://as-hls-ww-live.akamaized.net/pool_904/live/ww/bbc_radio_fourfm/bbc_radio_fourfm.isml/bbc_radio_fourfm-audio%3d96000.norewind.m3u8',
    bitrate: 96,
    codec: 'AAC',
    hls: 1,
    popularity: 75
  }),
  channelShapedExtra({
    stationuuid: 'extra-bbc-radio4extra',
    title: 'BBC Radio 4 Extra',
    description: 'Comedy, drama and books',
    genre: 'drama|uk',
    countrycode: 'gb',
    url_resolved: 'https://as-hls-ww-live.akamaized.net/pool_904/live/ww/bbc_radio_four_extra/bbc_radio_four_extra.isml/bbc_radio_four_extra-audio%3d96000.norewind.m3u8',
    bitrate: 96,
    codec: 'AAC',
    hls: 1,
    popularity: 55
  }),
  channelShapedExtra({
    stationuuid: 'extra-bbc-radio5live',
    title: 'BBC Radio 5 Live',
    description: 'News and sport',
    genre: 'news|sport|uk',
    countrycode: 'gb',
    url_resolved: 'https://as-hls-ww-live.akamaized.net/pool_904/live/ww/bbc_radio_five_live/bbc_radio_five_live.isml/bbc_radio_five_live-audio%3d96000.norewind.m3u8',
    bitrate: 96,
    codec: 'AAC',
    hls: 1,
    popularity: 70
  }),
  channelShapedExtra({
    stationuuid: 'extra-bbc-6music',
    title: 'BBC Radio 6 Music',
    description: 'Alternative music',
    genre: 'alternative|uk',
    countrycode: 'gb',
    url_resolved: 'https://as-hls-ww-live.akamaized.net/pool_904/live/ww/bbc_6music/bbc_6music.isml/bbc_6music-audio%3d96000.norewind.m3u8',
    bitrate: 96,
    codec: 'AAC',
    hls: 1,
    popularity: 60
  }),
  channelShapedExtra({
    stationuuid: 'extra-bbc-worldservice',
    title: 'BBC World Service',
    description: 'International news and analysis',
    genre: 'news|world',
    countrycode: 'gb',
    url_resolved: 'https://as-hls-ww-live.akamaized.net/pool_904/live/ww/bbc_world_service/bbc_world_service.isml/bbc_world_service-audio%3d96000.norewind.m3u8',
    bitrate: 96,
    codec: 'AAC',
    hls: 1,
    popularity: 72
  }),
  channelShapedExtra({
    stationuuid: 'extra-npr-news',
    title: 'NPR News',
    description: 'National Public Radio News',
    genre: 'news|us',
    countrycode: 'us',
    url_resolved: 'https://npr-ice.streamguys1.com/live.mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 68
  }),
  channelShapedExtra({
    stationuuid: 'extra-jazz24',
    title: 'Jazz24',
    description: 'Jazz music from Seattle',
    genre: 'jazz|us',
    countrycode: 'us',
    url_resolved: 'https://live.wostreaming.net/direct/kuow-jazz24mp3-128',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 55
  }),
  channelShapedExtra({
    stationuuid: 'extra-classicalkusc',
    title: 'Classical KUSC',
    description: 'Classical music from Los Angeles',
    genre: 'classical|us',
    countrycode: 'us',
    url_resolved: 'https://kusc-ice.streamguys1.com/kusc-128k-mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 52
  }),
  channelShapedExtra({
    stationuuid: 'extra-classicalwqxr',
    title: 'WQXR Classical',
    description: 'Classical music from New York',
    genre: 'classical|us',
    countrycode: 'us',
    url_resolved: 'https://stream.wqxr.org/wqxr',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 54
  }),
  channelShapedExtra({
    stationuuid: 'extra-kiisfm',
    title: 'KIIS FM',
    description: 'Top 40 hits from Los Angeles',
    genre: 'pop|us',
    countrycode: 'us',
    url_resolved: 'https://crystalout.surfernetwork.com:8001/KIIS_MP3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 58
  }),
  channelShapedExtra({
    stationuuid: 'extra-z100',
    title: 'Z100 New York',
    description: 'Top 40 hits from New York',
    genre: 'pop|us',
    countrycode: 'us',
    url_resolved: 'https://stream.revma.ihrhls.com/zc1469',
    bitrate: 128,
    codec: 'AAC',
    hls: 1,
    popularity: 56
  }),
  channelShapedExtra({
    stationuuid: 'extra-smoothjazz',
    title: 'Smooth Jazz',
    description: 'Smooth Jazz Global Radio',
    genre: 'jazz|us',
    countrycode: 'us',
    url_resolved: 'https://strm112.1.fm/smoothjazz_mobile_mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 48
  }),
  channelShapedExtra({
    stationuuid: 'extra-kyxz',
    title: 'KYZX 90.5 FM',
    description: 'Public Radio from San Francisco',
    genre: 'public|us',
    countrycode: 'us',
    url_resolved: 'https://ice10.securenetsystems.net/KYZX',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 42
  }),
  channelShapedExtra({
    stationuuid: 'extra-absolute80s',
    title: 'Absolute 80s',
    description: '80s hits from UK',
    genre: '80s|uk',
    countrycode: 'gb',
    url_resolved: 'https://planetradio.co.uk/absolute-80s/stream/',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 52
  }),
  channelShapedExtra({
    stationuuid: 'extra-classicfm',
    title: 'Classic FM',
    description: 'Classical music from UK',
    genre: 'classical|uk',
    countrycode: 'gb',
    url_resolved: 'https://media-ice.musicradio.com/ClassicFMMP3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 58
  }),
  channelShapedExtra({
    stationuuid: 'extra-capital',
    title: 'Capital FM',
    description: 'UK\'s No.1 Hit Music Station',
    genre: 'pop|uk',
    countrycode: 'gb',
    url_resolved: 'https://media-ice.musicradio.com/Capital',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 55
  }),
  channelShapedExtra({
    stationuuid: 'extra-kissfm',
    title: 'Kiss FM UK',
    description: 'Dance and R&B from UK',
    genre: 'dance|uk',
    countrycode: 'gb',
    url_resolved: 'https://stream.kissfmuk.com/kiss.mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 50
  }),
  channelShapedExtra({
    stationuuid: 'extra-virginradio',
    title: 'Virgin Radio UK',
    description: 'Rock and pop from UK',
    genre: 'rock|uk',
    countrycode: 'gb',
    url_resolved: 'https://radio.virginradio.co.uk/stream',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 48
  }),
  channelShapedExtra({
    stationuuid: 'extra-rtl',
    title: 'RTL Radio',
    description: 'German pop and hits',
    genre: 'pop|germany',
    countrycode: 'de',
    url_resolved: 'https://stream.rtl.de/rtl/mp3-128',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 45
  }),
  channelShapedExtra({
    stationuuid: 'extra-bayern3',
    title: 'Bayern 3',
    description: 'Bavarian public radio',
    genre: 'pop|germany',
    countrycode: 'de',
    url_resolved: 'https://dispatcher.rndfnk.com/br/br3/live/mp3/mid',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 42
  }),
  channelShapedExtra({
    stationuuid: 'extra-franceinter',
    title: 'France Inter',
    description: 'French public radio',
    genre: 'news|france',
    countrycode: 'fr',
    url_resolved: 'https://direct.franceinter.fr/live/franceinter-midfi.mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 48
  }),
  channelShapedExtra({
    stationuuid: 'extra-francemusique',
    title: 'France Musique',
    description: 'French classical music radio',
    genre: 'classical|france',
    countrycode: 'fr',
    url_resolved: 'https://direct.francemusique.fr/live/francemusique-midfi.mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 45
  }),
  channelShapedExtra({
    stationuuid: 'extra-nrj',
    title: 'NRJ France',
    description: 'French hit music station',
    genre: 'pop|france',
    countrycode: 'fr',
    url_resolved: 'https://cdn.nrjaudio.fm/audio1/fr/30001/mp3_128.mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 46
  }),
  channelShapedExtra({
    stationuuid: 'extra-rradio',
    title: 'R Radio',
    description: 'Italian pop music',
    genre: 'pop|italy',
    countrycode: 'it',
    url_resolved: 'https://icestreaming.rai.net/1.mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 40
  }),
  channelShapedExtra({
    stationuuid: 'extra-jwave',
    title: 'J-WAVE',
    description: 'Tokyo FM music station',
    genre: 'pop|japan',
    countrycode: 'jp',
    url_resolved: 'https://stream.zeno.fm/yn65fsaurfhvv',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 42
  }),
  channelShapedExtra({
    stationuuid: 'extra-tokyofm',
    title: 'Tokyo FM',
    description: 'Tokyo FM 80.0',
    genre: 'pop|japan',
    countrycode: 'jp',
    url_resolved: 'https://edge01-od-rtmp.smartz.video/tokyo_fm/tokyo_fm.stream/playlist.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 40
  }),
  channelShapedExtra({
    stationuuid: 'extra-kbs',
    title: 'KBS 1FM',
    description: 'Korean Broadcasting System',
    genre: 'news|korea',
    countrycode: 'kr',
    url_resolved: 'https://onair.kbs.co.kr:443/live_radio_player_new/ch_fm.php',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 38
  }),
  channelShapedExtra({
    stationuuid: 'extra-abc-news',
    title: 'ABC News Radio',
    description: 'Australian Broadcasting Corporation News',
    genre: 'news|australia',
    countrycode: 'au',
    url_resolved: 'https://live-radio01.mediahubaustralia.com/NEWSW/mp3/',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 45
  }),
  channelShapedExtra({
    stationuuid: 'extra-abc-classic',
    title: 'ABC Classic',
    description: 'Australian classical music',
    genre: 'classical|australia',
    countrycode: 'au',
    url_resolved: 'https://live-radio01.mediahubaustralia.com/CLAW/mp3/',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 42
  }),
  channelShapedExtra({
    stationuuid: 'extra-triplej',
    title: 'Triple J',
    description: 'Australian youth radio',
    genre: 'alternative|australia',
    countrycode: 'au',
    url_resolved: 'https://live-radio01.mediahubaustralia.com/2TJ.mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 48
  })
]

const MACAU_TW_STATIONS = [
  channelShapedExtra({
    stationuuid: 'extra-tdm-rch2',
    title: '澳门电台 · FM 100.7',
    description: 'TDM Rádio Macau - Chinese Service',
    genre: 'news|macau',
    countrycode: 'mo',
    url_resolved: 'https://live4.tdm.com.mo/live/_definst_/rch2.live/playlist.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 55
  }),
  channelShapedExtra({
    stationuuid: 'extra-tdm-rch1',
    title: '澳门电台 · FM 98.0',
    description: 'TDM Rádio Macau - Portuguese Service',
    genre: 'portuguese|macau',
    countrycode: 'mo',
    url_resolved: 'https://live4.tdm.com.mo/live/_definst_/rch1.live/playlist.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 45
  }),
  channelShapedExtra({
    stationuuid: 'extra-tw-icrt',
    title: 'ICRT 国际社区电台',
    description: 'International Community Radio Taipei',
    genre: 'english|taiwan',
    countrycode: 'tw',
    url_resolved: 'https://live.leanstream.co/ICRTFM-MP3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 58
  }),
  channelShapedExtra({
    stationuuid: 'extra-tw-ner-taipei',
    title: '国立教育广播电台 · 台北主节目',
    description: 'National Education Radio Taipei',
    genre: 'education|taiwan',
    countrycode: 'tw',
    url_resolved: 'https://ner.streamguys1.com/ner-128k-mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 48
  }),
  channelShapedExtra({
    stationuuid: 'extra-tw-csbc-fm104',
    title: '正声广播电台 · FM 104',
    description: 'Cheng Sheng Broadcasting FM104',
    genre: 'public|taiwan',
    countrycode: 'tw',
    url_resolved: 'https://csbc.streamguys1.com/csbc-fm-128k-mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 45
  }),
  channelShapedExtra({
    stationuuid: 'extra-tw-hakka-radio',
    title: '客家广播电台',
    description: 'Hakka Radio FM106.9',
    genre: 'hakka|taiwan',
    countrycode: 'tw',
    url_resolved: 'https://hakkaradio.streamguys1.com/hakkaradio-128k-mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 40
  }),
  channelShapedExtra({
    stationuuid: 'extra-tw-best-radio',
    title: '好事联播网 · 台北 98.9',
    description: 'Best Radio Taipei FM98.9',
    genre: 'pop|taiwan',
    countrycode: 'tw',
    url_resolved: 'https://bestradio.streamguys1.com/bestradio-128k-mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 46
  }),
  channelShapedExtra({
    stationuuid: 'extra-tw-aline-radio',
    title: 'A-Line 联播网',
    description: 'Apple Line Radio',
    genre: 'pop|taiwan',
    countrycode: 'tw',
    url_resolved: 'https://alineradio.streamguys1.com/alineradio-128k-mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 44
  }),
  channelShapedExtra({
    stationuuid: 'extra-tw-city-fm',
    title: '城市广播网 · 台南知音 97.1',
    description: 'City FM Tainan',
    genre: 'pop|taiwan',
    countrycode: 'tw',
    url_resolved: 'https://cityfm.streamguys1.com/cityfm-128k-mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 42
  }),
  channelShapedExtra({
    stationuuid: 'extra-tw-mbc-937',
    title: '宝岛客家广播电台 · FM 93.7',
    description: 'Metropolitan Broadcasting Corp FM93.7',
    genre: 'hakka|taiwan',
    countrycode: 'tw',
    url_resolved: 'https://mbc.streamguys1.com/mbc-128k-mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 38
  }),
  channelShapedExtra({
    stationuuid: 'extra-tw-taipei-radio',
    title: '台北广播电台',
    description: 'Taipei Radio FM93.1',
    genre: 'public|taiwan',
    countrycode: 'tw',
    url_resolved: 'https://tradio.streamguys1.com/tradio-128k-mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 40
  }),
  channelShapedExtra({
    stationuuid: 'extra-tw-gold-fm',
    title: '金色调频 · FM 90.1',
    description: 'Gold FM Health Radio',
    genre: 'health|taiwan',
    countrycode: 'tw',
    url_resolved: 'https://goldfm.streamguys1.com/goldfm-128k-mp3',
    bitrate: 128,
    codec: 'MP3',
    hls: 0,
    popularity: 36
  })
]

const JP_KR_STATIONS = [
  channelShapedExtra({
    stationuuid: 'extra-nhk-r1',
    title: 'NHK ラジオ第1',
    description: 'NHK Radio 1 - News & Talk',
    genre: 'news|japan',
    countrycode: 'jp',
    url_resolved: 'https://radio-stream.nhk.jp/hls/r1/master48k.m3u8',
    bitrate: 48,
    codec: 'AAC',
    hls: 1,
    popularity: 65
  }),
  channelShapedExtra({
    stationuuid: 'extra-nhk-r2',
    title: 'NHK ラジオ第2',
    description: 'NHK Radio 2 - Educational',
    genre: 'education|japan',
    countrycode: 'jp',
    url_resolved: 'https://radio-stream.nhk.jp/hls/r2/master48k.m3u8',
    bitrate: 48,
    codec: 'AAC',
    hls: 1,
    popularity: 55
  }),
  channelShapedExtra({
    stationuuid: 'extra-nhk-fm',
    title: 'NHK-FM',
    description: 'NHK-FM - Classical Music',
    genre: 'classical|japan',
    countrycode: 'jp',
    url_resolved: 'https://radio-stream.nhk.jp/hls/fm/master48k.m3u8',
    bitrate: 48,
    codec: 'AAC',
    hls: 1,
    popularity: 58
  }),
  channelShapedExtra({
    stationuuid: 'extra-j-wave',
    title: 'J-WAVE 81.3',
    description: 'J-WAVE - Tokyo FM Music Station',
    genre: 'pop|japan',
    countrycode: 'jp',
    url_resolved: 'https://radiko.jp/v2/api/station/J-WAVE/playlist.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 52
  }),
  channelShapedExtra({
    stationuuid: 'extra-tokyo-fm',
    title: 'TOKYO FM 80.0',
    description: 'TOKYO FM - Tokyo Music Station',
    genre: 'pop|japan',
    countrycode: 'jp',
    url_resolved: 'https://radiko.jp/v2/api/station/TFM/playlist.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 50
  }),
  channelShapedExtra({
    stationuuid: 'extra-interfm',
    title: 'InterFM 89.7',
    description: 'InterFM - International Music in Tokyo',
    genre: 'international|japan',
    countrycode: 'jp',
    url_resolved: 'https://radiko.jp/v2/api/station/INT/playlist.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 45
  }),
  channelShapedExtra({
    stationuuid: 'extra-bayfm',
    title: 'BAYFM 78',
    description: 'BAYFM 78 - Chiba Music Station',
    genre: 'pop|japan',
    countrycode: 'jp',
    url_resolved: 'https://radiko.jp/v2/api/station/BAYFM/playlist.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 42
  }),
  channelShapedExtra({
    stationuuid: 'extra-kbs-r1',
    title: 'KBS 1라디오',
    description: 'KBS Radio 1 - News & Talk',
    genre: 'news|korea',
    countrycode: 'kr',
    url_resolved: 'https://radio.kbs.co.kr/player/live/radio1.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 62
  }),
  channelShapedExtra({
    stationuuid: 'extra-kbs-r2',
    title: 'KBS 2라디오',
    description: 'KBS Radio 2 - Music & Entertainment',
    genre: 'pop|korea',
    countrycode: 'kr',
    url_resolved: 'https://radio.kbs.co.kr/player/live/radio2.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 58
  }),
  channelShapedExtra({
    stationuuid: 'extra-kbs-classic',
    title: 'KBS 클래식 FM',
    description: 'KBS Classic FM - Classical Music',
    genre: 'classical|korea',
    countrycode: 'kr',
    url_resolved: 'https://radio.kbs.co.kr/player/live/classicfm.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 52
  }),
  channelShapedExtra({
    stationuuid: 'extra-mbc-fm4u',
    title: 'MBC FM4U',
    description: 'MBC FM4U - Music Station',
    genre: 'pop|korea',
    countrycode: 'kr',
    url_resolved: 'https://www.imbc.com/Radio/OnAir/Fm4u.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 55
  }),
  channelShapedExtra({
    stationuuid: 'extra-sbs-lovefm',
    title: 'SBS 러브 FM',
    description: 'SBS Love FM - Music & Entertainment',
    genre: 'pop|korea',
    countrycode: 'kr',
    url_resolved: 'https://radio.sbs.co.kr/onair/lovefm.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 53
  }),
  channelShapedExtra({
    stationuuid: 'extra-sbs-powerfm',
    title: 'SBS 파워 FM',
    description: 'SBS Power FM - Top 40 Music',
    genre: 'pop|korea',
    countrycode: 'kr',
    url_resolved: 'https://radio.sbs.co.kr/onair/powerfm.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 50
  }),
  channelShapedExtra({
    stationuuid: 'extra-arirang-radio',
    title: 'Arirang Radio',
    description: 'Arirang Radio - English Radio Korea',
    genre: 'english|korea',
    countrycode: 'kr',
    url_resolved: 'http://amdlive.akamaized.net/hls/live/505816/arirang2/master.m3u8',
    bitrate: 0,
    codec: 'AAC',
    hls: 1,
    popularity: 48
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
  
  let radioBrowserStations = []
  const radioBrowserPath = path.join(ROOT, 'public', 'radio-browser-stations.json')
  if (fs.existsSync(radioBrowserPath)) {
    try {
      const rbData = JSON.parse(fs.readFileSync(radioBrowserPath, 'utf-8'))
      if (rbData.stations && Array.isArray(rbData.stations)) {
        radioBrowserStations = rbData.stations.map(s => ({
          stationuuid: s.stationuuid,
          name: s.name,
          title: s.name,
          description: s.tags || '',
          genre: s.tags || '',
          country: zhCountryName(s.countrycode),
          countrycode: s.countrycode,
          url_resolved: s.url_resolved,
          bitrate: s.bitrate || 128,
          codec: s.codec || 'MP3',
          hls: s.hls || 0,
          popularity: s.clickcount || 0,
          image: s.favicon || '',
          largeimage: s.favicon || '',
          homepage: s.homepage || ''
        }))
      }
    } catch (e) {
      console.error('Failed to load radio-browser-stations.json:', e.message)
    }
  }
  
  const merged = [...soma, ...EXTRA_STATIONS, ...CN_HK_STATIONS, ...EN_STATIONS, ...MACAU_TW_STATIONS, ...JP_KR_STATIONS, ...radioBrowserStations]
  fs.mkdirSync(path.dirname(OUT), { recursive: true })
  fs.writeFileSync(
    OUT,
    JSON.stringify({ channels: merged }, null, 2),
    'utf8'
  )
  console.log(
    `Wrote ${soma.length} SomaFM + ${EXTRA_STATIONS.length} extra + ${CN_HK_STATIONS.length} 中港 + ${EN_STATIONS.length} 英文 + ${MACAU_TW_STATIONS.length} 澳台 + ${JP_KR_STATIONS.length} 日韩 + ${radioBrowserStations.length} RadioBrowser → ${OUT}`
  )
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
