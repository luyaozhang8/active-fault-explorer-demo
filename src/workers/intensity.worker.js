/*
 * 烈度网格计算（Web Worker，避免阻塞界面）
 * 输入：{ model: 'rhyp' | 'rrup', lon, lat, depthKm, mw, parts, spacingKm }
 *   parts：断层情景的迹线（[[lon, lat], ...] 的数组），R_rup 用迹线近似破裂面
 * 输出：{ bands: GeoJSON FeatureCollection, maxMMI, areaKm2: {level: km²}, ms }
 */
import { isobands } from '@turf/isobands'
import { point, featureCollection } from '@turf/helpers'
import { predictMMI, MMI_BREAKS, MMI_CLASSES, IPE_RANGE } from '../utils/ipe'
import { haversineKm, distToLineKm } from '../utils/faultAnalysis'

const KM_PER_DEG_LAT = 110.574
const KM_PER_DEG_LON_EQ = 111.32

self.onmessage = (e) => {
  const t0 = Date.now()
  const { id, model, lon, lat, depthKm, mw, parts, spacingKm = 2.5 } = e.data
  const R = IPE_RANGE.rMaxKm
  const kx = KM_PER_DEG_LON_EQ * Math.cos(lat * Math.PI / 180)
  const n = Math.ceil(R / spacingKm)

  // 水平距离：震中距 或 到断层迹线的最短距离
  const horiz = model === 'rrup'
    ? (x, y) => {
      let best = Infinity
      for (const p of parts) best = Math.min(best, distToLineKm(x, y, p).km)
      return best
    }
    : (x, y) => haversineKm(lon, lat, x, y)

  const pts = []
  const area = {}
  MMI_CLASSES.forEach(c => { area[c.level] = 0 })
  let maxMMI = -Infinity
  for (let j = -n; j <= n; j++) {
    const y = lat + (j * spacingKm) / KM_PER_DEG_LAT
    for (let i = -n; i <= n; i++) {
      const x = lon + (i * spacingKm) / kx
      const h = horiz(x, y)
      const r = Math.sqrt(h * h + depthKm * depthKm)
      let v = -1 // 超出适用距离：不参与分区
      if (r < R && haversineKm(lon, lat, x, y) < R) {
        v = predictMMI(model, mw, r).mmi
        if (v > maxMMI) maxMMI = v
        const c = MMI_CLASSES.find(k => v >= k.min && v < k.max)
        if (c) area[c.level] += spacingKm * spacingKm
      }
      pts.push(point([x, y], { mmi: v }))
    }
  }

  const bands = isobands(featureCollection(pts), MMI_BREAKS, {
    zProperty: 'mmi',
    breaksProperties: MMI_BREAKS.slice(0, -1).map((b, i) => ({ level: 5 + i }))
  })
  // 去掉空的分区
  bands.features = bands.features.filter(f => f.geometry && f.geometry.coordinates.length)

  self.postMessage({ id, bands, maxMMI, areaKm2: area, ms: Date.now() - t0, gridPoints: pts.length })
}
