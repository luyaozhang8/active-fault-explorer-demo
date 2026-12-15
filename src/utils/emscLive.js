/*
 * EMSC 实时地震（浏览器直接访问，不经过后端）
 *
 * 1. 最近地震列表：EMSC FDSN event 查询服务（format=json，返回 GeoJSON FeatureCollection；
 *    无结果时 HTTP 204；按 eventid 查询时返回单个 Feature）
 *    https://www.seismicportal.eu/fdsn-wsevent.html
 * 2. 新地震推送：EMSC WebSocket 实时服务，消息为 { action: 'create' | 'update', data: Feature }
 *    https://www.seismicportal.eu/realtime.html （CC BY 4.0）
 * 两者的 Feature.properties 字段相同：unid, time, lat, lon, depth, mag, magtype, flynn_region,
 * auth, evtype, lastupdate（已用实际响应核对）
 *
 * 只保留研究区（欧洲及周边，与城镇、人口数据范围一致）内的天然地震（evtype = 'ke'）
 */

const FDSN = 'https://www.seismicportal.eu/fdsnws/event/1/query'
const WS_URL = 'wss://www.seismicportal.eu/standing_order/websocket'
export const LIVE_BBOX = [-25, 34, 45, 72] // 与 towns.json、GHS-POP 范围一致

// "SICILY, ITALY" → "Sicily, Italy"
function titleCase(s) {
  return String(s || '').toLowerCase().replace(/(^|[\s,(/-])([a-z])/g, (m, a, b) => a + b.toUpperCase())
}

export function parseFeature(f) {
  const p = f && f.properties
  if (!p) return null
  return {
    id: p.unid || f.id,
    time: p.time,
    lon: Number(p.lon),
    lat: Number(p.lat),
    depthKm: Number(p.depth),
    mag: Number(p.mag),
    magType: p.magtype || '',
    region: titleCase(p.flynn_region),
    auth: p.auth || '',
    evtype: p.evtype || '',
    lastUpdate: p.lastupdate || ''
  }
}

export function inLiveArea(e) {
  const [w, s, east, n] = LIVE_BBOX
  return e.lon >= w && e.lon <= east && e.lat >= s && e.lat <= n
}

function keep(e, minMag) {
  return e && isFinite(e.lon) && isFinite(e.lat) && isFinite(e.mag) &&
    (!e.evtype || e.evtype === 'ke') && e.mag >= minMag && inLiveArea(e)
}

// 最近 days 天、震级 ≥ minMag 的地震，按时间倒序
export async function fetchRecent({ days = 30, minMag = 4.5 } = {}) {
  const start = new Date(Date.now() - days * 86400e3).toISOString().slice(0, 19)
  const [w, s, e, n] = LIVE_BBOX
  const q = new URLSearchParams({
    format: 'json', start, minmag: String(minMag), orderby: 'time', limit: '500',
    minlat: String(s), maxlat: String(n), minlon: String(w), maxlon: String(e)
  })
  const r = await fetch(FDSN + '?' + q)
  if (r.status === 204) return []
  if (!r.ok) throw new Error('EMSC ' + r.status)
  const d = await r.json()
  return (d.features || []).map(parseFeature).filter(x => keep(x, minMag))
}

// 单个地震的最新参数（速报参数可能修订）
export async function fetchEvent(id) {
  const r = await fetch(FDSN + '?' + new URLSearchParams({ format: 'json', eventid: id }))
  if (r.status === 204) return null
  if (!r.ok) throw new Error('EMSC ' + r.status)
  const d = await r.json()
  return parseFeature(d.type === 'FeatureCollection' ? (d.features || [])[0] : d)
}

/*
 * 订阅新地震推送。onEvent(event, action) 只收到研究区内、震级 ≥ minMag 的地震；
 * onStatus('connecting' | 'live' | 'offline')。断线后自动重连（5 s 起，最长 60 s）。
 * 返回取消订阅的函数。
 */
export function subscribeLive({ minMag = 4.5, onEvent, onStatus = () => {} }) {
  let ws = null
  let stopped = false
  let delay = 5000
  let timer = null

  const connect = () => {
    if (stopped) return
    onStatus('connecting')
    try {
      ws = new WebSocket(WS_URL)
    } catch (e) {
      retry()
      return
    }
    ws.onopen = () => { delay = 5000; onStatus('live') }
    ws.onmessage = msg => {
      try {
        const m = JSON.parse(msg.data)
        const e = parseFeature(m.data)
        if (keep(e, minMag)) onEvent(e, m.action)
      } catch (err) {
        console.warn('EMSC message', err)
      }
    }
    ws.onclose = () => { ws = null; if (!stopped) retry() }
    ws.onerror = () => { if (ws) ws.close() }
  }
  const retry = () => {
    onStatus('offline')
    clearTimeout(timer)
    timer = setTimeout(connect, delay)
    delay = Math.min(60000, delay * 2)
  }

  connect()
  return () => {
    stopped = true
    clearTimeout(timer)
    if (ws) ws.close()
  }
}

// 实时地震 → 情景 URL 参数（参数写入 URL，刷新与分享时不依赖实时服务）
export function liveQuery(e) {
  return {
    src: 'emsc', id: e.id, lon: String(e.lon), lat: String(e.lat), depth: String(e.depthKm),
    mag: String(e.mag), mt: e.magType || undefined, t: e.time, region: e.region || undefined,
    upd: e.lastUpdate || undefined
  }
}

/* ---------------- 历史目录的实时补齐 ---------------- */

// "2026-11-24 15:39:45 UTC" → "2026-11-24T15:39:45Z"
function snapshotTimeToIso(t) {
  return String(t).replace(' UTC', 'Z').replace(' ', 'T')
}

// 实时地震 → 与 eu_quakes.geojson（scripts/build_data.py）相同格式的要素，另加 live / lastUpdate / isoTime
export function toCatalogueFeature(e) {
  return {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [e.lon, e.lat] },
    properties: {
      time: String(e.time).replace('T', ' ').slice(0, 19) + ' UTC',
      mag: e.mag, magType: e.magType, depthKm: e.depthKm, region: e.region, eventId: e.id, source: 'EMSC',
      live: true, lastUpdate: e.lastUpdate, isoTime: e.time
    }
  }
}

const supplementCache = {}

/*
 * 欧洲目录快照（M ≥ 4.5，范围同 LIVE_BBOX）之后的新地震。
 * 从快照中最晚一次地震的时刻起查询 EMSC，去掉快照中已有的事件编号。
 * 返回 { features, snapshotEnd, checkedAt }；同一快照只查询一次（页面之间共用）。
 */
export function catalogueSupplement(snapshotFeatures, { minMag = 4.5, timeoutMs = 6000 } = {}) {
  let last = ''
  const ids = new Set()
  for (const f of snapshotFeatures) {
    const t = f.properties.time
    if (t > last) last = t
    ids.add(f.properties.eventId)
  }
  const startIso = snapshotTimeToIso(last)
  if (!supplementCache[startIso]) {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), timeoutMs)
    const [w, s, e, n] = LIVE_BBOX
    const q = new URLSearchParams({
      format: 'json', start: startIso.replace('Z', ''), minmag: String(minMag), orderby: 'time', limit: '1000',
      minlat: String(s), maxlat: String(n), minlon: String(w), maxlon: String(e)
    })
    supplementCache[startIso] = fetch(FDSN + '?' + q, { signal: ctrl.signal })
      .then(async r => {
        if (r.status === 204) return []
        if (!r.ok) throw new Error('EMSC ' + r.status)
        const d = await r.json()
        return (d.features || []).map(parseFeature).filter(x => keep(x, minMag))
      })
      .then(list => ({
        features: list.filter(x => !ids.has(x.id)).map(toCatalogueFeature),
        snapshotEnd: last.slice(0, 10),
        checkedAt: new Date().toISOString()
      }))
      .catch(err => { delete supplementCache[startIso]; throw err })
      .finally(() => clearTimeout(timer))
  }
  return supplementCache[startIso]
}
