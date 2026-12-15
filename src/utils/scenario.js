/*
 * 地震情景：统一的情景对象、URL 编码、距离与暴露计算
 *
 * interface Scenario {
 *   source: 'emsc' | 'fault' | 'manual'  // 真实地震 / 断层情景 / 手动输入（应急表单）
 *   name, lon, lat, depthKm, mw
 *   timeUtc?    真实地震的发震时刻（ISO 或 EMSC 字符串）
 *   emscId?     source = 'emsc'；live = true 表示 EMSC 实时地震（不在本地目录，参数来自 URL）
 *   faultId?    source = 'fault'，按断层迹线计算 R_rup
 * }
 */
import { findQuake, findFault, traceMidpoint, haversineKm, distToLineKm } from './faultAnalysis'
import { predictMMI, MMI_CLASSES, IPE_RANGE } from './ipe'

// 记住最近一次情景（sessionStorage），导航回“情景”或进入清单 / 制图时恢复
export const LAST_SCENARIO_KEY = 'afe-last-scenario'

export function lastScenarioQuery() {
  try {
    const q = JSON.parse(window.sessionStorage.getItem(LAST_SCENARIO_KEY) || 'null')
    return q && q.src ? q : null
  } catch (e) {
    return null
  }
}

// 情景使用的距离模型：断层情景 R_rup，其余 R_hyp
export function modelOf(s) {
  if (s.model) return s.model // 应急表单中可指定
  return s.source === 'fault' ? 'rrup' : 'rhyp'
}

// 目录中的地震 → 情景 URL 参数（实时补齐的地震带上参数，刷新和分享时不依赖实时服务）
export function quakeScenarioQuery(q) {
  if (!q.live) return { src: 'emsc', id: q.id }
  return {
    src: 'emsc', id: q.id, lon: String(q.lon), lat: String(q.lat), depth: String(q.depthKm), mag: String(q.mag),
    mt: q.magType || undefined, t: q.isoTime || q.time, region: q.region || undefined, upd: q.lastUpdate || undefined
  }
}

// 情景类型文案键：scenario.kind.<key>
export function kindKey(s) {
  return s.live ? 'emscLive' : s.source
}

// 由 URL 参数生成情景对象；找不到时返回 null
export function resolveScenario(data, q) {
  if (q.src === 'emsc' && q.id) {
    const e = findQuake(data, q.id)
    if (!e) {
      // 不在本地目录中：EMSC 实时地震，参数来自 URL（见 utils/emscLive.js liveQuery）
      const lon = Number(q.lon); const lat = Number(q.lat); const mag = Number(q.mag); const depthKm = Number(q.depth)
      if (![lon, lat, mag, depthKm].every(isFinite)) return null
      return {
        source: 'emsc', live: true, emscId: q.id, lon, lat, depthKm, mw: mag, magType: q.mt || '',
        timeUtc: q.t || null, region: q.region || '', date: String(q.t || '').slice(0, 10), lastUpdate: q.upd || ''
      }
    }
    return {
      source: 'emsc', emscId: e.id, lon: e.lon, lat: e.lat, depthKm: e.depthKm, mw: e.mag,
      magType: e.magType, timeUtc: e.isoTime || e.time, region: e.region, date: e.date,
      // 快照之后由 EMSC 实时补齐的地震，按实时地震处理（参数写入 URL）
      live: e.live || undefined, lastUpdate: e.lastUpdate || ''
    }
  }
  if (q.src === 'fault' && q.fault) {
    const f = findFault(data, q.fault)
    if (!f) return null
    const p = f.props
    const [lon, lat] = traceMidpoint(f)
    // 默认深度：断层面上、下边缘深度的中间值（EFSM20 mindepth / maxdepth），缺省 10 km
    const depthDefault = p.depthMinKm != null && p.depthMaxKm != null ? Math.round((p.depthMinKm + p.depthMaxKm) / 2 * 10) / 10 : 10
    // 默认震级：EFSM20 模型最大震级（mwmaxavg），限制在公式适用范围内
    const mwModel = p.mwMax
    const mwDefault = mwModel ? Math.min(IPE_RANGE.mwMax, Math.max(IPE_RANGE.mwMin, mwModel)) : 6.0
    return {
      source: 'fault', faultId: p.code, faultLabel: f.label, fault: f, parts: f.parts, lon, lat,
      depthKm: q.depth != null ? Number(q.depth) : depthDefault,
      mw: q.mw != null ? Number(q.mw) : mwDefault,
      mwModel, mwDefault, depthDefault, mwClamped: !!mwModel && mwDefault !== mwModel
    }
  }
  if (q.src === 'manual') {
    const lon = Number(q.lon)
    const lat = Number(q.lat)
    const mw = Number(q.mw)
    const depthKm = Number(q.depth)
    if (![lon, lat, mw, depthKm].every(isFinite)) return null
    return { source: 'manual', lon, lat, mw, depthKm, manualName: q.name || '', timeUtc: q.t || null }
  }
  return null
}

// 情景 → URL 参数（与 resolveScenario 对应）
export function scenarioQuery(s) {
  if (s.source === 'emsc' && s.live) {
    return {
      src: 'emsc', id: s.emscId, lon: String(s.lon), lat: String(s.lat), depth: String(s.depthKm), mag: String(s.mw),
      mt: s.magType || undefined, t: s.timeUtc || undefined, region: s.region || undefined, upd: s.lastUpdate || undefined
    }
  }
  if (s.source === 'emsc') return { src: 'emsc', id: s.emscId }
  if (s.source === 'fault') return { src: 'fault', fault: s.faultId, mw: fmtMw(s.mw), depth: String(s.depthKm) }
  return { src: 'manual', lon: String(s.lon), lat: String(s.lat), mw: fmtMw(s.mw), depth: String(s.depthKm), name: s.manualName || undefined }
}

// 震级显示：最多两位小数，去掉末尾的 0（6.66、6.5、7）
export function fmtMw(v) {
  return String(Number(Number(v).toFixed(2)))
}

// 情景到某点的距离（km）：R_hyp = √(震中距² + 深度²)；R_rup ≈ √(到迹线距离² + 深度²)
export function scenarioDistanceKm(s, lon, lat) {
  let h
  if (modelOf(s) === 'rrup') {
    h = Infinity
    for (const p of s.parts) h = Math.min(h, distToLineKm(lon, lat, p).km)
  } else {
    h = haversineKm(s.lon, s.lat, lon, lat)
  }
  return Math.sqrt(h * h + s.depthKm * s.depthKm)
}

export function classOf(mmi) {
  return MMI_CLASSES.find(c => mmi >= c.min && mmi < c.max) || null
}

/* ---------------- 城镇数据 ---------------- */

let townsLoad = null
export function loadTowns(baseUrl) {
  if (!townsLoad) {
    townsLoad = fetch(baseUrl + 'towns.json')
      .then(r => { if (!r.ok) throw new Error('towns.json ' + r.status); return r.json() })
      .then(d => ({ source: d.source, rows: d.rows.map(([name, cc, lon, lat, pop]) => ({ name, cc, lon, lat, pop })) }))
      .catch(e => { townsLoad = null; throw e })
  }
  return townsLoad
}

/*
 * 暴露分析：300 km 内每个城镇的预测烈度（含 ±1σ），按烈度分区汇总城镇数与人口
 * 人口口径：GeoNames 城镇人口之和（不是人口格网），只统计收录的城镇（人口 > 5000 或行政中心）
 */
/* ---------------- 人口格网（GHS-POP R2023A，2020 年，5 km） ---------------- */

let popIndexLoad = null
const popTiles = {}

function fetchJson(url) {
  return fetch(url).then(r => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.json() })
}

// 情景可能涉及的范围（震中，或断层迹线各点）外扩 IPE 适用距离
function scenarioBounds(s) {
  const pts = modelOf(s) === 'rrup' ? s.parts.flat() : [[s.lon, s.lat]]
  const R = IPE_RANGE.rMaxKm
  let w = Infinity; let e = -Infinity; let so = Infinity; let n = -Infinity
  for (const [lon, lat] of pts) {
    const dLat = R / 110.574
    const dLon = R / (111.32 * Math.max(0.05, Math.cos(Math.min(89, Math.abs(lat) + dLat) * Math.PI / 180)))
    w = Math.min(w, lon - dLon); e = Math.max(e, lon + dLon)
    so = Math.min(so, lat - dLat); n = Math.max(n, lat + dLat)
  }
  return [w, so, e, n]
}

// 加载情景范围内的人口格子；返回扁平数组列表（[经度×1000, 纬度×1000, 人口, ...]），失败时返回 null
export async function loadPopCells(baseUrl, s) {
  try {
    if (!popIndexLoad) popIndexLoad = fetchJson(baseUrl + 'ghspop/index.json').catch(e => { popIndexLoad = null; throw e })
    const idx = await popIndexLoad
    const [w, so, e, n] = scenarioBounds(s)
    const d = idx.tileDeg
    const ids = []
    for (let x = Math.floor(w / d); x <= Math.floor(e / d); x++) {
      for (let y = Math.floor(so / d); y <= Math.floor(n / d); y++) {
        const id = x + '_' + y
        if (idx.tiles[id] !== undefined) ids.push(id)
      }
    }
    const arrays = await Promise.all(ids.map(id => {
      if (!popTiles[id]) popTiles[id] = fetchJson(baseUrl + 'ghspop/' + id + '.json').catch(err => { delete popTiles[id]; throw err })
      return popTiles[id]
    }))
    return { source: idx.source, arrays }
  } catch (err) {
    console.warn('GHS-POP', err)
    return null
  }
}

// 人口格子按格子中心的预测烈度归入烈度区（与城镇的归类方法一致）
function gridPopByLevel(s, cells, model) {
  const R = IPE_RANGE.rMaxKm
  const out = {}
  MMI_CLASSES.forEach(c => { out[c.level] = 0 })
  const dLat = R / 110.574
  for (const a of cells.arrays) {
    for (let i = 0; i < a.length; i += 3) {
      const lon = a[i] / 1000; const lat = a[i + 1] / 1000
      if (model !== 'rrup') {
        // 快速排除：rhyp 只看震中周围
        if (Math.abs(lat - s.lat) > dLat) continue
      }
      const r = scenarioDistanceKm(s, lon, lat)
      if (r >= R) continue
      const c = classOf(predictMMI(model, s.mw, r).mmi)
      if (c) out[c.level] += a[i + 2]
    }
  }
  return out
}

// popCells 可省略：省略或加载失败时，人口口径退回城镇人口之和（popBasis = 'towns'）
export function computeExposure(s, towns, popCells) {
  const R = IPE_RANGE.rMaxKm
  const dLat = R / 110.574
  const dLon = R / (111.32 * Math.max(0.05, Math.cos(s.lat * Math.PI / 180)))
  const model = modelOf(s)
  const list = []
  for (const t of towns) {
    if (Math.abs(t.lat - s.lat) > dLat || Math.abs(t.lon - s.lon) > dLon) continue
    const r = scenarioDistanceKm(s, t.lon, t.lat)
    if (r >= R) continue
    const { mmi, sigma } = predictMMI(model, s.mw, r)
    const c = classOf(mmi)
    if (!c) continue // 低于 V 度不列入
    list.push({ ...t, distKm: haversineKm(s.lon, s.lat, t.lon, t.lat), rKm: r, mmi, sigma, level: c.level, roman: c.roman })
  }
  list.sort((a, b) => b.mmi - a.mmi || b.pop - a.pop)
  const byLevel = {}
  MMI_CLASSES.forEach(c => { byLevel[c.level] = { count: 0, pop: 0 } })
  list.forEach(t => { byLevel[t.level].count++; byLevel[t.level].pop += t.pop })
  // byLevel[*].pop 为城镇人口之和；有人口格网时另给 gridPop
  let popBasis = 'towns'
  if (popCells) {
    const g = gridPopByLevel(s, popCells, model)
    MMI_CLASSES.forEach(c => { byLevel[c.level].gridPop = g[c.level] })
    popBasis = 'ghs'
  }
  return { towns: list, byLevel, popBasis }
}

// 某烈度区显示用的人口：有格网用格网，否则用城镇人口之和
export function levelPop(exposure, level) {
  const b = exposure.byLevel[level]
  return exposure.popBasis === 'ghs' ? b.gridPop : b.pop
}

// 某烈度及以上的城镇 / 人口
// pop：有人口格网时为格网人口，否则为城镇人口之和；townPop 总是城镇人口之和
export function atLeast(exposure, level) {
  const towns = exposure.towns.filter(t => t.level >= level)
  const townPop = towns.reduce((s, t) => s + t.pop, 0)
  let pop = townPop
  if (exposure.popBasis === 'ghs') {
    pop = MMI_CLASSES.filter(c => c.level >= level).reduce((s, c) => s + exposure.byLevel[c.level].gridPop, 0)
  }
  return { towns, count: towns.length, pop, townPop, basis: exposure.popBasis }
}

/* ---------------- 当地时间 ---------------- */

// 国家代码 → IANA 时区（覆盖范围内的国家；多数欧洲国家只有一个时区）
const TZ = {
  AD: 'Europe/Andorra', AL: 'Europe/Tirane', AM: 'Asia/Yerevan', AT: 'Europe/Vienna', AZ: 'Asia/Baku',
  BA: 'Europe/Sarajevo', BE: 'Europe/Brussels', BG: 'Europe/Sofia', BY: 'Europe/Minsk', CH: 'Europe/Zurich',
  CY: 'Asia/Nicosia', CZ: 'Europe/Prague', DE: 'Europe/Berlin', DK: 'Europe/Copenhagen', DZ: 'Africa/Algiers',
  EE: 'Europe/Tallinn', EG: 'Africa/Cairo', ES: 'Europe/Madrid', FI: 'Europe/Helsinki', FO: 'Atlantic/Faroe',
  FR: 'Europe/Paris', GB: 'Europe/London', GE: 'Asia/Tbilisi', GI: 'Europe/Gibraltar', GR: 'Europe/Athens',
  HR: 'Europe/Zagreb', HU: 'Europe/Budapest', IE: 'Europe/Dublin', IL: 'Asia/Jerusalem', IQ: 'Asia/Baghdad',
  IR: 'Asia/Tehran', IS: 'Atlantic/Reykjavik', IT: 'Europe/Rome', JO: 'Asia/Amman', LB: 'Asia/Beirut',
  LI: 'Europe/Vaduz', LT: 'Europe/Vilnius', LU: 'Europe/Luxembourg', LV: 'Europe/Riga', LY: 'Africa/Tripoli',
  MA: 'Africa/Casablanca', MC: 'Europe/Monaco', MD: 'Europe/Chisinau', ME: 'Europe/Podgorica', MK: 'Europe/Skopje',
  MT: 'Europe/Malta', NL: 'Europe/Amsterdam', NO: 'Europe/Oslo', PL: 'Europe/Warsaw', PS: 'Asia/Gaza',
  PT: 'Europe/Lisbon', RO: 'Europe/Bucharest', RS: 'Europe/Belgrade', RU: 'Europe/Moscow', SA: 'Asia/Riyadh',
  SE: 'Europe/Stockholm', SI: 'Europe/Ljubljana', SK: 'Europe/Bratislava', SM: 'Europe/San_Marino', SY: 'Asia/Damascus',
  TN: 'Africa/Tunis', TR: 'Europe/Istanbul', UA: 'Europe/Kyiv', VA: 'Europe/Vatican', XK: 'Europe/Belgrade'
}

// 震中最近的城镇（用于参考位置与当地时区）
export function nearestTown(s, towns) {
  let best = null
  for (const t of towns) {
    if (Math.abs(t.lat - s.lat) > 3 || Math.abs(t.lon - s.lon) > 4) continue
    const d = haversineKm(s.lon, s.lat, t.lon, t.lat)
    if (!best || d < best.distKm) best = { ...t, distKm: d }
  }
  return best
}

export function timeZoneOf(cc) {
  return TZ[cc] || 'UTC'
}

// 格式化时刻：UTC 与当地时间
export function formatTimes(date, tz, locale) {
  const opt = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }
  const loc = locale === 'zh' ? 'zh-CN' : locale === 'de' ? 'de-DE' : 'en-GB'
  return {
    utc: new Intl.DateTimeFormat(loc, { ...opt, timeZone: 'UTC' }).format(date),
    local: new Intl.DateTimeFormat(loc, { ...opt, timeZone: tz, timeZoneName: 'short' }).format(date)
  }
}

// 解析发震时刻：EMSC 字符串 "2016-10-30 06:40:18 UTC" 或 ISO
export function parseUtc(t) {
  if (!t) return null
  const s = String(t).trim().replace(' UTC', 'Z').replace(' ', 'T')
  const d = new Date(/Z$|[+-]\d\d:?\d\d$/.test(s) ? s : s + 'Z')
  return isNaN(d) ? null : d
}
