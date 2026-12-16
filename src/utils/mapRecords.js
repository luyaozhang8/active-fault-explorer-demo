/*
 * 制图记录：每次“开始制图”成功或失败都记一条，保存在本浏览器的 localStorage（演示版没有后端）。
 * 记录里保存当时的 URL 参数，“重新出图”用同样的参数重新生成 A4 版面；缩略图为约 320 px 宽的 JPEG。
 *
 * 字段：id, routeId（成果图类型的路由名）, status（'done' | 'failed'）, title, bbox（[W, S, E, N]，度）,
 *       org, author, mapDate, createdAt（ISO 时间）, query（生成时的 URL 参数）, thumb（dataURL，可为空）
 */

const KEY = 'afe.mapRecords.v1'
const MAX = 30

function read() {
  try {
    const list = JSON.parse(window.localStorage.getItem(KEY) || '[]')
    return Array.isArray(list) ? list : []
  } catch (e) {
    return []
  }
}

function write(list) {
  // 超出存储配额时，从最旧的记录开始去掉缩略图，再不行就删掉最旧的记录
  let l = list.slice(0, MAX)
  for (let i = 0; i < 2 * MAX; i++) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(l))
      return true
    } catch (e) {
      const j = l.map(r => !!r.thumb).lastIndexOf(true)
      if (j > 0) l[j] = { ...l[j], thumb: '' }
      else if (l.length > 1) l = l.slice(0, -1)
      else return false
    }
  }
  return false
}

export function listRecords(routeId) {
  const list = read()
  return routeId ? list.filter(r => r.routeId === routeId) : list
}

export function addRecord(rec) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
  const r = { id, createdAt: new Date().toISOString(), ...rec }
  write([r].concat(read()))
  return r
}

export function removeRecord(id) {
  write(read().filter(r => r.id !== id))
}

export function clearRecords(routeId) {
  write(routeId ? read().filter(r => r.routeId !== routeId) : [])
}

// 版面画布 → 缩略图
export function thumbnailOf(canvas, width = 320) {
  try {
    const c = document.createElement('canvas')
    c.width = width
    c.height = Math.round(canvas.height * width / canvas.width)
    c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', 0.72)
  } catch (e) {
    return ''
  }
}
