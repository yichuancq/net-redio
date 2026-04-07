/**
 * 侧栏「洲区 → 国家」静态数据（ISO 3166-1 alpha-2 小写），与 net-tv 项目对齐。
 */

/** @type {Record<string, string[]>} */
export const CONTINENT_COUNTRY_CODES = {
  africa: [
    'za', 'ng', 'eg', 'ke', 'et', 'gh', 'tz', 'ug', 'dz', 'ma', 'ao', 'cm', 'ci', 'sn', 'sd', 'so',
    'mg', 'mw', 'ml', 'bf', 'ne', 'td', 'gn', 'rw', 'bj', 'tn', 'ly', 'mr', 'zm', 'zw', 'ss', 'cd',
    'cg', 'ga', 'mz', 'mu', 'na', 'lr', 'sl', 'tg', 'gm', 'gw', 'bw', 'ls', 'sz', 'bi', 'km', 'dj', 'er',
    'gq', 'st', 'cv', 'sc', 'cf', 'eh'
  ],
  asia: [
    'cn', 'hk', 'mo', 'tw',
    'jp', 'kr',
    'in',
    'id', 'sa', 'ir', 'tr',
    'pk', 'th', 'vn', 'my', 'sg', 'ph', 'bd',
    'ae', 'il', 'iq', 'kz', 'uz', 'np', 'lk', 'mm', 'kh', 'la', 'mn',
    'kp', 'af', 'jo', 'lb', 'sy', 'ye', 'om', 'qa', 'kw', 'bh',
    'ge', 'am', 'az', 'tj', 'kg', 'tm', 'bt', 'bn', 'mv', 'tl', 'ps', 'cy'
  ],
  europe: [
    'gb', 'de', 'fr', 'ru', 'it', 'es', 'nl', 'pl', 'ua', 'se', 'no', 'ch', 'at', 'be', 'ie', 'fi',
    'dk', 'pt', 'cz', 'gr', 'ro', 'hu', 'by', 'rs', 'sk', 'bg', 'hr', 'si', 'lt', 'lv', 'ee', 'is',
    'al', 'mk', 'ba', 'me', 'md', 'xk', 'lu', 'mt', 'mc', 'ad', 'sm', 'va', 'li', 'gi', 'gg',
    'im', 'je'
  ],
  'north-america': ['us', 'ca'],
  'central-america-caribbean': [
    'mx', 'cu', 'do', 'gt', 'cr', 'pa', 'hn', 'sv', 'ni', 'jm', 'tt', 'bs', 'bb', 'ag', 'lc', 'vc',
    'kn', 'dm', 'gd', 'bz', 'ht'
  ],
  'south-america': ['br', 'ar', 'co', 'cl', 'pe', 've', 'ec', 'uy', 'py', 'bo', 'sr', 'gy'],
  oceania: ['au', 'nz', 'fj', 'pg', 'sb', 'vu', 'ws', 'to', 'ki', 'mh', 'fm', 'nr', 'pw', 'tv'],
  antarctica: ['aq']
}

/** @type {Record<string, string>} */
export const ISO2_ZH_COUNTRY_NAMES = {
  dz: '阿尔及利亚', ao: '安哥拉', bj: '贝宁', bw: '博茨瓦纳', bf: '布基纳法索', bi: '布隆迪',
  cv: '佛得角', cm: '喀麦隆', cf: '中非', td: '乍得', km: '科摩罗', cg: '刚果（布）', cd: '刚果（金）',
  ci: '科特迪瓦', dj: '吉布提', eg: '埃及', gq: '赤道几内亚', er: '厄立特里亚', sz: '斯威士兰',
  et: '埃塞俄比亚', ga: '加蓬', gm: '冈比亚', gh: '加纳', gn: '几内亚', gw: '几内亚比绍',
  ke: '肯尼亚', ls: '莱索托', lr: '利比里亚', ly: '利比亚', mg: '马达加斯加', mw: '马拉维',
  ml: '马里', mr: '毛里塔尼亚', ma: '摩洛哥', mu: '毛里求斯', mz: '莫桑比克', na: '纳米比亚',
  ne: '尼日尔', ng: '尼日利亚', rw: '卢旺达', st: '圣多美和普林西比', sn: '塞内加尔', sc: '塞舌尔',
  sl: '塞拉利昂', so: '索马里', za: '南非', ss: '南苏丹', sd: '苏丹', tz: '坦桑尼亚', tg: '多哥',
  tn: '突尼斯', ug: '乌干达', zm: '赞比亚', zw: '津巴布韦', eh: '西撒哈拉',

  af: '阿富汗', am: '亚美尼亚', az: '阿塞拜疆', bd: '孟加拉国', bh: '巴林', bn: '文莱', bt: '不丹',
  kh: '柬埔寨', cn: '中国', cy: '塞浦路斯', ge: '格鲁吉亚', hk: '香港', id: '印度尼西亚', in: '印度',
  iq: '伊拉克', ir: '伊朗', il: '以色列', jp: '日本', jo: '约旦', kz: '哈萨克斯坦', kg: '吉尔吉斯斯坦',
  kp: '朝鲜', kr: '韩国', kw: '科威特', la: '老挝', lb: '黎巴嫩', lk: '斯里兰卡', mo: '澳门',
  mm: '缅甸', mn: '蒙古', mv: '马尔代夫', my: '马来西亚', np: '尼泊尔', om: '阿曼', pk: '巴基斯坦',
  ps: '巴勒斯坦', ph: '菲律宾', qa: '卡塔尔', sa: '沙特阿拉伯', sg: '新加坡', sy: '叙利亚', tw: '台湾',
  th: '泰国', tj: '塔吉克斯坦', tl: '东帝汶', tm: '土库曼斯坦', tr: '土耳其', ae: '阿联酋',
  uz: '乌兹别克斯坦', vn: '越南', ye: '也门',

  al: '阿尔巴尼亚', ad: '安道尔', at: '奥地利', by: '白俄罗斯', be: '比利时', ba: '波黑', bg: '保加利亚',
  hr: '克罗地亚', cz: '捷克', dk: '丹麦', ee: '爱沙尼亚', fi: '芬兰', fr: '法国', de: '德国', gr: '希腊',
  hu: '匈牙利', is: '冰岛', ie: '爱尔兰', it: '意大利', lv: '拉脱维亚', li: '列支敦士登', lt: '立陶宛',
  lu: '卢森堡', mt: '马耳他', md: '摩尔多瓦', mc: '摩纳哥', me: '黑山', nl: '荷兰', mk: '北马其顿',
  no: '挪威', pl: '波兰', pt: '葡萄牙', ro: '罗马尼亚', ru: '俄罗斯', sm: '圣马力诺', rs: '塞尔维亚',
  sk: '斯洛伐克', si: '斯洛文尼亚', es: '西班牙', se: '瑞典', ch: '瑞士', ua: '乌克兰', gb: '英国',
  va: '梵蒂冈', xk: '科索沃', gi: '直布罗陀', gg: '根西岛', im: '马恩岛', je: '泽西岛',

  ca: '加拿大', us: '美国',

  ag: '安提瓜和巴布达', bs: '巴哈马', bb: '巴巴多斯', bz: '伯利兹', cr: '哥斯达黎加',
  cu: '古巴', dm: '多米尼克', do: '多米尼加', sv: '萨尔瓦多', gd: '格林纳达', gt: '危地马拉',
  ht: '海地', hn: '洪都拉斯', jm: '牙买加', kn: '圣基茨和尼维斯', lc: '圣卢西亚', mx: '墨西哥',
  ni: '尼加拉瓜', pa: '巴拿马', vc: '圣文森特和格林纳丁斯', tt: '特立尼达和多巴哥',

  ar: '阿根廷', bo: '玻利维亚', br: '巴西', cl: '智利', co: '哥伦比亚', ec: '厄瓜多尔', gy: '圭亚那',
  py: '巴拉圭', pe: '秘鲁', sr: '苏里南', uy: '乌拉圭', ve: '委内瑞拉',

  au: '澳大利亚', fj: '斐济', ki: '基里巴斯', mh: '马绍尔群岛', fm: '密克罗尼西亚', nr: '瑙鲁',
  nz: '新西兰', pw: '帕劳', pg: '巴布亚新几内亚', ws: '萨摩亚', sb: '所罗门群岛', to: '汤加',
  tv: '图瓦卢', vu: '瓦努阿图',

  aq: '南极洲'
}
