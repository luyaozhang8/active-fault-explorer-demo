/*
 * 烈度网格计算的调用封装：共用一个 Web Worker，按请求编号返回 Promise
 */
import { modelOf } from './scenario'

let worker = null
let seq = 0
const pending = new Map()

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL('../workers/intensity.worker.js', import.meta.url))
    worker.onmessage = e => {
      const p = pending.get(e.data.id)
      if (!p) return
      pending.delete(e.data.id)
      p.resolve(e.data)
    }
    worker.onerror = e => {
      pending.forEach(p => p.reject(e))
      pending.clear()
    }
  }
  return worker
}

// 返回 { bands, maxMMI, areaKm2, ms, gridPoints }
export function computeIntensity(s, spacingKm = 2.5) {
  const id = ++seq
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject })
    getWorker().postMessage({
      id,
      model: modelOf(s),
      lon: s.lon, lat: s.lat, depthKm: s.depthKm, mw: s.mw,
      parts: modelOf(s) === 'rrup' ? s.parts : null,
      spacingKm
    })
  })
}
