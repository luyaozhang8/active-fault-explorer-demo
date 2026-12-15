/*
 * 专题图版面：A4 横版（297 × 210 mm），300 dpi → 3508 × 2480 像素
 *
 * 主图与概览图用离屏 OpenLayers 地图渲染：等待 rendercomplete 后把各图层 canvas 合成
 * （做法同 OpenLayers 官方 “export-map / export-pdf” 示例），再在版面 canvas 上绘制其余要素。
 * 底图瓦片（Esri）需带 CORS 头，否则 canvas 被污染无法导出。
 */
import Map from 'ol/Map'
import View from 'ol/View'
import { getPointResolution, toLonLat } from 'ol/proj'
import { getCenter } from 'ol/extent'

export const DPI = 300
export const PAGE_MM = [297, 210]
const PX_PER_MM = DPI / 25.4
const PT = DPI / 72 // 1 pt 对应的像素
const CSS_DPI = 96
const PIXEL_RATIO = DPI / CSS_DPI // 离屏地图的像素比：样式中的线宽、字号按 CSS 像素定义，导出时等比放大

const mm = v => v * PX_PER_MM
const FONT = '"Segoe UI", "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
const C = {
  ink: '#1d2733',
  muted: '#5b6672',
  rule: '#c9d0d8',
  accent: '#1F60A7',
  panel: '#f5f7fa'
}

/* ---------------- 离屏地图渲染 ---------------- */

// 渲染一幅地图：layers 为全新的图层实例（可共享数据源），extent 为 EPSG:3857 范围
export function renderMap({ layers, extent, widthMm, heightMm, timeoutMs = 25000 }) {
  const cssW = Math.round(widthMm / 25.4 * CSS_DPI)
  const cssH = Math.round(heightMm / 25.4 * CSS_DPI)
  const div = document.createElement('div')
  div.style.cssText = `position:fixed;left:-20000px;top:0;width:${cssW}px;height:${cssH}px;`
  document.body.appendChild(div)
  const view = new View({ projection: 'EPSG:3857' })
  const map = new Map({ target: div, layers, view, controls: [], interactions: [], pixelRatio: PIXEL_RATIO })
  view.fit(extent, { size: [cssW, cssH], padding: [0, 0, 0, 0] })
  return new Promise((resolve, reject) => {
    const cleanup = () => { map.setTarget(null); div.remove() }
    const timer = setTimeout(() => { cleanup(); reject(new Error('render timeout')) }, timeoutMs)
    map.once('rendercomplete', () => {
      clearTimeout(timer)
      try {
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(cssW * PIXEL_RATIO)
        canvas.height = Math.round(cssH * PIXEL_RATIO)
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        div.querySelectorAll('.ol-layer canvas, canvas.ol-layer').forEach(c => {
          if (!c.width) return
          const opacity = c.parentNode.style.opacity || c.style.opacity
          ctx.globalAlpha = opacity === '' ? 1 : Number(opacity)
          let m
          const tr = c.style.transform
          if (tr) {
            m = tr.match(/^matrix\(([^(]*)\)$/)[1].split(',').map(Number)
          } else {
            m = [parseFloat(c.style.width) / c.width, 0, 0, parseFloat(c.style.height) / c.height, 0, 0]
          }
          // 图层 canvas 坐标 → CSS 像素 → 导出像素
          ctx.setTransform(m[0] * PIXEL_RATIO, m[1] * PIXEL_RATIO, m[2] * PIXEL_RATIO, m[3] * PIXEL_RATIO, m[4] * PIXEL_RATIO, m[5] * PIXEL_RATIO)
          ctx.drawImage(c, 0, 0)
        })
        ctx.globalAlpha = 1
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        const info = {
          extent: view.calculateExtent([cssW, cssH]),
          resolution: view.getResolution(),
          center: view.getCenter(),
          cssW, cssH
        }
        cleanup()
        resolve({ canvas, info })
      } catch (e) {
        cleanup()
        reject(e)
      }
    })
    map.renderSync()
  })
}

/* ---------------- 版面绘制工具 ---------------- */

function font(ctx, pt, weight = 400) {
  ctx.font = `${weight} ${Math.round(pt * PT)}px ${FONT}`
}

// 自动换行文本，返回占用的高度（像素）
function wrapText(ctx, text, x, y, maxW, lineH, maxLines = 99) {
  // 中日韩字符逐字断行，拉丁文按单词断行（适用于中英混排）
  const words = text.match(/[\u3000-\u9fff\uff00-\uffef]|[^\s\u3000-\u9fff\uff00-\uffef]+|\s+/g) || []
  let line = ''
  let n = 0
  for (const w of words) {
    const test = line + w
    if (ctx.measureText(test).width > maxW && line.trim()) {
      ctx.fillText(line.trim(), x, y + n * lineH)
      n++
      if (n >= maxLines) return n * lineH
      line = w.trimStart()
    } else {
      line = test
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, y + n * lineH)
    n++
  }
  return n * lineH
}

// 比例尺长度：1/2/5 × 10^n
function niceLength(maxM) {
  const p = Math.pow(10, Math.floor(Math.log10(maxM)))
  for (const f of [5, 2, 1]) if (f * p <= maxM) return f * p
  return p
}

function niceStep(span, target) {
  const raw = span / target
  const p = Math.pow(10, Math.floor(Math.log10(raw)))
  for (const f of [1, 2, 2.5, 5, 10]) if (f * p >= raw) return f * p
  return 10 * p
}

function fmtDeg(v, pos, neg, step) {
  // 小数位数取决于步长（0.25° → 两位）
  const d = Math.min(2, (String(Number(step.toFixed(6))).split('.')[1] || '').length)
  return Math.abs(v).toFixed(d) + '°' + (v >= 0 ? pos : neg)
}

// 主图坐标刻度（经纬度，Web Mercator 下经线为竖直线、纬线为水平线）
function drawGraticuleTicks(ctx, info, x0, y0, w, h) {
  const [minx, miny, maxx, maxy] = info.extent
  const sw = toLonLat([minx, miny])
  const ne = toLonLat([maxx, maxy])
  const toX = lon => x0 + (lon - sw[0]) / (ne[0] - sw[0]) * w
  // 纬度 → y：先转墨卡托 y 再线性插值
  const mercY = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))
  const toY = lat => y0 + h - (mercY(lat) - mercY(sw[1])) / (mercY(ne[1]) - mercY(sw[1])) * h
  const stepLon = niceStep(ne[0] - sw[0], 5)
  const stepLat = niceStep(ne[1] - sw[1], 4)
  ctx.strokeStyle = C.ink
  ctx.fillStyle = C.ink
  ctx.lineWidth = mm(0.2)
  font(ctx, 6.5)
  const tick = mm(1.6)
  ctx.textAlign = 'center'
  for (let lon = Math.ceil(sw[0] / stepLon) * stepLon; lon <= ne[0] + 1e-9; lon += stepLon) {
    const x = toX(lon)
    if (x < x0 + mm(4) || x > x0 + w - mm(4)) continue
    ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 - tick); ctx.moveTo(x, y0 + h); ctx.lineTo(x, y0 + h + tick); ctx.stroke()
    ctx.textBaseline = 'bottom'
    ctx.fillText(fmtDeg(lon, 'E', 'W', stepLon), x, y0 - tick - mm(0.4))
  }
  ctx.save()
  for (let lat = Math.ceil(sw[1] / stepLat) * stepLat; lat <= ne[1] + 1e-9; lat += stepLat) {
    const y = toY(lat)
    if (y < y0 + mm(4) || y > y0 + h - mm(4)) continue
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 - tick, y); ctx.moveTo(x0 + w, y); ctx.lineTo(x0 + w + tick, y); ctx.stroke()
    ctx.save()
    ctx.translate(x0 - tick - mm(0.6), y)
    ctx.rotate(-Math.PI / 2)
    ctx.textBaseline = 'bottom'
    ctx.fillText(fmtDeg(lat, 'N', 'S', stepLat), 0, 0)
    ctx.restore()
  }
  ctx.restore()
}

function drawScaleBar(ctx, info, x, y, label) {
  // 地图中心处每个导出像素对应的地面距离（米）
  const mPerCss = getPointResolution('EPSG:3857', info.resolution, info.center, 'm')
  const mPerPx = mPerCss / PIXEL_RATIO
  const len = niceLength(mm(40) * mPerPx)
  const px = len / mPerPx
  const h = mm(1.4)
  const pad = mm(2)
  font(ctx, 6.5)
  const unit = len >= 1000 ? len / 1000 + ' km' : len + ' m'
  ctx.fillStyle = 'rgba(255,255,255,0.88)'
  ctx.fillRect(x - pad, y - mm(6.5), px + 2 * pad + mm(8), mm(10.5))
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#ffffff' : C.ink
    ctx.fillRect(x + i * px / 4, y, px / 4, h)
  }
  ctx.strokeStyle = C.ink
  ctx.lineWidth = mm(0.2)
  ctx.strokeRect(x, y, px, h)
  ctx.fillStyle = C.ink
  ctx.textAlign = 'center'
  ctx.textBaseline = 'bottom'
  ctx.fillText('0', x, y - mm(0.6))
  ctx.fillText(len >= 1000 ? String(len / 2000) : String(len / 2), x + px / 2, y - mm(0.6))
  ctx.textAlign = 'left'
  ctx.fillText(unit, x + px - ctx.measureText(String(len >= 1000 ? len / 1000 : len)).width / 2, y - mm(0.6))
  font(ctx, 5.5)
  ctx.fillStyle = C.muted
  ctx.textBaseline = 'top'
  ctx.textAlign = 'left'
  ctx.fillText(label, x, y + h + mm(0.8))
}

function drawNorthArrow(ctx, cx, cy, size) {
  ctx.fillStyle = 'rgba(255,255,255,0.88)'
  ctx.beginPath()
  ctx.arc(cx, cy + size * 0.1, size * 0.85, 0, 2 * Math.PI)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(cx, cy - size * 0.55)
  ctx.lineTo(cx + size * 0.28, cy + size * 0.45)
  ctx.lineTo(cx, cy + size * 0.25)
  ctx.closePath()
  ctx.fillStyle = C.ink
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(cx, cy - size * 0.55)
  ctx.lineTo(cx - size * 0.28, cy + size * 0.45)
  ctx.lineTo(cx, cy + size * 0.25)
  ctx.closePath()
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.strokeStyle = C.ink
  ctx.lineWidth = mm(0.25)
  ctx.stroke()
  font(ctx, 8, 700)
  ctx.fillStyle = C.ink
  ctx.textAlign = 'center'
  ctx.textBaseline = 'bottom'
  ctx.fillText('N', cx, cy - size * 0.58)
}

// 图例符号
function drawSymbol(ctx, s, x, y, w, h) {
  const cy = y + h / 2
  ctx.save()
  if (s.type === 'fill') {
    ctx.globalAlpha = s.opacity == null ? 1 : s.opacity
    ctx.fillStyle = s.color
    ctx.fillRect(x, y, w, h)
    ctx.globalAlpha = 1
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'
    ctx.lineWidth = mm(0.15)
    ctx.strokeRect(x, y, w, h)
  } else if (s.type === 'line') {
    if (s.halo) { ctx.strokeStyle = '#fff'; ctx.lineWidth = mm(s.width + 0.6); ctx.beginPath(); ctx.moveTo(x, cy); ctx.lineTo(x + w, cy); ctx.stroke() }
    ctx.strokeStyle = s.color
    ctx.lineWidth = mm(s.width || 0.5)
    if (s.dash) ctx.setLineDash(s.dash.map(mm))
    ctx.beginPath(); ctx.moveTo(x, cy); ctx.lineTo(x + w, cy); ctx.stroke()
  } else if (s.type === 'ring') {
    ctx.strokeStyle = s.color
    ctx.fillStyle = s.fill || 'transparent'
    ctx.lineWidth = mm(0.35)
    ctx.setLineDash([mm(1), mm(0.7)])
    ctx.beginPath(); ctx.arc(x + w / 2, cy, h * 0.55, 0, 2 * Math.PI); ctx.fill(); ctx.stroke()
  } else if (s.type === 'dot') {
    ctx.fillStyle = s.color
    ctx.strokeStyle = s.stroke || '#fff'
    ctx.lineWidth = mm(0.25)
    ctx.beginPath(); ctx.arc(x + w / 2, cy, mm(s.r || 1), 0, 2 * Math.PI); ctx.fill(); ctx.stroke()
  } else if (s.type === 'star') {
    const r = h * 0.6
    ctx.beginPath()
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5
      const rr = i % 2 ? r * 0.45 : r
      ctx.lineTo(x + w / 2 + rr * Math.cos(a), cy + rr * Math.sin(a))
    }
    ctx.closePath()
    ctx.fillStyle = s.color
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = mm(0.2)
    ctx.stroke()
  }
  ctx.restore()
}

// 右侧面板中的分节标题
function sectionTitle(ctx, text, x, y, w) {
  font(ctx, 7.5, 700)
  ctx.fillStyle = C.accent
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(text.toUpperCase ? text : text, x, y)
  ctx.strokeStyle = C.rule
  ctx.lineWidth = mm(0.2)
  ctx.beginPath(); ctx.moveTo(x, y + mm(4)); ctx.lineTo(x + w, y + mm(4)); ctx.stroke()
  return mm(5.5)
}

/*
 * 组装整页版面
 * opts: {
 *   title, subtitle,
 *   main: { canvas, info }, overview?: { canvas, info, box: [x0,y0,x1,y1] in overview px },
 *   legend: { title, items: [{ symbol, label }] , note? },
 *   labels: { legend, overview, crs, crsText, sources, disclaimer, mapInfo, scaleNote, date, org, author, generated },
 *   sources: [string], disclaimer, info: { date, org, author }
 * }
 */
export function composeLayout(o) {
  const W = mm(PAGE_MM[0])
  const H = mm(PAGE_MM[1])
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(W)
  canvas.height = Math.round(H)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, W, H)

  const M = mm(10)
  const mapX = M + mm(4) // 左侧留出纬度刻度
  const mapY = mm(29)
  const mapW = mm(o.mapWidthMm)
  const mapH = mm(o.mapHeightMm)
  const panelX = mapX + mapW + mm(7)
  const panelW = W - M - panelX

  // ---- 标题区 ----
  ctx.fillStyle = C.accent
  ctx.fillRect(M, M, mm(2.2), mm(13))
  font(ctx, 17, 700)
  ctx.fillStyle = C.ink
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(o.title, M + mm(5), M - mm(0.5), W - 2 * M - mm(5))
  font(ctx, 9)
  ctx.fillStyle = C.muted
  ctx.fillText(o.subtitle, M + mm(5), M + mm(8.3), W - 2 * M - mm(5))

  // ---- 主图 ----
  ctx.drawImage(o.main.canvas, mapX, mapY, mapW, mapH)
  ctx.strokeStyle = C.ink
  ctx.lineWidth = mm(0.35)
  ctx.strokeRect(mapX, mapY, mapW, mapH)
  drawGraticuleTicks(ctx, o.main.info, mapX, mapY, mapW, mapH)
  drawNorthArrow(ctx, mapX + mapW - mm(9), mapY + mm(10), mm(9))
  drawScaleBar(ctx, o.main.info, mapX + mm(5), mapY + mapH - mm(8), o.labels.scaleNote)

  // ---- 右侧面板 ----
  let y = mapY
  if (o.overview) {
    y += sectionTitle(ctx, o.labels.overview, panelX, y, panelW)
    const ovH = panelW * o.overview.canvas.height / o.overview.canvas.width
    ctx.drawImage(o.overview.canvas, panelX, y, panelW, ovH)
    // 主图范围
    const [bx0, by0, bx1, by1] = o.overview.box
    const sx = panelW / o.overview.canvas.width
    ctx.strokeStyle = '#d7191c'
    ctx.lineWidth = mm(0.5)
    ctx.strokeRect(panelX + bx0 * sx, y + by0 * sx, Math.max(mm(1.2), (bx1 - bx0) * sx), Math.max(mm(1.2), (by1 - by0) * sx))
    ctx.strokeStyle = C.rule
    ctx.lineWidth = mm(0.25)
    ctx.strokeRect(panelX, y, panelW, ovH)
    y += ovH + mm(5)
  }

  // 图例
  y += sectionTitle(ctx, o.labels.legend, panelX, y, panelW)
  if (o.legend.title) {
    font(ctx, 7, 600)
    ctx.fillStyle = C.ink
    y += wrapText(ctx, o.legend.title, panelX, y, panelW, mm(3.4)) + mm(1)
  }
  const symW = mm(7)
  const symH = mm(3.4)
  const rowH = mm(4.2)
  font(ctx, 6.8)
  for (const it of o.legend.items) {
    if (it.heading) {
      font(ctx, 7, 600)
      ctx.fillStyle = C.ink
      ctx.textBaseline = 'top'
      y += mm(1)
      y += wrapText(ctx, it.heading, panelX, y, panelW, mm(3.4)) + mm(0.6)
      font(ctx, 6.8)
      continue
    }
    drawSymbol(ctx, it.symbol, panelX, y + (rowH - symH) / 2 - mm(0.3), symW, symH)
    ctx.fillStyle = C.ink
    ctx.textBaseline = 'top'
    const used = wrapText(ctx, it.label, panelX + symW + mm(2.5), y + mm(0.3), panelW - symW - mm(2.5), mm(3.2), 2)
    y += Math.max(rowH, used + mm(1.2))
  }
  if (o.legend.note) {
    font(ctx, 6)
    ctx.fillStyle = C.muted
    y += mm(1)
    y += wrapText(ctx, o.legend.note, panelX, y, panelW, mm(2.9)) + mm(1)
  }

  // 底部信息块：自下而上排布，保证与图框底边对齐
  const bottom = mapY + mapH
  const blocks = []
  const measure = (text, pt, lh) => {
    font(ctx, pt)
    const fake = { fillText() {}, measureText: t => ctx.measureText(t) }
    return wrapText(fake, text, 0, 0, panelW, lh)
  }
  // 数据来源与许可
  blocks.push({ title: o.labels.sources, lines: o.sources, pt: 6, lh: mm(2.8) })
  let need = 0
  blocks.forEach(b => {
    b.h = mm(5.5) + (b.lines ? b.lines.reduce((s, l) => s + measure(l, b.pt, b.lh) + mm(0.6), 0) : measure(b.text, b.pt, b.lh)) + mm(3)
    need += b.h
  })
  let by = Math.max(y + mm(3), bottom - need)
  blocks.forEach(b => {
    by += sectionTitle(ctx, b.title, panelX, by, panelW)
    font(ctx, b.pt)
    ctx.fillStyle = C.muted
    ctx.textBaseline = 'top'
    if (b.lines) {
      b.lines.forEach(l => { by += wrapText(ctx, l, panelX, by, panelW, b.lh) + mm(0.6) })
    } else {
      by += wrapText(ctx, b.text, panelX, by, panelW, b.lh)
    }
    by += mm(3)
  })

  // 坐标参考系（图框正下方）
  font(ctx, 6)
  ctx.fillStyle = C.muted
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(`${o.labels.crs}: ${o.labels.crsText}`, mapX, bottom + mm(1.4), mapW)

  // ---- 页脚：免责声明 + 制图信息 ----
  const fy = bottom + mm(6.5)
  ctx.strokeStyle = C.rule
  ctx.lineWidth = mm(0.25)
  ctx.beginPath(); ctx.moveTo(M, fy - mm(2)); ctx.lineTo(W - M, fy - mm(2)); ctx.stroke()
  // 免责声明（左）
  const discW = mapW + mm(4) - mm(6)
  ctx.fillStyle = '#fff8e6'
  ctx.fillRect(M, fy, discW, mm(10))
  ctx.fillStyle = '#e0a800'
  ctx.fillRect(M, fy, mm(1), mm(10))
  font(ctx, 6.8, 700)
  ctx.fillStyle = '#6b5a2b'
  ctx.textBaseline = 'top'
  ctx.fillText(o.labels.disclaimer, M + mm(3), fy + mm(1.3))
  font(ctx, 6.5)
  wrapText(ctx, o.disclaimer, M + mm(3), fy + mm(4.6), discW - mm(5), mm(2.9), 2)
  // 制图信息（右）
  font(ctx, 6.5)
  ctx.fillStyle = C.ink
  const rows = [
    [o.labels.date, o.info.date],
    [o.labels.org, o.info.org],
    [o.labels.author, o.info.author]
  ]
  let ry = fy + mm(0.5)
  rows.forEach(([k, v]) => {
    font(ctx, 6.5, 600)
    ctx.fillStyle = C.muted
    ctx.fillText(k, panelX, ry)
    const kw = Math.max(mm(18), ctx.measureText(k).width + mm(2))
    font(ctx, 6.5)
    ctx.fillStyle = C.ink
    ctx.fillText(v || '—', panelX + kw, ry, panelW - kw)
    ry += mm(3.2)
  })
  font(ctx, 5.5)
  ctx.fillStyle = C.muted
  ctx.fillText(o.labels.generated, panelX, ry + mm(0.2), panelW)

  return canvas
}

/* ---------------- 导出 ---------------- */

// 为 PNG 写入 pHYs 块（300 dpi），便于打印时按实际尺寸输出
const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()
function crc32(bytes) {
  let c = 0xffffffff
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
async function withDpi(blob, dpi) {
  const buf = new Uint8Array(await blob.arrayBuffer())
  const ppm = Math.round(dpi / 0.0254)
  const chunk = new Uint8Array(21)
  const dv = new DataView(chunk.buffer)
  dv.setUint32(0, 9)
  chunk.set([0x70, 0x48, 0x59, 0x73], 4) // "pHYs"
  dv.setUint32(8, ppm)
  dv.setUint32(12, ppm)
  chunk[16] = 1 // 单位：米
  dv.setUint32(17, crc32(chunk.subarray(4, 17)))
  const at = 8 + 25 // PNG 签名 + IHDR 块
  const out = new Uint8Array(buf.length + chunk.length)
  out.set(buf.subarray(0, at), 0)
  out.set(chunk, at)
  out.set(buf.subarray(at), at + chunk.length)
  return new Blob([out], { type: 'image/png' })
}

function download(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

export async function exportPng(canvas, name) {
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
  download(await withDpi(blob, DPI), name)
}

export async function exportPdf(canvas, name, meta = {}) {
  const { jsPDF } = await import(/* webpackChunkName: "jspdf" */ 'jspdf')
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true })
  doc.setProperties({ title: meta.title || name, creator: 'Urban Active Fault DB — Demo' })
  doc.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, PAGE_MM[0], PAGE_MM[1])
  download(doc.output('blob'), name)
}

export { getCenter }
