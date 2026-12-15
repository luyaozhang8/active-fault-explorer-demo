<!-- 场地查询 / 断层活动性分析：把断层数据与地震目录叠加做空间分析 -->
<template>
  <div class="sc-page">
    <AnalysisHeader :active="tab"></AnalysisHeader>

    <div class="sc-body">
      <aside class="sc-panel">
        <div v-if="loading" class="state"><i class="el-icon-loading"></i> {{ $t('site.loading') }}</div>
        <div v-else-if="loadError" class="state error">{{ $t('site.loadError') }}</div>

        <!-- ========== 场地查询 ========== -->
        <template v-else-if="tab === 'site'">
          <h2>{{ $t('site.site.title') }}</h2>
          <p class="lead">{{ $t('site.site.lead') }}</p>
          <CatalogueStatus :catalogue="catalogue"></CatalogueStatus>

          <div class="search">
            <el-input v-model="query" size="small" clearable :placeholder="$t('site.site.placeholder')"
              @keyup.enter.native="search"></el-input>
            <el-button type="primary" size="small" :loading="searching" @click="search">{{ $t('site.site.search') }}</el-button>
          </div>
          <ul v-if="candidates.length" class="cands">
            <li v-for="(c, i) in candidates" :key="i" @click="pickCandidate(c)">{{ c.name }}</li>
          </ul>
          <p v-if="searchMsg" class="msg">{{ searchMsg }}</p>
          <div class="examples">
            <span>{{ $t('site.site.examples') }}</span>
            <el-tag v-for="ex in examples" :key="ex.id" size="small" effect="plain"
              @click="runSite(ex.lon, ex.lat, $t('site.examples.' + ex.id))">{{ $t('site.examples.' + ex.id) }}</el-tag>
          </div>
          <p class="hint">{{ $t('site.site.clickHint') }}</p>

          <div v-if="report" class="report">
            <div class="r-head">
              <b>{{ report.name || $t('site.site.selectedPoint') }}</b>
              <span>{{ report.lat.toFixed(4) }}, {{ report.lon.toFixed(4) }}</span>
            </div>

            <section>
              <h3>{{ $t('site.site.nearestFault') }}</h3>
              <template v-if="report.nearest">
                <div class="big">{{ fmtKm(report.nearest.distKm) }}</div>
                <div>{{ report.nearest.label }} <span class="muted">· {{ report.nearest.db }}<template v-if="report.nearest.type"> · {{ report.nearest.type }}</template><template v-if="report.nearest.region"> · {{ report.nearest.region }}</template></span></div>
                <div v-if="report.nearest.slipRate || report.nearest.mwMax" class="muted small">
                  <span v-if="report.nearest.slipRate">{{ $t('site.site.slipRate') }}: {{ report.nearest.slipRate }} mm/a</span>
                  <span v-if="report.nearest.slipRate && report.nearest.mwMax"> · </span>
                  <span v-if="report.nearest.mwMax">{{ $t('site.site.mwMax') }}: Mw {{ report.nearest.mwMax }}</span>
                </div>
                <el-button v-if="report.nearest.code && report.nearest.mwMax" type="warning" plain size="mini" icon="el-icon-aim" class="sim-btn"
                  @click="toScenario({ src: 'fault', fault: report.nearest.code })">{{ $t('site.simulate') }}</el-button>
              </template>
              <div v-else class="muted">{{ $t('site.site.none') }}</div>
            </section>

            <section>
              <h3>{{ $t('site.site.faultsWithin', { r: faultRadius }) }}</h3>
              <div class="big">{{ report.nearby.length }}</div>
              <ul v-if="report.nearby.length" class="flist">
                <li v-for="f in report.nearby.slice(0, 5)" :key="f.uid">
                  <span>{{ f.label }}</span><span class="muted">{{ fmtKm(f.distKm) }}</span>
                </li>
              </ul>
              <div v-if="report.nearby.length > 5" class="muted small">{{ $t('site.site.more', { n: report.nearby.length - 5 }) }}</div>
            </section>

            <section>
              <h3>{{ $t('site.site.quakesWithin', { r: quakeRadius }) }}</h3>
              <div class="muted small">{{ $t('site.site.catalogue', { m: '4.5', from: span[0], to: span[1] }) }}</div>
              <div class="big">{{ report.stats.count }}</div>
              <div v-if="report.stats.largest">{{ $t('site.site.largest') }}: {{ fmtQuake(report.stats.largest) }}
                <a class="link" @click="toScenario({ src: 'emsc', id: report.stats.largest.id })">{{ $t('site.popup.toScenarioShort') }}</a></div>
              <div v-if="report.stats.latest">{{ $t('site.site.latest') }}: {{ fmtQuake(report.stats.latest) }}</div>
            </section>

            <section v-if="report.local">
              <h3>{{ $t('site.site.localCatalogue', { area: $t('site.areas.' + report.local.id) }) }}</h3>
              <div class="muted small">{{ $t('site.site.catalogue', { m: report.local.minMag.toFixed(1), from: report.local.span[0], to: report.local.span[1] }) }} · {{ $t('site.site.withinR', { r: quakeRadius }) }}</div>
              <div class="big">{{ report.local.stats.count }}</div>
              <div v-if="report.local.stats.largest">{{ $t('site.site.largest') }}: {{ fmtQuake(report.local.stats.largest) }}</div>
            </section>

            <p class="summary">{{ summaryText }}</p>
          </div>

          <p class="attr">{{ $t('site.site.searchAttribution') }}</p>
          <div class="disclaimer">
            <b>{{ $t('site.disclaimer.title') }}</b>
            <p>{{ $t('site.disclaimer.text') }}</p>
          </div>
        </template>

        <!-- ========== 断层活动性 ========== -->
        <template v-else>
          <h2>{{ $t('site.activity.title') }}</h2>
          <p class="lead">{{ $t('site.activity.lead') }}</p>
          <CatalogueStatus :catalogue="catalogue"></CatalogueStatus>

          <div class="controls">
            <span>{{ $t('site.activity.radius') }}</span>
            <el-radio-group v-model="radius" size="mini" @change="rerank">
              <el-radio-button :label="10">10 km</el-radio-button>
              <el-radio-button :label="20">20 km</el-radio-button>
              <el-radio-button :label="30">30 km</el-radio-button>
            </el-radio-group>
          </div>
          <el-checkbox v-model="viewOnly" @change="rerank">{{ $t('site.activity.viewOnly') }}</el-checkbox>

          <div v-if="selected" class="fault-card">
            <div class="fc-head">
              <b>{{ selected.label }}<span v-if="selected.region" class="muted region"> · {{ selected.region }}</span></b>
              <i class="el-icon-close" :title="$t('site.activity.close')" @click="clearFault"></i>
            </div>
            <div class="muted small">
              {{ selected.type }}<span v-if="selected.lengthKm"> · {{ $t('site.activity.length') }} {{ selected.lengthKm }} km</span><span v-if="selected.slipRate"> · {{ $t('site.site.slipRate') }} {{ selected.slipRate }} mm/a</span><span v-if="selected.mwMax"> · Mw<sub>max</sub> {{ selected.mwMax }}</span>
            </div>
            <div class="fc-stats">
              <div><span class="big">{{ selected.count }}</span><span class="muted small">{{ $t('site.activity.events') }}</span></div>
              <div><span class="big">{{ selected.maxMag != null ? 'M' + selected.maxMag : '—' }}</span><span class="muted small">{{ $t('site.activity.maxMag') }}</span></div>
              <div><span class="big">{{ selected.lastDate || '—' }}</span><span class="muted small">{{ $t('site.activity.last') }}</span></div>
            </div>
            <div v-show="selected.count" ref="chart" class="chart"></div>
            <p v-if="!selected.count" class="muted small">{{ $t('site.activity.noEvents', { r: radius }) }}</p>
            <el-button v-if="selected.code && selected.mwMax" type="warning" plain size="mini" icon="el-icon-aim"
              @click="toScenario({ src: 'fault', fault: selected.code })">{{ $t('site.simulate') }}</el-button>
          </div>

          <div class="muted small rank-info">{{ $t('site.activity.count', { n: ranking.length }) }} · {{ $t('site.activity.clickHint') }}</div>
          <el-table :data="ranking.slice(0, 15)" size="mini" highlight-current-row class="rank-table"
            :row-class-name="rowClass" @row-click="row => selectFault(row.uid, true)">
            <el-table-column type="index" label="#" width="36"></el-table-column>
            <el-table-column :label="$t('site.activity.fault')" min-width="110">
              <template slot-scope="s">
                <div class="cell-label">{{ s.row.label }}</div>
                <div v-if="s.row.region" class="cell-region">{{ s.row.region }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="count" :label="$t('site.activity.events')" width="62" align="right"></el-table-column>
            <el-table-column :label="$t('site.activity.maxMag')" width="62" align="right">
              <template slot-scope="s">M{{ s.row.maxMag }}</template>
            </el-table-column>
            <el-table-column prop="lastDate" :label="$t('site.activity.last')" width="92"></el-table-column>
          </el-table>

          <p class="method">{{ $t('site.activity.method', { r: radius, from: span[0], to: span[1] }) }}</p>
          <div class="disclaimer">
            <b>{{ $t('site.disclaimer.title') }}</b>
            <p>{{ $t('site.disclaimer.text') }}</p>
          </div>
        </template>
      </aside>

      <div class="sc-map">
        <div ref="map" class="map"></div>
        <!-- 地震点弹窗：可由此地震生成情景 -->
        <div ref="popup" class="qpopup" v-show="popup">
          <template v-if="popup">
            <i class="el-icon-close" @click="closePopup"></i>
            <b>M{{ popup.mag }} <span class="muted">{{ popup.magType }}</span></b>
            <div>{{ popup.time }}</div>
            <div class="muted">{{ $t('site.popup.depth') }}: {{ popup.depthKm }} km · {{ popup.region }}</div>
            <div class="muted small">EMSC {{ popup.id }}</div>
            <el-button type="primary" size="mini" @click="toScenario({ src: 'emsc', id: popup.id })">{{ $t('site.popup.toScenario') }}</el-button>
            <el-button v-if="tab === 'site'" size="mini" @click="checkHere">{{ $t('site.popup.checkHere') }}</el-button>
          </template>
        </div>
        <div class="legend">
          <template v-if="tab === 'activity'">
            <b>{{ $t('site.legend.activity', { r: radius }) }}</b>
            <div v-for="c in activityClasses" :key="c.label"><i class="line" :style="{ background: c.color }"></i>{{ c.label }}</div>
            <div><i class="line" style="background:#b8bec6"></i>0</div>
          </template>
          <template v-else>
            <div><i class="line" style="background:#c0392b"></i>{{ $t('site.legend.faults') }}</div>
            <div><i class="dot" style="background:#3a7bd5"></i>{{ $t('site.legend.quakes') }}</div>
            <div><i class="ring"></i>{{ $t('site.legend.radius', { r: quakeRadius }) }}</div>
          </template>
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
import LineString from 'ol/geom/LineString'
import LinearRing from 'ol/geom/LinearRing'
import Polygon, { circular } from 'ol/geom/Polygon'
import MultiPoint from 'ol/geom/MultiPoint'
import MultiLineString from 'ol/geom/MultiLineString'
import MultiPolygon from 'ol/geom/MultiPolygon'
import { fromLonLat, toLonLat } from 'ol/proj'
import { Style, Stroke, Fill, Circle as CircleStyle } from 'ol/style'
import { defaults as defaultControls, ScaleLine } from 'ol/control'
// jsts 2.x 需按路径引入；monkey.js 为几何对象挂载 buffer()
import OL3Parser from 'jsts/org/locationtech/jts/io/OL3Parser.js'
import 'jsts/org/locationtech/jts/monkey.js'
import * as echarts from 'echarts'
import AnalysisHeader from '@/components/AnalysisHeader.vue'
import CatalogueStatus from '@/components/CatalogueStatus.vue'
import { quakeScenarioQuery } from '@/utils/scenario'
import Overlay from 'ol/Overlay'
import { loadAnalysisDataCached, siteReport, rankFaults, faultQuakes, annualCounts, faultRegion, catalogueModeOf, findQuake } from '@/utils/faultAnalysis'

const ESRI_ATTR = 'Tiles © <a href="https://www.esri.com" target="_blank">Esri</a>'
const DATA_ATTR = 'Faults: <a href="https://doi.org/10.13127/efsm20" target="_blank">EFSM20</a>, NOAFaults, QAFI · Earthquakes: <a href="https://www.emsc-csem.org" target="_blank">EMSC</a>'
const COVERAGE = [-25, 34, 45, 72]

// 活动性分级配色（迹线 r km 内地震数）
const CLASSES = [
  { min: 50, color: '#7f0000', label: '≥ 50' },
  { min: 20, color: '#d7301f', label: '20–49' },
  { min: 5, color: '#fc8d59', label: '5–19' },
  { min: 1, color: '#fdcc8a', label: '1–4' }
]

const styleCache = {}
function quakeStyle(mag, color) {
  const key = color + Math.round(mag * 2)
  if (!styleCache[key]) {
    styleCache[key] = new Style({
      image: new CircleStyle({
        radius: Math.max(2, (mag - 3.5) * 2.2),
        fill: new Fill({ color }),
        stroke: new Stroke({ color: 'rgba(255,255,255,0.8)', width: 0.6 })
      })
    })
  }
  return styleCache[key]
}

export default {
  name: 'SiteCheck',
  components: { AnalysisHeader, CatalogueStatus },
  data() {
    return {
      tab: this.$route.query.tab === 'activity' ? 'activity' : 'site',
      loading: true,
      loadError: false,
      span: [0, 0],
      catalogue: null,
      // 场地查询
      query: '',
      searching: false,
      searchMsg: '',
      candidates: [],
      report: null,
      quakeRadius: 50,
      faultRadius: 25,
      examples: [
        { id: 'vienna', lon: 16.3738, lat: 48.2082 },
        { id: 'norcia', lon: 13.0935, lat: 42.7926 },
        { id: 'aigio', lon: 22.0846, lat: 38.25 },
        { id: 'lorca', lon: -1.6987, lat: 37.6772 },
        { id: 'istanbul', lon: 28.9784, lat: 41.0082 }
      ],
      // 断层活动性
      radius: 20,
      viewOnly: false,
      ranking: [],
      selected: null,
      popup: null,
      activityClasses: CLASSES
    }
  },
  computed: {
    summaryText() {
      const r = this.report
      if (!r) return ''
      const parts = []
      if (r.nearest) parts.push(this.$t('site.site.summaryFault', { d: r.nearest.distKm.toFixed(1), name: r.nearest.label }))
      const p = { r: this.quakeRadius, m: '4.5', from: this.span[0], n: r.stats.count }
      if (r.stats.count) {
        parts.push(this.$t('site.site.summaryQuakes', { ...p, max: r.stats.largest.mag, date: r.stats.largest.date }))
      } else {
        parts.push(this.$t('site.site.summaryNoQuakes', p))
      }
      return parts.join(' ')
    }
  },
  watch: {
    '$route.query.tab'(t) {
      const next = t === 'activity' ? 'activity' : 'site'
      if (next !== this.tab) this.applyTab(next)
    },
    '$i18n.locale'() {
      // 重新生成含译文的字段
      if (this.report) this.runSite(this.report.lon, this.report.lat, this.report.name, false)
      if (this.selected) this.selectFault(this.selected.uid, false)
    }
  },
  async mounted() {
    // 大数据对象不放入 data()，避免 Vue 深度监听
    this.ad = null
    this.countMap = {}
    this.olFaults = {}
    this.initMap()
    try {
      this.ad = await loadAnalysisDataCached(process.env.BASE_URL + 'data/', catalogueModeOf(this.$route.query))
      this.span = this.ad.span
      this.catalogue = this.ad.catalogue
      this.addDataLayers()
      this.loading = false
      if (this.tab === 'activity') {
        this.rerank()
        // 由清单等页面跳转时直接打开指定断层
        const code = this.$route.query.fault
        const f = code && this.ad.efsmFaults.find(x => x.props.code === code)
        if (f) this.selectFault(f.uid, true)
      }
      const { lon, lat } = this.$route.query
      if (this.tab === 'site' && lon && lat) this.runSite(Number(lon), Number(lat))
    } catch (e) {
      console.error(e)
      this.loading = false
      this.loadError = true
    }
  },
  beforeDestroy() {
    if (this.ro) this.ro.disconnect()
    if (this.chart) this.chart.dispose()
    if (this.map) this.map.setTarget(null)
  },
  methods: {
    /* ---------- 地图 ---------- */
    initMap() {
      this.faultSource = new VectorSource()
      this.quakeSource = new VectorSource()
      this.hlSource = new VectorSource()
      this.faultLayer = new VectorLayer({ source: this.faultSource, style: f => this.faultStyle(f), zIndex: 10 })
      this.quakeLayer = new VectorLayer({
        source: this.quakeSource,
        style: f => quakeStyle(f.get('mag'), 'rgba(58,123,213,0.55)'),
        zIndex: 5
      })
      this.hlLayer = new VectorLayer({ source: this.hlSource, zIndex: 20 })
      this.map = new Map({
        target: this.$refs.map,
        layers: [
          new TileLayer({ source: new XYZ({ url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', attributions: ESRI_ATTR, crossOrigin: 'anonymous', maxZoom: 16 }) }),
          new TileLayer({ source: new XYZ({ url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', crossOrigin: 'anonymous', maxZoom: 16 }), zIndex: 30 }),
          this.quakeLayer, this.faultLayer, this.hlLayer
        ],
        controls: defaultControls({ attributionOptions: { collapsible: false } }).extend([new ScaleLine()]),
        view: new View({ center: fromLonLat([15, 47]), zoom: 4, minZoom: 3, maxZoom: 15 })
      })
      this.popupOverlay = new Overlay({ element: this.$refs.popup, positioning: 'bottom-center', offset: [0, -10], autoPan: { animation: { duration: 250 } } })
      this.map.addOverlay(this.popupOverlay)
      this.map.on('singleclick', e => this.onMapClick(e))
      this.map.on('pointermove', e => {
        if (e.dragging || this.tab !== 'activity') { this.$refs.map.style.cursor = this.tab === 'site' ? 'crosshair' : ''; return }
        const hit = this.map.hasFeatureAtPixel(e.pixel, { layerFilter: l => l === this.faultLayer, hitTolerance: 5 })
        this.$refs.map.style.cursor = hit ? 'pointer' : ''
      })
      this.map.on('moveend', () => { if (this.tab === 'activity' && this.viewOnly && this.ad) this.rerank() })
      // 面板/窗口尺寸变化时刷新地图
      this.ro = new ResizeObserver(() => { this.map.updateSize(); if (this.chart) this.chart.resize() })
      this.ro.observe(this.$refs.map)
    },
    addDataLayers() {
      const fmt = new GeoJSON()
      const opts = { dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857' }
      const feats = this.ad.faults.map(f => {
        const of = fmt.readFeature(f.feature, opts)
        of.set('uid', f.uid)
        of.set('db', f.db)
        this.olFaults[f.uid] = of
        return of
      })
      this.faultSource.addFeatures(feats)
      this.quakeSource.addFeatures(this.ad.quakes.map(q => this.quakeFeature(q)))
      this.map.getLayers().item(0).getSource().setAttributions([ESRI_ATTR, DATA_ATTR])
    },
    quakeFeature(q) {
      const f = new Feature({ geometry: new Point(fromLonLat([q.lon, q.lat])), mag: q.mag })
      f.set('quake', { id: q.id, mag: q.mag, magType: q.magType, time: q.time, depthKm: q.depthKm, region: q.region, lon: q.lon, lat: q.lat })
      return f
    },
    closePopup() {
      this.popup = null
      this.popupOverlay.setPosition(undefined)
    },
    checkHere() {
      const q = this.popup
      this.closePopup()
      this.runSite(q.lon, q.lat)
    },
    toScenario(query) {
      // 实时补齐的地震：把参数写入 URL（见 quakeScenarioQuery）
      if (query.src === 'emsc') {
        const q = this.ad && findQuake(this.ad, query.id)
        if (q) query = quakeScenarioQuery(q)
      }
      this.$router.push({ path: '/scenario', query })
    },
    faultStyle(f) {
      if (this.tab === 'activity') {
        if (f.get('db') !== 'EFSM20') return null
        const n = this.countMap[f.get('uid')] || 0
        const c = CLASSES.find(k => n >= k.min)
        return new Style({ stroke: new Stroke({ color: c ? c.color : '#b8bec6', width: c ? 2.6 : 1.2 }) })
      }
      return new Style({ stroke: new Stroke({ color: 'rgba(192,57,43,0.85)', width: 1.6 }) })
    },
    onMapClick(e) {
      if (this.loading || this.loadError) return
      let quake = null
      this.map.forEachFeatureAtPixel(e.pixel, f => { quake = f.get('quake'); return !!quake },
        { layerFilter: l => l === this.quakeLayer || l === this.hlLayer, hitTolerance: 3 })
      if (quake) {
        this.popup = quake
        this.popupOverlay.setPosition(fromLonLat([quake.lon, quake.lat]))
        return
      }
      this.closePopup()
      if (this.tab === 'site') {
        const [lon, lat] = toLonLat(e.coordinate)
        this.runSite(lon, lat)
        return
      }
      let uid = null
      this.map.forEachFeatureAtPixel(e.pixel, f => { uid = f.get('uid'); return true }, { layerFilter: l => l === this.faultLayer, hitTolerance: 5 })
      if (uid) this.selectFault(uid, false)
    },

    /* ---------- 页签 ---------- */
    applyTab(t) {
      this.tab = t
      this.closePopup()
      this.hlSource.clear()
      this.report = null
      this.selected = null
      if (t === 'activity' && this.ad) this.rerank()
      this.faultLayer.changed()
    },

    /* ---------- 场地查询 ---------- */
    async search() {
      const q = (this.query || '').trim()
      this.searchMsg = ''
      this.candidates = []
      if (!q) return
      // 直接输入坐标：“纬度, 经度”
      const m = q.match(/^\s*(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\s*$/)
      if (m) { this.runSite(Number(m[2]), Number(m[1])); return }
      this.searching = true
      try {
        const lang = this.$i18n.locale === 'zh' ? 'zh-CN' : this.$i18n.locale
        const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=' + encodeURIComponent(q) + '&accept-language=' + lang
        const res = await fetch(url)
        if (!res.ok) throw new Error(res.status)
        const list = (await res.json()).map(r => ({ name: r.display_name, lon: Number(r.lon), lat: Number(r.lat) }))
        if (!list.length) this.searchMsg = this.$t('site.site.noResult')
        else if (list.length === 1) this.pickCandidate(list[0])
        else this.candidates = list
      } catch (e) {
        this.searchMsg = this.$t('site.site.searchFailed')
      } finally {
        this.searching = false
      }
    },
    pickCandidate(c) {
      this.candidates = []
      this.runSite(c.lon, c.lat, c.name.split(',').slice(0, 2).join(','))
    },
    runSite(lon, lat, name = '', fit = true) {
      if (!this.ad) return
      if (lon < COVERAGE[0] || lon > COVERAGE[2] || lat < COVERAGE[1] || lat > COVERAGE[3]) {
        this.searchMsg = this.$t('site.site.outside')
        return
      }
      this.searchMsg = ''
      const r = siteReport(this.ad, lon, lat, { quakeRadiusKm: this.quakeRadius, faultRadiusKm: this.faultRadius })
      const light = x => ({ uid: x.fault.uid, label: x.fault.label, distKm: x.distKm })
      this.report = {
        lon, lat, name,
        nearest: r.nearest && {
          ...light(r.nearest),
          db: r.nearest.fault.db,
          code: r.nearest.fault.db === 'EFSM20' ? r.nearest.fault.props.code : null,
          type: this.faultType(r.nearest.fault.props),
          // 区域数据库有断层名，EFSM20 只有编号，补充地区名
          region: r.nearest.fault.db === 'EFSM20' ? faultRegion(this.ad, r.nearest.fault) : null,
          slipRate: r.nearest.fault.props.slipRate,
          mwMax: r.nearest.fault.props.mwMax
        },
        nearby: r.nearby.map(light),
        stats: r.stats,
        local: r.local && { id: r.local.area.id, minMag: r.local.area.minMag, span: r.local.area.span, stats: r.local.stats }
      }
      this.drawSite(r, fit)
      if (this.$route.query.lon !== lon.toFixed(4)) {
        this.$router.replace({ path: '/siteCheck', query: { tab: 'site', lon: lon.toFixed(4), lat: lat.toFixed(4), cat: this.$route.query.cat } })
      }
    },
    drawSite(r, fit) {
      const src = this.hlSource
      src.clear()
      const circle = circular([r.lon, r.lat], this.quakeRadius * 1000, 128).transform('EPSG:4326', 'EPSG:3857')
      const ring = new Feature(circle)
      ring.setStyle(new Style({ stroke: new Stroke({ color: '#1F60A7', width: 1.5, lineDash: [6, 4] }), fill: new Fill({ color: 'rgba(31,96,167,0.06)' }) }))
      src.addFeature(ring)
      r.quakes.forEach(q => {
        const f = this.quakeFeature(q)
        f.setStyle(quakeStyle(q.mag, 'rgba(230,92,0,0.9)'))
        src.addFeature(f)
      })
      if (r.nearest) {
        const nf = this.olFaults[r.nearest.fault.uid].clone()
        nf.setStyle(new Style({ stroke: new Stroke({ color: '#8b0000', width: 4 }) }))
        src.addFeature(nf)
        const link = new Feature(new LineString([fromLonLat([r.lon, r.lat]), fromLonLat(r.nearest.point)]))
        link.setStyle(new Style({ stroke: new Stroke({ color: '#8b0000', width: 1.5, lineDash: [4, 4] }) }))
        src.addFeature(link)
      }
      const pt = new Feature(new Point(fromLonLat([r.lon, r.lat])))
      pt.setStyle(new Style({ image: new CircleStyle({ radius: 7, fill: new Fill({ color: '#1F60A7' }), stroke: new Stroke({ color: '#fff', width: 2.5 }) }) }))
      src.addFeature(pt)
      if (fit) this.map.getView().fit(circle.getExtent(), { padding: [40, 40, 40, 40], duration: 500 })
    },

    /* ---------- 断层活动性 ---------- */
    rerank() {
      if (!this.ad) return
      let extent = null
      if (this.viewOnly) {
        const ex = this.map.getView().calculateExtent(this.map.getSize())
        const a = toLonLat([ex[0], ex[1]])
        const b = toLonLat([ex[2], ex[3]])
        extent = [a[0], a[1], b[0], b[1]]
      }
      // 着色始终基于全部断层，排行可限定视野
      const all = rankFaults(this.ad, this.radius)
      this.countMap = {}
      all.forEach(x => { this.countMap[x.fault.uid] = x.count })
      const rows = extent ? rankFaults(this.ad, this.radius, extent) : all
      this.ranking = rows.map(x => ({ uid: x.fault.uid, label: x.fault.label, region: x.region, count: x.count, maxMag: x.maxMag, lastDate: x.lastDate }))
      this.faultLayer.changed()
      if (this.selected) this.selectFault(this.selected.uid, false)
    },
    selectFault(uid, fit) {
      const fault = this.ad.faults.find(f => f.uid === uid)
      if (!fault) return
      const qs = faultQuakes(this.ad, fault, this.radius)
      let maxMag = null
      qs.forEach(q => { if (maxMag === null || q.mag > maxMag) maxMag = q.mag })
      const p = fault.props
      this.selected = {
        uid,
        code: fault.db === 'EFSM20' ? p.code : null,
        label: fault.label,
        region: faultRegion(this.ad, fault),
        type: this.faultType(p),
        lengthKm: p.lengthKm,
        slipRate: p.slipRate,
        mwMax: p.mwMax,
        count: qs.length,
        maxMag,
        lastDate: qs.length ? qs[0].date : null
      }
      this.drawFault(fault, qs, fit)
      this.$nextTick(() => this.drawChart(qs))
    },
    clearFault() {
      this.selected = null
      this.hlSource.clear()
    },
    rowClass({ row }) {
      return this.selected && row.uid === this.selected.uid ? 'is-selected' : ''
    },
    drawFault(fault, qs, fit) {
      const src = this.hlSource
      src.clear()
      const of = this.olFaults[fault.uid]
      // 缓冲区：Web 墨卡托下距离需按纬度放大
      const lat = (fault.bbox[1] + fault.bbox[3]) / 2
      const parser = new OL3Parser()
      parser.inject(Point, LineString, LinearRing, Polygon, MultiPoint, MultiLineString, MultiPolygon)
      const buf = parser.write(parser.read(of.getGeometry()).buffer(this.radius * 1000 / Math.cos(lat * Math.PI / 180)))
      const bf = new Feature(buf)
      bf.setStyle(new Style({ stroke: new Stroke({ color: '#1F60A7', width: 1.2, lineDash: [6, 4] }), fill: new Fill({ color: 'rgba(31,96,167,0.08)' }) }))
      src.addFeature(bf)
      qs.forEach(q => {
        const f = this.quakeFeature(q)
        f.setStyle(quakeStyle(q.mag, 'rgba(230,92,0,0.9)'))
        src.addFeature(f)
      })
      const sel = of.clone()
      sel.setStyle([
        new Style({ stroke: new Stroke({ color: '#ffffff', width: 7 }) }),
        new Style({ stroke: new Stroke({ color: '#111111', width: 3.5 }) })
      ])
      src.addFeature(sel)
      if (fit) this.map.getView().fit(buf.getExtent(), { padding: [40, 40, 40, 40], duration: 500, maxZoom: 10 })
    },
    drawChart(qs) {
      if (!this.selected || !this.selected.count || !this.$refs.chart) return
      if (!this.chart || this.chart.getDom() !== this.$refs.chart) {
        if (this.chart) this.chart.dispose()
        this.chart = echarts.init(this.$refs.chart)
      }
      const { years, counts } = annualCounts(qs, this.span)
      this.chart.setOption({
        title: { text: this.$t('site.activity.perYear', { r: this.radius }), textStyle: { fontSize: 12, fontWeight: 500, color: '#444' }, left: 0, top: 0 },
        grid: { left: 30, right: 8, top: 30, bottom: 22 },
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        xAxis: { type: 'category', data: years, axisLabel: { fontSize: 10 }, axisTick: { alignWithLabel: true } },
        yAxis: { type: 'value', minInterval: 1, axisLabel: { fontSize: 10 }, splitLine: { lineStyle: { color: '#eee' } } },
        series: [{ type: 'bar', data: counts, itemStyle: { color: '#e65c00' }, barMaxWidth: 12 }]
      }, true)
      this.chart.resize()
    },

    /* ---------- 格式化 ---------- */
    faultType(p) {
      if (p.faultType) return this.$t('faultTypes.' + p.faultType)
      return p.kinematics || ''
    },
    fmtKm(d) {
      return d < 0.1 ? '< 0.1 km' : d.toFixed(1) + ' km'
    },
    fmtQuake(q) {
      return 'M' + q.mag + ' · ' + q.date + ' · ' + this.fmtKm(q.distKm)
    }
  }
}
</script>

<style scoped>
.sc-page {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  background: #f4f6f9;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
}
.sc-body {
  flex: 1;
  display: flex;
  min-height: 0;
}
.sc-panel {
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
.sc-panel h2 {
  font-size: 19px;
  margin: 0 0 6px;
  font-weight: 600;
}
.lead {
  color: #606266;
  line-height: 1.5;
  margin: 0 0 14px;
}
.state {
  padding: 30px 0;
  color: #606266;
}
.state.error,
.msg {
  color: #c0392b;
}
.search {
  display: flex;
  gap: 8px;
}
.cands {
  list-style: none;
  margin: 6px 0 0;
  padding: 0;
  border: 1px solid #e3e7ec;
  border-radius: 4px;
}
.cands li {
  padding: 6px 10px;
  cursor: pointer;
  line-height: 1.4;
}
.cands li + li {
  border-top: 1px solid #f0f2f5;
}
.cands li:hover {
  background: #f0f6ff;
}
.examples {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
}
.examples span {
  color: #909399;
}
.examples .el-tag {
  cursor: pointer;
}
.hint {
  color: #909399;
  margin: 8px 0 0;
}
.report {
  margin-top: 14px;
  border: 1px solid #e3e7ec;
  border-radius: 6px;
  overflow: hidden;
}
.r-head {
  background: #f0f6ff;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.r-head span {
  color: #909399;
  font-size: 12px;
}
.report section {
  padding: 10px 12px;
  border-top: 1px solid #f0f2f5;
  line-height: 1.5;
}
.report h3 {
  font-size: 12px;
  font-weight: 600;
  color: #606266;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}
.big {
  font-size: 22px;
  font-weight: 600;
  color: #1F60A7;
  line-height: 1.3;
}
.muted {
  color: #909399;
}
.small {
  font-size: 12px;
}
.flist {
  list-style: none;
  padding: 0;
  margin: 4px 0 0;
}
.flist li {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}
.summary {
  margin: 0;
  padding: 10px 12px;
  background: #fafbfc;
  border-top: 1px solid #f0f2f5;
  line-height: 1.55;
}
.attr {
  color: #b0b3b8;
  font-size: 11px;
  margin: 10px 0 0;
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
  margin: 4px 0 0;
}
.controls {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}
.fault-card {
  margin: 12px 0;
  border: 1px solid #e3e7ec;
  border-radius: 6px;
  padding: 10px 12px;
}
.fc-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 15px;
}
.fc-head i {
  cursor: pointer;
  color: #909399;
}
.fc-stats {
  display: flex;
  gap: 18px;
  margin: 8px 0 4px;
}
.fc-stats > div {
  display: flex;
  flex-direction: column;
}
.fc-stats .big {
  font-size: 18px;
}
.chart {
  height: 170px;
  margin-top: 6px;
}
.rank-info {
  margin: 12px 0 6px;
}
.rank-table {
  width: 100%;
}
.cell-label {
  line-height: 1.3;
}
.cell-region {
  font-size: 11px;
  color: #909399;
  line-height: 1.3;
}
.fc-head .region {
  font-weight: 400;
  font-size: 13px;
}
.rank-table >>> tr {
  cursor: pointer;
}
.rank-table >>> tr.is-selected td {
  background: #fff1e6 !important;
}
.method {
  color: #909399;
  font-size: 12px;
  line-height: 1.5;
  margin: 10px 0 0;
}
.sc-map {
  flex: 1;
  position: relative;
  min-width: 0;
}
.map {
  position: absolute;
  inset: 0;
}
.qpopup {
  position: relative;
  min-width: 210px;
  background: #fff;
  border-radius: 6px;
  padding: 10px 12px 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
  font-size: 12px;
  line-height: 1.6;
}
.qpopup b {
  font-size: 15px;
}
.qpopup .el-icon-close {
  position: absolute;
  right: 8px;
  top: 8px;
  cursor: pointer;
  color: #909399;
}
.qpopup .el-button {
  margin-top: 8px;
}
.qpopup::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -7px;
  margin-left: -7px;
  border: 7px solid transparent;
  border-bottom: 0;
  border-top-color: #fff;
}
.sim-btn {
  margin-top: 8px;
}
.link {
  color: #1F60A7;
  cursor: pointer;
  margin-left: 4px;
  white-space: nowrap;
}
.legend {
  position: absolute;
  left: 12px;
  bottom: 34px;
  background: rgba(255, 255, 255, 0.94);
  border-radius: 6px;
  padding: 8px 10px;
  font-size: 12px;
  line-height: 1.8;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
  color: #303133;
}
.legend .line {
  display: inline-block;
  width: 18px;
  height: 3px;
  margin-right: 8px;
  vertical-align: middle;
}
.legend .dot {
  display: inline-block;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  margin: 0 12px 0 4px;
  vertical-align: middle;
}
.legend .ring {
  display: inline-block;
  width: 12px;
  height: 12px;
  border: 1.5px dashed #1F60A7;
  border-radius: 50%;
  margin: 0 9px 0 2px;
  vertical-align: middle;
}
.map >>> .ol-scale-line {
  left: auto;
  right: 8px;
  bottom: 30px;
}
</style>
