<!-- 地震情景：真实地震（EMSC）或断层情景，按 Allen et al. (2012) 预测烈度分区 -->
<template>
  <div class="sn-page">
    <AnalysisHeader active="scenario"></AnalysisHeader>
    <div class="sn-body">
      <aside class="sn-panel">
        <div v-if="loading" class="state"><i class="el-icon-loading"></i> {{ $t('site.loading') }}</div>
        <div v-else-if="loadError" class="state error">{{ $t('site.loadError') }}</div>

        <!-- 未指定情景：给出入口说明和示例 -->
        <template v-else-if="!scenario">
          <h2>{{ $t('scenario.title') }}</h2>
          <p class="lead">{{ notFound ? $t('scenario.notFound') : $t('scenario.empty') }}</p>
          <div class="starters">
            <el-button size="small" @click="open({ src: 'emsc', id: NORCIA_ID })">{{ $t('scenario.exampleQuake') }}</el-button>
            <el-button size="small" @click="open({ src: 'fault', fault: 'ITCF00Q' })">{{ $t('scenario.exampleFault') }}</el-button>
          </div>
        </template>

        <template v-else>
          <div class="kind" :class="scenario.source">
            {{ scenario.source === 'fault' ? $t('scenario.hypothetical') : $t('scenario.real') }}
          </div>
          <h2>{{ scenario.name }}</h2>

          <!-- 参数 -->
          <section class="params">
            <div class="row">
              <span>{{ $t('scenario.magnitude') }}</span>
              <span v-if="scenario.source === 'emsc'">
                <b>{{ scenario.mw.toFixed(1) }}</b> <span class="muted">({{ scenario.magType || 'M' }})</span>
              </span>
              <el-input-number v-else v-model="mwInput" :min="3" :max="9" :step="0.1" :precision="2" size="mini"
                controls-position="right" @change="onParamChange"></el-input-number>
            </div>
            <el-slider v-if="scenario.source === 'fault'" v-model="mwInput" :min="5" :max="7.9" :step="0.01"
              :show-tooltip="false" @change="onParamChange"></el-slider>
            <div class="row">
              <span>{{ $t('scenario.depth') }}</span>
              <span v-if="scenario.source === 'emsc'"><b>{{ scenario.depthKm }}</b> km</span>
              <span v-else>
                <el-input-number v-model="depthInput" :min="1" :max="40" :step="1" size="mini"
                  controls-position="right" @change="onParamChange"></el-input-number> km
              </span>
            </div>
            <div class="row">
              <span>{{ $t('scenario.epicentre') }}</span>
              <span>{{ scenario.lat.toFixed(3) }}, {{ scenario.lon.toFixed(3) }}</span>
            </div>
            <div v-if="scenario.timeUtc" class="row">
              <span>{{ $t('scenario.time') }}</span>
              <span>{{ scenario.timeUtc }}</span>
            </div>
            <div class="row">
              <span>{{ $t('scenario.model') }}</span>
              <span>{{ scenario.source === 'fault' ? $t('scenario.modelRrup') : $t('scenario.modelRhyp') }}</span>
            </div>
            <p v-if="magTypeNote" class="note">{{ magTypeNote }}</p>
            <p v-if="scenario.source === 'fault'" class="note">{{ faultNote }}</p>
          </section>

          <!-- 结果 -->
          <section v-if="!inRange" class="warn">
            {{ $t('scenario.outOfRange', { mw: fmtMw(scenario.mw), min: '5.0', max: '7.9' }) }}
          </section>
          <section v-else-if="computing" class="state"><i class="el-icon-loading"></i> {{ $t('scenario.computing') }}</section>
          <section v-else-if="result" class="result">
            <div class="max">
              <span class="muted">{{ $t('scenario.maxMMI') }}</span>
              <span class="mmi-badge" :style="{ background: colorOf(result.maxMMI) }">{{ roman(result.maxMMI) }}</span>
              <span class="muted small">MMI {{ result.maxMMI.toFixed(1) }}</span>
            </div>
            <table class="bands">
              <thead>
                <tr><th>MMI</th><th>{{ $t('scenario.shaking') }}</th><th class="num">{{ $t('scenario.area') }}</th></tr>
              </thead>
              <tbody>
                <tr v-for="c in classes" :key="c.level">
                  <td><span class="sw" :style="{ background: c.color }"></span>{{ c.roman }}</td>
                  <td>{{ $t('scenario.mmi.' + c.key) }}</td>
                  <td class="num">{{ fmtArea(result.areaKm2[c.level]) }}</td>
                </tr>
              </tbody>
            </table>
            <p class="muted small">{{ $t('scenario.mmiSource') }}</p>
            <p class="note">{{ $t('scenario.sigma', { s: sigmaText }) }}</p>
            <p class="muted small">{{ $t('scenario.gridInfo', { n: result.gridPoints.toLocaleString(), ms: result.ms }) }}</p>
          </section>

          <el-button size="mini" icon="el-icon-link" @click="copyLink">{{ copied ? $t('scenario.copied') : $t('scenario.copyLink') }}</el-button>

          <div class="disclaimer">
            <b>{{ $t('scenario.disclaimerTitle') }}</b>
            <p>{{ $t('scenario.disclaimer') }}</p>
            <ul>
              <li>{{ $t('scenario.limits.site') }}</li>
              <li>{{ $t('scenario.limits.trace') }}</li>
              <li>{{ $t('scenario.limits.magType') }}</li>
            </ul>
          </div>
        </template>
      </aside>

      <div class="sn-map">
        <div ref="map" class="map"></div>
        <div class="legend" v-if="result && inRange">
          <b>{{ $t('scenario.legendTitle') }}</b>
          <div v-for="c in classes" :key="c.level"><i class="sw" :style="{ background: c.color }"></i>{{ c.roman }} · {{ $t('scenario.mmi.' + c.key) }}</div>
          <div><i class="star">★</i>{{ $t('scenario.epicentre') }}</div>
          <div v-if="scenario && scenario.source === 'fault'"><i class="line"></i>{{ $t('scenario.faultTrace') }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import 'ol/ol.css'
import Map from 'ol/Map'
import View from 'ol/View'
import TileLayer from 'ol/layer/Tile'
import XYZ from 'ol/source/XYZ'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import GeoJSON from 'ol/format/GeoJSON'
import Feature from 'ol/Feature'
import Point from 'ol/geom/Point'
import { fromLonLat } from 'ol/proj'
import { Style, Stroke, Fill, Text, RegularShape } from 'ol/style'
import { defaults as defaultControls, ScaleLine } from 'ol/control'
import AnalysisHeader, { LAST_SCENARIO_KEY } from '@/components/AnalysisHeader.vue'
import { loadAnalysisDataCached, findQuake, findFault, traceMidpoint } from '@/utils/faultAnalysis'
import { MMI_CLASSES, inRange, toRoman, predictMMI } from '@/utils/ipe'

const ESRI_ATTR = 'Tiles © <a href="https://www.esri.com" target="_blank">Esri</a>'
const DATA_ATTR = 'Earthquakes: <a href="https://www.emsc-csem.org" target="_blank">EMSC</a> · Faults: <a href="https://doi.org/10.13127/efsm20" target="_blank">EFSM20</a> · IPE: Allen et al. (2012)'
// 2016-10-30 诺尔恰 M6.5（EMSC 事件编号，用于示例入口）
const NORCIA_ID = '20161030_0000029'

// 震级显示：最多两位小数，去掉末尾的 0（6.66、6.5、7）
function fmtMw(v) {
  return String(Number(Number(v).toFixed(2)))
}

export default {
  name: 'Scenario',
  components: { AnalysisHeader },
  data() {
    return {
      NORCIA_ID,
      loading: true,
      loadError: false,
      notFound: false,
      scenario: null,
      mwInput: 6,
      depthInput: 10,
      computing: false,
      result: null,
      classes: MMI_CLASSES,
      copied: false
    }
  },
  computed: {
    inRange() {
      return this.scenario ? inRange(this.scenario.mw) : false
    },
    magTypeNote() {
      const s = this.scenario
      if (!s || s.source !== 'emsc') return ''
      const t = String(s.magType || '').toLowerCase()
      return t === 'mw' ? '' : this.$t('scenario.magTypeNote', { t: s.magType || 'M' })
    },
    faultNote() {
      const s = this.scenario
      const parts = [this.$t('scenario.faultDefaults', { mw: s.mwDefault, depth: s.depthDefault })]
      if (s.mwClamped) parts.push(this.$t('scenario.mwClamped', { mw: s.mwModel }))
      return parts.join(' ')
    },
    sigmaText() {
      // 震中附近与 100 km 处的 σ，说明不确定性随距离变化
      const s = this.scenario
      const model = s.source === 'fault' ? 'rrup' : 'rhyp'
      const a = predictMMI(model, s.mw, s.depthKm).sigma
      const b = predictMMI(model, s.mw, 100).sigma
      return a.toFixed(2) + '–' + b.toFixed(2)
    }
  },
  watch: {
    '$route.query'() {
      if (this.ad) this.resolve()
    },
    '$i18n.locale'() {
      if (this.scenario) this.scenario.name = this.nameOf(this.scenario)
    }
  },
  async mounted() {
    this.initMap()
    this.worker = new Worker(new URL('../workers/intensity.worker.js', import.meta.url))
    this.reqId = 0
    this.worker.onmessage = e => this.onResult(e.data)
    try {
      this.ad = await loadAnalysisDataCached(process.env.BASE_URL + 'data/')
      this.loading = false
      this.resolve()
    } catch (e) {
      console.error(e)
      this.loading = false
      this.loadError = true
    }
  },
  beforeDestroy() {
    if (this.worker) this.worker.terminate()
    if (this.map) this.map.setTarget(null)
    clearTimeout(this.debounce)
  },
  methods: {
    initMap() {
      this.bandSource = new VectorSource()
      this.markSource = new VectorSource()
      this.map = new Map({
        target: this.$refs.map,
        layers: [
          new TileLayer({ source: new XYZ({ url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', attributions: [ESRI_ATTR, DATA_ATTR], crossOrigin: 'anonymous', maxZoom: 16 }) }),
          new VectorLayer({ source: this.bandSource, opacity: 0.6, zIndex: 5 }),
          new TileLayer({ source: new XYZ({ url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', crossOrigin: 'anonymous', maxZoom: 16 }), zIndex: 8 }),
          new VectorLayer({ source: this.markSource, zIndex: 10 })
        ],
        controls: defaultControls({ attributionOptions: { collapsible: false } }).extend([new ScaleLine()]),
        view: new View({ center: fromLonLat([15, 45]), zoom: 4, minZoom: 3, maxZoom: 14 })
      })
      this.ro = new ResizeObserver(() => this.map.updateSize())
      this.ro.observe(this.$refs.map)
    },

    // 由 URL 参数生成统一的情景对象
    resolve() {
      const q = this.$route.query
      this.notFound = false
      this.result = null
      let s = null
      if (q.src === 'emsc' && q.id) {
        const e = findQuake(this.ad, q.id)
        if (e) {
          s = { source: 'emsc', emscId: e.id, lon: e.lon, lat: e.lat, depthKm: e.depthKm, mw: e.mag, magType: e.magType, timeUtc: e.time, region: e.region, date: e.date }
        }
      } else if (q.src === 'fault' && q.fault) {
        const f = findFault(this.ad, q.fault)
        if (f) {
          const p = f.props
          const [lon, lat] = traceMidpoint(f)
          // 默认深度：断层面上、下边缘深度的中间值（EFSM20 mindepth / maxdepth），缺省 10 km
          const depthDefault = p.depthMinKm != null && p.depthMaxKm != null ? Math.round((p.depthMinKm + p.depthMaxKm) / 2 * 10) / 10 : 10
          // 默认震级：EFSM20 模型最大震级（mwmaxavg），限制在公式适用范围内
          const mwModel = p.mwMax
          const mwDefault = mwModel ? Math.min(7.9, Math.max(5.0, mwModel)) : 6.0
          const mw = q.mw != null ? Number(q.mw) : mwDefault
          const depthKm = q.depth != null ? Number(q.depth) : depthDefault
          s = { source: 'fault', faultId: p.code, faultLabel: f.label, lon, lat, depthKm, mw, mwModel, mwDefault, depthDefault, mwClamped: !!mwModel && mwDefault !== mwModel, parts: f.parts }
        }
      }
      if (!s) {
        this.scenario = null
        this.notFound = !!q.src
        this.bandSource.clear()
        this.markSource.clear()
        return
      }
      s.name = this.nameOf(s)
      this.scenario = s
      this.mwInput = s.mw
      this.depthInput = s.depthKm
      window.sessionStorage.setItem(LAST_SCENARIO_KEY, JSON.stringify(q))
      this.drawMarks()
      this.compute()
    },
    nameOf(s) {
      if (s.source === 'emsc') return `${s.region} ${s.date} M${s.mw.toFixed(1)}`
      return this.$t('scenario.faultName', { fault: s.faultLabel, mw: fmtMw(s.mw) })
    },
    open(query) {
      this.$router.push({ path: '/scenario', query })
    },
    onParamChange() {
      clearTimeout(this.debounce)
      this.debounce = setTimeout(() => {
        const q = { ...this.$route.query, mw: fmtMw(this.mwInput), depth: String(this.depthInput) }
        this.$router.replace({ path: '/scenario', query: q })
      }, 250)
    },

    compute() {
      const s = this.scenario
      this.bandSource.clear()
      if (!inRange(s.mw)) return
      this.computing = true
      const id = ++this.reqId
      this.worker.postMessage({
        id,
        model: s.source === 'fault' ? 'rrup' : 'rhyp',
        lon: s.lon, lat: s.lat, depthKm: s.depthKm, mw: s.mw,
        parts: s.parts || null,
        spacingKm: 2.5
      })
    },
    onResult(r) {
      if (r.id !== this.reqId) return // 已有更新的计算请求
      this.computing = false
      this.result = { maxMMI: r.maxMMI, areaKm2: r.areaKm2, ms: r.ms, gridPoints: r.gridPoints }
      const feats = new GeoJSON().readFeatures(r.bands, { dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857' })
      feats.forEach(f => {
        const c = MMI_CLASSES.find(k => k.level === Math.min(9, f.get('level')))
        f.setStyle(new Style({ fill: new Fill({ color: c ? c.color : '#ccc' }), stroke: new Stroke({ color: 'rgba(80,80,80,0.5)', width: 0.6 }) }))
      })
      this.bandSource.addFeatures(feats)
      const ext = this.bandSource.getExtent()
      if (feats.length && isFinite(ext[0])) this.map.getView().fit(ext, { padding: [30, 30, 30, 30], duration: 400, maxZoom: 10 })
    },
    drawMarks() {
      const s = this.scenario
      this.markSource.clear()
      if (s.parts) {
        const fault = findFault(this.ad, s.faultId)
        const f = new GeoJSON().readFeature(fault.feature, { dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857' })
        f.setStyle([
          new Style({ stroke: new Stroke({ color: '#ffffff', width: 6 }) }),
          new Style({ stroke: new Stroke({ color: '#8b0000', width: 3 }) })
        ])
        this.markSource.addFeature(f)
      }
      const ep = new Feature(new Point(fromLonLat([s.lon, s.lat])))
      ep.setStyle(new Style({
        image: new RegularShape({ points: 5, radius: 11, radius2: 5, fill: new Fill({ color: '#d7191c' }), stroke: new Stroke({ color: '#fff', width: 1.5 }) }),
        text: new Text({ text: 'M' + fmtMw(s.mw), offsetY: -20, font: '600 13px system-ui, sans-serif', fill: new Fill({ color: '#222' }), stroke: new Stroke({ color: '#fff', width: 3 }) })
      }))
      this.markSource.addFeature(ep)
      this.map.getView().animate({ center: fromLonLat([s.lon, s.lat]), zoom: 7, duration: 300 })
    },
    async copyLink() {
      try {
        await navigator.clipboard.writeText(window.location.href)
        this.copied = true
        setTimeout(() => { this.copied = false }, 1500)
      } catch (e) {
        window.prompt('URL', window.location.href) // 退路：剪贴板不可用时
      }
    },
    fmtMw(v) {
      return fmtMw(v)
    },
    roman(v) {
      return toRoman(v)
    },
    colorOf(v) {
      const c = MMI_CLASSES.find(k => v >= k.min && v < k.max)
      return c ? c.color : '#e0e0e0'
    },
    fmtArea(a) {
      return a ? Math.round(a).toLocaleString() + ' km²' : '—'
    }
  }
}
</script>

<style scoped>
.sn-page {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  background: #f4f6f9;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
}
.sn-body {
  flex: 1;
  display: flex;
  min-height: 0;
}
.sn-panel {
  width: clamp(360px, 30vw, 440px);
  flex-shrink: 0;
  overflow-y: auto;
  background: #fff;
  padding: 18px 20px 24px;
  box-sizing: border-box;
  border-right: 1px solid #e3e7ec;
  font-size: 13px;
  color: #303133;
}
.sn-panel h2 {
  font-size: 18px;
  margin: 6px 0 10px;
  font-weight: 600;
  line-height: 1.35;
}
.lead {
  color: #606266;
  line-height: 1.5;
}
.starters {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}
.starters .el-button {
  margin-left: 0;
}
.state {
  padding: 20px 0;
  color: #606266;
}
.state.error {
  color: #c0392b;
}
.kind {
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 12px;
}
.kind.emsc {
  background: #e8f1fb;
  color: #1F60A7;
}
.kind.fault {
  background: #fde8e8;
  color: #b42318;
  border: 1px solid #f5c2c0;
}
.params {
  border: 1px solid #e3e7ec;
  border-radius: 6px;
  padding: 8px 12px;
}
.params .row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  min-height: 30px;
}
.params .row > span:first-child {
  color: #606266;
}
.note {
  margin: 6px 0 0;
  font-size: 12px;
  color: #6b5a2b;
  background: #fff8e6;
  padding: 6px 8px;
  border-radius: 4px;
  line-height: 1.5;
}
.warn {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 6px;
  background: #fde8e8;
  color: #b42318;
  line-height: 1.5;
}
.result {
  margin: 12px 0;
}
.max {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.mmi-badge {
  font-size: 22px;
  font-weight: 700;
  padding: 2px 12px;
  border-radius: 4px;
  color: #222;
  border: 1px solid rgba(0, 0, 0, 0.15);
}
.bands {
  width: 100%;
  border-collapse: collapse;
}
.bands th,
.bands td {
  text-align: left;
  padding: 5px 4px;
  border-bottom: 1px solid #f0f2f5;
}
.bands th {
  color: #909399;
  font-weight: 500;
  font-size: 12px;
}
.bands .num {
  text-align: right;
}
.sw {
  display: inline-block;
  width: 14px;
  height: 14px;
  margin-right: 8px;
  vertical-align: -2px;
  border: 1px solid rgba(0, 0, 0, 0.2);
}
.muted {
  color: #909399;
}
.small {
  font-size: 12px;
}
.disclaimer {
  margin-top: 14px;
  padding: 10px 12px;
  background: #fff8e6;
  border: 1px solid #f5dfa8;
  border-radius: 6px;
  line-height: 1.5;
  font-size: 12px;
  color: #6b5a2b;
}
.disclaimer p {
  margin: 4px 0;
}
.disclaimer ul {
  margin: 0;
  padding-left: 18px;
}
.sn-map {
  flex: 1;
  position: relative;
  min-width: 0;
}
.map {
  position: absolute;
  inset: 0;
}
.legend {
  position: absolute;
  left: 12px;
  bottom: 34px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 6px;
  padding: 8px 10px;
  font-size: 12px;
  line-height: 1.8;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
}
.legend .star {
  color: #d7191c;
  font-style: normal;
  margin-right: 8px;
}
.legend .line {
  display: inline-block;
  width: 16px;
  height: 3px;
  background: #8b0000;
  margin-right: 8px;
  vertical-align: middle;
}
.map >>> .ol-scale-line {
  left: auto;
  right: 8px;
  bottom: 30px;
}
</style>
