/*
 * 断层—地震关联分析（纯前端计算，不依赖后端）
 *
 * 1. 场地查询：给定一个点，求最近的活动断层、周边断层、一定半径内的历史地震
 * 2. 断层活动性：统计每条断层迹线一定距离内的地震，并排序
 *
 * 距离计算：以查询点为中心做局部等距投影（经度方向乘 cos(纬度)），
 * 在 100 km 以内误差远小于断层迹线本身的定位误差，足够用于演示。
 */

import { catalogueSupplement } from './emscLive'

const DEG = Math.PI / 180
const KM_PER_DEG_LAT = 110.574
const KM_PER_DEG_LON_EQ = 111.32

// 案例区（与 scripts/fetch_data.py 保持一致）：区域地震目录震级下限更低，但只覆盖该范围
export const CASE_AREAS = [
  { id: 'vienna', bbox: [15.8, 47.6, 17.4, 48.8], minMag: 2.0, file: 'vienna_quakes.geojson' },
  { id: 'italy', bbox: [12.8, 42.2, 13.7, 43.3], minMag: 3.0, file: 'italy_quakes.geojson' },
  { id: 'corinth', bbox: [21.6, 37.8, 23.2, 38.5], minMag: 3.0, file: 'corinth_quakes.geojson' },
  { id: 'murcia', bbox: [-2.3, 37.3, -0.7, 38.4], minMag: 2.5, file: 'murcia_quakes.geojson' }
]

// 断层数据：EFSM20 覆盖全欧洲；NOAFaults / QAFI 为科林斯湾、穆尔西亚的更详细区域数据库
const FAULT_FILES = [
  { file: 'eu_faults.geojson', db: 'EFSM20' },
  { file: 'corinth_faults.geojson', db: 'NOAFaults' },
  { file: 'murcia_faults.geojson', db: 'QAFI' }
]

/* ---------------- 几何工具 ---------------- */

// 两点间大圆距离（km）
export function haversineKm(lon1, lat1, lon2, lat2) {
  const dLat = (lat2 - lat1) * DEG
  const dLon = (lon2 - lon1) * DEG
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * DEG) * Math.cos(lat2 * DEG) * Math.sin(dLon / 2) ** 2
  return 6371.0088 * 2 * Math.asin(Math.min(1, Math.sqrt(a)))
}

// 点到折线的最短距离（km）及折线上最近点
export function distToLineKm(lon, lat, coords) {
  const kx = KM_PER_DEG_LON_EQ * Math.cos(lat * DEG)
  const ky = KM_PER_DEG_LAT
  let px = (coords[0][0] - lon) * kx
  let py = (coords[0][1] - lat) * ky
  let best = px * px + py * py
  let bx = px
  let by = py
  for (let i = 1; i < coords.length; i++) {
    const qx = (coords[i][0] - lon) * kx
    const qy = (coords[i][1] - lat) * ky
    const dx = qx - px
    const dy = qy - py
    const len2 = dx * dx + dy * dy
    let t = len2 > 0 ? -(px * dx + py * dy) / len2 : 0
    t = Math.max(0, Math.min(1, t))
    const x = px + t * dx
    const y = py + t * dy
    const d = x * x + y * y
    if (d < best) { best = d; bx = x; by = y }
    px = qx
    py = qy
  }
  return { km: Math.sqrt(best), point: [lon + bx / kx, lat + by / ky] }
}

// 多段线（MultiLineString 拆成若干条）到点的最短距离
function distToFaultKm(lon, lat, fault) {
  let best = null
  for (const part of fault.parts) {
    const r = distToLineKm(lon, lat, part)
    if (!best || r.km < best.km) best = r
  }
  return best
}

// 外包矩形向外扩展 r km（纬度越高，经度方向扩展越多）
function expandBbox([w, s, e, n], rKm) {
  const lat = Math.max(Math.abs(s), Math.abs(n))
  const dLat = rKm / KM_PER_DEG_LAT
  const dLon = rKm / (KM_PER_DEG_LON_EQ * Math.max(0.05, Math.cos(lat * DEG)))
  return [w - dLon, s - dLat, e + dLon, n + dLat]
}

/* ---------------- 地震网格索引 ---------------- */

const CELL = 0.5 // 度

function buildGrid(quakes) {
  const grid = new Map()
  for (const q of quakes) {
    const key = Math.floor(q.lon / CELL) + ',' + Math.floor(q.lat / CELL)
    if (!grid.has(key)) grid.set(key, [])
    grid.get(key).push(q)
  }
  return grid
}

function queryGrid(grid, [w, s, e, n]) {
  const out = []
  for (let x = Math.floor(w / CELL); x <= Math.floor(e / CELL); x++) {
    for (let y = Math.floor(s / CELL); y <= Math.floor(n / CELL); y++) {
      const cell = grid.get(x + ',' + y)
      if (cell) for (const q of cell) if (q.lon >= w && q.lon <= e && q.lat >= s && q.lat <= n) out.push(q)
    }
  }
  return out
}

/* ---------------- 数据整理 ---------------- */

function toQuake(f) {
  const p = f.properties
  const [lon, lat] = f.geometry.coordinates
  return {
    lon, lat,
    mag: p.mag,
    magType: p.magType,
    depthKm: p.depthKm,
    time: p.time,
    date: String(p.time).slice(0, 10),
    year: Number(String(p.time).slice(0, 4)),
    region: p.region,
    id: p.eventId,
    // 由 EMSC 实时补齐的地震（快照之后）
    live: !!p.live,
    isoTime: p.isoTime,
    lastUpdate: p.lastUpdate
  }
}

function toFault(f, db, index) {
  const g = f.geometry
  const parts = g.type === 'MultiLineString' ? g.coordinates : [g.coordinates]
  let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity
  for (const part of parts) for (const [x, y] of part) {
    if (x < w) w = x
    if (x > e) e = x
    if (y < s) s = y
    if (y > n) n = y
  }
  const p = f.properties
  return {
    uid: db + ':' + (p.code || index),
    db,
    label: p.name || p.code || db + ' #' + index,
    props: p,
    parts,
    bbox: [w, s, e, n],
    feature: f
  }
}

function catalogueSpan(quakes) {
  let a = Infinity, b = -Infinity
  for (const q of quakes) {
    if (q.year < a) a = q.year
    if (q.year > b) b = q.year
  }
  return [a, b]
}

// 历史目录模式：URL 中 cat=snapshot 表示只用快照（结果可复现）；否则用快照 + EMSC 实时补齐
export function catalogueModeOf(query) {
  return query && query.cat === 'snapshot' ? 'snapshot' : 'live'
}

// 读取全部数据；baseUrl 为 public/data 的访问路径；mode 见 catalogueModeOf
export async function loadAnalysisData(baseUrl, mode = 'live') {
  const get = (file) => fetch(baseUrl + file).then(r => {
    if (!r.ok) throw new Error(file + ' ' + r.status)
    return r.json()
  })
  const [faultSets, euQuakes, regional] = await Promise.all([
    Promise.all(FAULT_FILES.map(x => get(x.file))),
    get('eu_quakes.geojson'),
    Promise.all(CASE_AREAS.map(a => get(a.file)))
  ])

  const faults = []
  faultSets.forEach((fc, i) => fc.features.forEach((f, j) => faults.push(toFault(f, FAULT_FILES[i].db, j))))

  // 欧洲目录：快照之后的地震由 EMSC 实时补齐（失败时只用快照，并记录状态）
  const catalogue = { mode, snapshotEnd: '', added: 0, checkedAt: '', error: false }
  let euFeatures = euQuakes.features
  catalogue.snapshotEnd = euFeatures.reduce((a, f) => (f.properties.time > a ? f.properties.time : a), '').slice(0, 10)
  if (mode === 'live') {
    try {
      const sup = await catalogueSupplement(euFeatures)
      euFeatures = euFeatures.concat(sup.features)
      catalogue.added = sup.features.length
      catalogue.checkedAt = sup.checkedAt
    } catch (e) {
      console.warn('EMSC supplement', e)
      catalogue.error = true
    }
  }
  const quakes = euFeatures.map(toQuake)
  const areas = CASE_AREAS.map((a, i) => {
    const qs = regional[i].features.map(toQuake)
    return { ...a, quakes: qs, grid: buildGrid(qs), span: catalogueSpan(qs) }
  })

  return {
    faults,
    efsmFaults: faults.filter(f => f.db === 'EFSM20'),
    quakes,
    grid: buildGrid(quakes),
    span: catalogueSpan(quakes),
    catalogue,
    areas
  }
}

/* ---------------- 地震统计 ---------------- */

function summarise(list) {
  if (!list.length) return { count: 0, largest: null, latest: null }
  let largest = list[0]
  let latest = list[0]
  for (const q of list) {
    if (q.mag > largest.mag) largest = q
    if (q.time > latest.time) latest = q
  }
  return { count: list.length, largest, latest }
}

// 半径 r km 内的地震（按距离排序，附带 distKm）
function quakesWithinRadius(grid, lon, lat, rKm) {
  const cand = queryGrid(grid, expandBbox([lon, lat, lon, lat], rKm))
  const out = []
  for (const q of cand) {
    const d = haversineKm(lon, lat, q.lon, q.lat)
    if (d <= rKm) out.push({ ...q, distKm: d })
  }
  return out.sort((a, b) => a.distKm - b.distKm)
}

/* ---------------- 1. 场地查询 ---------------- */

export function siteReport(data, lon, lat, { quakeRadiusKm = 50, faultRadiusKm = 25 } = {}) {
  // 最近断层（先用外包框粗筛，逐步扩大搜索范围）
  let nearest = null
  for (const r of [25, 100, 300, 1000]) {
    for (const f of data.faults) {
      const [w, s, e, n] = expandBbox(f.bbox, r)
      if (lon < w || lon > e || lat < s || lat > n) continue
      const d = distToFaultKm(lon, lat, f)
      if (!nearest || d.km < nearest.distKm) nearest = { fault: f, distKm: d.km, point: d.point }
    }
    if (nearest && nearest.distKm <= r) break
  }

  // 半径内的断层
  const nearby = []
  for (const f of data.faults) {
    const [w, s, e, n] = expandBbox(f.bbox, faultRadiusKm)
    if (lon < w || lon > e || lat < s || lat > n) continue
    const d = distToFaultKm(lon, lat, f)
    if (d.km <= faultRadiusKm) nearby.push({ fault: f, distKm: d.km, point: d.point })
  }
  nearby.sort((a, b) => a.distKm - b.distKm)

  // 欧洲目录（M ≥ 4.5）
  const quakes = quakesWithinRadius(data.grid, lon, lat, quakeRadiusKm)

  // 若位于案例区，再用区域目录（震级下限更低）
  const area = data.areas.find(a => lon >= a.bbox[0] && lon <= a.bbox[2] && lat >= a.bbox[1] && lat <= a.bbox[3])
  const local = area ? { area, quakes: quakesWithinRadius(area.grid, lon, lat, quakeRadiusKm) } : null

  return {
    lon, lat, quakeRadiusKm, faultRadiusKm,
    nearest,
    nearby,
    quakes,
    stats: summarise(quakes),
    local: local && { ...local, stats: summarise(local.quakes) }
  }
}

/* ---------------- 2. 断层活动性 ---------------- */

// 某条断层迹线 r km 内的地震
export function faultQuakes(data, fault, rKm) {
  const cand = queryGrid(data.grid, expandBbox(fault.bbox, rKm))
  const out = []
  for (const q of cand) {
    const d = distToFaultKm(q.lon, q.lat, fault)
    if (d.km <= rKm) out.push({ ...q, distKm: d.km })
  }
  return out.sort((a, b) => (a.time < b.time ? 1 : -1))
}

// 按年统计（含零值年份，便于画连续的柱状图）
export function annualCounts(quakes, [from, to]) {
  const years = []
  const counts = []
  for (let y = from; y <= to; y++) { years.push(y); counts.push(0) }
  for (const q of quakes) {
    const i = q.year - from
    if (i >= 0 && i < counts.length) counts[i]++
  }
  return { years, counts }
}

// 地区名：取断层附近地震最常见的 EMSC 地区名（EFSM20 只有编号，便于识别位置）
function regionOf(quakes) {
  const n = {}
  let best = null
  for (const q of quakes) {
    if (!q.region) continue
    n[q.region] = (n[q.region] || 0) + 1
    if (!best || n[q.region] > n[best]) best = q.region
  }
  return best
}

const regionCache = {}
export function faultRegion(data, fault) {
  if (!(fault.uid in regionCache)) regionCache[fault.uid] = regionOf(faultQuakes(data, fault, 50))
  return regionCache[fault.uid]
}

// 断层活动性排行：仅用 EFSM20（全欧统一标准），可限定在地图视野内
export function rankFaults(data, rKm, extent = null) {
  const rows = []
  for (const f of data.efsmFaults) {
    if (extent) {
      const [w, s, e, n] = f.bbox
      if (e < extent[0] || w > extent[2] || n < extent[1] || s > extent[3]) continue
    }
    const qs = faultQuakes(data, f, rKm)
    if (!qs.length) continue
    const st = summarise(qs)
    rows.push({ fault: f, count: st.count, maxMag: st.largest.mag, lastDate: st.latest.date, region: regionOf(qs) })
  }
  return rows.sort((a, b) => b.count - a.count || b.maxMag - a.maxMag)
}

/* ---------------- 情景用到的辅助函数 ---------------- */

// 页面之间共用一份数据，避免重复下载
// 页面之间共用一份数据（快照、快照 + 实时补齐各一份）
const cachedLoad = {}
export function loadAnalysisDataCached(baseUrl, mode = 'live') {
  if (!cachedLoad[mode]) cachedLoad[mode] = loadAnalysisData(baseUrl, mode).catch(e => { delete cachedLoad[mode]; throw e })
  return cachedLoad[mode]
}

// 按 EMSC 事件编号查找（先查全欧目录，再查各案例区目录）
export function findQuake(data, eventId) {
  return data.quakes.find(q => q.id === eventId) ||
    data.areas.map(a => a.quakes.find(q => q.id === eventId)).find(Boolean) || null
}

// 按断层编号查找（优先 EFSM20）
export function findFault(data, code) {
  return data.efsmFaults.find(f => f.props.code === code) ||
    data.faults.find(f => f.props.code === code) || null
}

// 断层迹线沿长度方向的中点（多段线取最长的一段）
export function traceMidpoint(fault) {
  let part = fault.parts[0]
  let best = -1
  const lenOf = p => p.slice(1).reduce((s, c, i) => s + haversineKm(p[i][0], p[i][1], c[0], c[1]), 0)
  for (const p of fault.parts) {
    const L = lenOf(p)
    if (L > best) { best = L; part = p }
  }
  let half = best / 2
  for (let i = 1; i < part.length; i++) {
    const d = haversineKm(part[i - 1][0], part[i - 1][1], part[i][0], part[i][1])
    if (d >= half) {
      const t = d > 0 ? half / d : 0
      return [part[i - 1][0] + t * (part[i][0] - part[i - 1][0]), part[i - 1][1] + t * (part[i][1] - part[i - 1][1])]
    }
    half -= d
  }
  return part[part.length - 1]
}
