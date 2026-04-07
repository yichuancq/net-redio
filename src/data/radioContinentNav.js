/**
 * 侧栏「大洲 → 国家」导航数据：由静态 ISO2 列表 + 中文名映射生成，navKey 为 country:xx。
 */
import { CONTINENT_COUNTRY_CODES, ISO2_ZH_COUNTRY_NAMES } from './continentNavCountries'

const CONTINENT_IDS = [
  'asia',
  'europe',
  'africa',
  'north-america',
  'central-america-caribbean',
  'south-america',
  'oceania',
  'antarctica'
]

export const CONTINENT_NAMES_ZH = {
  asia: '亚洲',
  europe: '欧洲',
  africa: '非洲',
  'north-america': '北美',
  'central-america-caribbean': '中美与加勒比',
  'south-america': '南美',
  oceania: '大洋洲',
  antarctica: '南极洲'
}

export function getRadioContinentNav () {
  return CONTINENT_IDS.map((id) => ({
    id,
    name: CONTINENT_NAMES_ZH[id],
    countries: (CONTINENT_COUNTRY_CODES[id] || []).map((code) => ({
      code,
      label: ISO2_ZH_COUNTRY_NAMES[code] || code.toUpperCase(),
      navKey: `country:${code}`
    }))
  }))
}
