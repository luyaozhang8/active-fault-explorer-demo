<!--
  专题制图（三种成果图共用）：
    survey   城市活动断层探测成果图：查询点、50 km 范围、断层、地震
    impact   地震影响预评估成果图：烈度分区、震中、断层、受影响城镇
    activity 断层活动性成果图：EFSM20 断层按附近地震次数着色
  所有参数编码在 URL 中；“开始制图”生成 A4 横版 300 dpi 版面，可导出 PNG / PDF
-->
<template>
  <div class="cm-page">
    <aside class="cm-panel">
      <div class="cm-head">
        <h2>{{ $t('charting.titles.' + routeId) }}</h2>
        <span class="records" @click="$router.push({ name: 'mapsRecords', query: { from: routeId } })">
          <img src="@/assets/img/计算记录.png" alt="">{{ $t('charting.records') }}
        </span>
      </div>
      <p class="lead">{{ $t('charting.maker.lead.' + kind) }}</p>
      <CatalogueStatus v-if="kind !== 'impact'" :catalogue="catalogue"></CatalogueStatus>

      <div v-if="loading" class="state"><i class="el-icon-loading"></i> {{ $t('site.loading') }}</div>
      <template v-else>
        <!-- 1. 图件内容 -->
        <div class="type_title"><img src="@/assets/img/类型配置.png" alt="">{{ $t('charting.maker.content') }}</div>

        <template v-if="kind === 'survey'">
          <el-row :gutter="12">
            <el-col :span="12"><label>{{ $t('emergency.lat') }}</label><el-input v-model="siteLat" size="small" @change="onSiteInput"></el-input></el-col>
            <el-col :span="12"><label>{{ $t('emergency.lon') }}</label><el-input v-model="siteLon" size="small" @change="onSiteInput"></el-input></el-col>
          </el-row>
          <p class="hint">{{ $t('charting.maker.clickMap') }}</p>
          <div class="chips">
            <span v-for="e in examples" :key="e.id" class="chip" @click="setSite(e.lon, e.lat, true)">{{ $t('site.examples.' + e.id) }}</span>
          </div>
          <p v-if="report" class="summary">{{ siteSummary }}</p>
        </template>

        <template v-else-if="kind === 'impact'">
          <div v-if="scenario" class="scn">
            <b>{{ scenarioName }}</b>
            <span>{{ scenarioLine }}</span>
            <router-link class="link" :to="{ path: '/scenario', query: scenarioQ }">{{ $t('charting.maker.editScenario') }}</router-link>
          </div>
          <p v-else class="hint">{{ $t('charting.maker.noScenario') }}</p>
          <div class="chips">
            <span class="chip" @click="setScenario({ src: 'emsc', id: NORCIA_ID })">{{ $t('scenario.exampleQuake') }}</span>
            <span class="chip" @click="setScenario({ src: 'fault', fault: 'ITCF00Q' })">{{ $t('scenario.exampleFault') }}</span>
            <span v-if="lastScenario" class="chip" @click="setScenario(lastScenario)">{{ $t('charting.maker.lastScenario') }}</span>
          </div>
          <p v-if="scenario && !scenarioInRange" class="warn">{{ $t('scenario.outOfRange', { mw: fmtMw(scenario.mw), min: '5.0', max: '7.9' }) }}</p>
        </template>

        <template v-else>
          <label>{{ $t('charting.maker.radius') }}</label>
          <el-radio-group v-model="radius" size="small" @change="onActivityChange">
            <el-radio-button :label="10">10 km</el-radio-button>
            <el-radio-button :label="20">20 km</el-radio-button>
            <el-radio-button :label="30">30 km</el-radio-button>
          </el-radio-group>
          <label>{{ $t('charting.maker.area') }}</label>
          <el-select v-model="area" size="small" style="width: 100%" @change="onActivityChange">
            <el-option :label="$t('charting.maker.europe')" value="europe"></el-option>
            <el-option v-for="a in areas" :key="a.id" :label="$t('site.areas.' + a.id)" :value="a.id"></el-option>
          </el-select>
        </template>

        <!-- 2. 制图范围 -->
        <div class="type_title"><img src="@/assets/img/制图范围.png" alt="">{{ $t('charting.extent') }}</div>
        <el-radio-group v-model="extMode" class="ext" @change="onExtMode">
          <el-radio label="view">{{ $t('charting.maker.extView') }}</el-radio>
          <el-radio label="content">{{ $t('charting.maker.extContent.' + kind) }}</el-radio>
          <el-radio label="box">{{ $t('charting.maker.extBox') }}</el-radio>
        </el-radio-group>
        <div v-if="extMode === 'box'" class="boxrow">
          <el-button size="mini" :type="drawing ? 'warning' : 'default'" icon="el-icon-crop" @click="startBox">{{ drawing ? $t('charting.maker.drawing') : $t('charting.maker.drawBox') }}</el-button>
          <span v-if="bbox" class="muted">{{ bboxText }}</span>
        </div>

        <!-- 3. 图面信息 -->
        <div class="type_title"><img src="@/assets/img/图面信息.png" alt="">{{ $t('charting.mapInfo') }}</div>
        <label>{{ $t('charting.mapTitle') }}</label>
        <el-input v-model="info.title" size="small" :placeholder="defaultTitle" @change="syncUrl"></el-input>
        <el-row :gutter="12">
          <el-col :span="12">
            <label>{{ $t('charting.mapDate') }}</label>
            <el-date-picker v-model="info.date" type="date" size="small" value-format="yyyy-MM-dd" style="width: 100%" @change="syncUrl"></el-date-picker>
          </el-col>
          <el-col :span="12">
            <label>{{ $t('charting.cartographer') }}</label>
            <el-input v-model="info.author" size="small" :placeholder="$t('charting.enterCartographer')" @change="syncUrl"></el-input>
          </el-col>
        </el-row>
        <label>{{ $t('charting.organisation') }}</label>
        <el-input v-model="info.org" size="small" :placeholder="$t('charting.enterOrganisation')" @change="syncUrl"></el-input>
        <el-checkbox v-model="overview" class="ov" @change="syncUrl">{{ $t('charting.maker.overview') }}</el-checkbox>

        <el-button class="startbtn" type="primary" :disabled="!ready || rendering" :loading="rendering" @click="generate">{{ $t('charting.start') }}</el-button>
        <p v-if="error" class="warn">{{ error }}</p>
      </template>
    </aside>

    <div class="cm-map">
      <div ref="map" class="map"></div>
      <div v-if="extMode === 'box' && drawing" class="drawtip">{{ $t('charting.maker.drawTip') }}</div>
    </div>

    <!-- 版面预览与导出 -->
    <el-dialog :visible.sync="preview" width="min(1180px, 92vw)" top="4vh" :title="$t('charting.maker.preview')" append-to-body>
      <img v-if="previewUrl" :src="previewUrl" class="preview" alt="">
      <span slot="footer">
        <span class="muted small">{{ $t('charting.maker.exportNote') }}</span>
        <el-button size="small" icon="el-icon-picture-outline" @click="savePng">PNG (300 dpi)</el-button>
        <el-button size="small" type="primary" icon="el-icon-document" @click="savePdf">PDF (A4)</el-button>
      </span>
    </el-dialog>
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
import { circular, fromExtent } from 'ol/geom/Polygon'
import { fromLonLat, toLonLat, transformExtent } from 'ol/proj'
import { buffer as bufferExtent, getWidth, getHeight, getCenter } from 'ol/extent'
import { Style, Stroke, Fill, Text, RegularShape, Circle as CircleStyle } from 'ol/style'
import { defaults as defaultControls, ScaleLine } from 'ol/control'
import DragBox from 'ol/interaction/DragBox'
import { loadAnalysisDataCached, siteReport, rankFaults, CASE_AREAS, catalogueModeOf } from '@/utils/faultAnalysis'
import CatalogueStatus from '@/components/CatalogueStatus.vue'
import { MMI_CLASSES, inRange, toRoman, predictMMI } from '@/utils/ipe'
import { resolveScenario, scenarioQuery, modelOf, fmtMw, loadTowns, computeExposure, lastScenarioQuery } from '@/utils/scenario'
import { computeIntensity } from '@/utils/intensityClient'
import { renderMap, composeLayout, exportPng, exportPdf } from '@/utils/mapLayout'
import { addRecord, thumbnailOf } from '@/utils/mapRecords'

const NORCIA_ID = '20161030_0000029'
const EUROPE = [-25, 34, 45, 72]
const BASE_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}'
const REF_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
// Esri 服务元数据中的 copyrightText
const ESRI_COPYRIGHT = 'Esri, HERE, Garmin, (c) OpenStreetMap contributors, and the GIS user community'
// 主图尺寸（mm），与 mapLayout 版面一致
const MAP_MM = [200, 158]
const OVERVIEW_MM = [66, 36]
const CSS_TO_MM = 25.4 / 96

// 断层活动性分级（与“断层活动性”页一致）
const ACTIVITY_CLASSES = [
  { min: 50, color: '#7f0000', label: '≥ 50' },
  { min: 20, color: '#d7301f', label: '20–49' },
  { min: 5, color: '#fc8d59', label: '5–19' },
  { min: 1, color: '#fdcc8a', label: '1–4' }
]
const QUAKE_IN = 'rgba(230,92,0,0.9)'
const QUAKE_OUT = 'rgba(58,123,213,0.5)'
const quakeRadius = mag => Math.max(2, (mag - 3.5) * 2.2)

const styleCache = {}
function quakeStyle(mag, color) {
  const key = color + Math.round(mag * 2)
  if (!styleCache[key]) {
    styleCache[key] = new Style({
      image: new CircleStyle({ radius: quakeRadius(mag), fill: new Fill({ color }), stroke: new Stroke({ color: 'rgba(255,255,255,0.8)', width: 0.6 }) })
    })
  }
  return styleCache[key]
}

const KIND_OF_ROUTE = { activeFaultSurvey: 'survey', lossAssessmentMaps: 'impact', riskScreeningMaps: 'activity' }

export default {
  name: 'ChartMaker',
  components: { CatalogueStatus },
  props: {
    routeId: { type: String, required: true }
  },
  data() {
    return {
      NORCIA_ID,
      loading: true,
      error: '',
      // survey
      siteLon: '',
      siteLat: '',
      report: null,
      examples: [
        { id: 'norcia', lon: 13.0935, lat: 42.7926 },
        { id: 'aigio', lon: 22.0846, lat: 38.25 },
        { id: 'lorca', lon: -1.6987, lat: 37.6772 },
        { id: 'vienna', lon: 16.3738, lat: 48.2082 }
      ],
      // impact
      scenario: null,
      scenarioQ: null,
      result: null,
      exposure: null,
      lastScenario: null,
      catalogue: null, // 历史目录的数据状态（ad 不放入 data，单独保存这一项）
      // activity
      radius: 20,
      countMap: null,
      area: 'italy',
      areas: CASE_AREAS,
      // 范围与图面信息
      extMode: 'content',
      bbox: null,
      drawing: false,
      info: { title: '', date: new Date().toISOString().slice(0, 10), org: '', author: '' },
      overview: true,
      // 输出
      rendering: false,
      preview: false,
      previewUrl: ''
    }
  },
  computed: {
    kind() {
      return KIND_OF_ROUTE[this.routeId]
    },
    scenarioInRange() {
      return this.scenario && inRange(this.scenario.mw)
    },
    ready() {
      if (this.kind === 'survey') return !!this.report
      if (this.kind === 'impact') return !!this.result
      return !!this.countMap
    },
    scenarioName() {
      const s = this.scenario
      if (!s) return ''
      if (s.source === 'emsc') return `${s.region} ${s.date} M${fmtMw(s.mw)}`
      if (s.source === 'fault') return this.$t('scenario.faultName', { fault: s.faultLabel, mw: fmtMw(s.mw) })
      return s.manualName || this.$t('scenario.manualName', { mw: fmtMw(s.mw) })
    },
    scenarioLine() {
      const s = this.scenario
      const model = modelOf(s) === 'rrup' ? this.$t('checklist.modelRrup') : this.$t('checklist.modelRhyp')
      return `Mw ${fmtMw(s.mw)} · ${s.depthKm} km · ${model}`
    },
    siteSummary() {
      const r = this.report
      const n = r.local ? r.local.quakes.length : r.quakes.length
      return this.$t('charting.maker.siteSummary', {
        fault: r.nearest ? r.nearest.fault.label : '—',
        d: r.nearest ? r.nearest.distKm.toFixed(1) : '—',
        n
      })
    },
    defaultTitle() {
      const base = this.$t('charting.titles.' + this.routeId)
      if (this.kind === 'impact' && this.scenario) return `${base}: ${this.scenarioName}`
      if (this.kind === 'survey' && this.report) {
        const ex = this.examples.find(e => Math.abs(e.lon - this.report.lon) < 1e-3 && Math.abs(e.lat - this.report.lat) < 1e-3)
        return `${base}: ${ex ? this.$t('site.examples.' + ex.id) : this.report.lat.toFixed(3) + ', ' + this.report.lon.toFixed(3)}`
      }
      if (this.kind === 'activity') return `${base}: ${this.area === 'europe' ? this.$t('charting.maker.europe') : this.$t('site.areas.' + this.area)}`
      return base
    },
    bboxText() {
      return this.bbox.map(v => v.toFixed(2)).join(', ')
    }
  },
  mounted() {
    this.init()
  },
  beforeDestroy() {
    this.teardown()
  },
  methods: {
    /* ---------------- 初始化 ---------------- */
    async init() {
      const q = this.$route.query
      this.restoreQuery(q)
      this.initMap()
      try {
        const base = process.env.BASE_URL + 'data/'
        this.ad = await loadAnalysisDataCached(base, catalogueModeOf(q))
        this.catalogue = this.ad.catalogue
        if (this.kind === 'impact') this.towns = (await loadTowns(base)).rows
      } catch (e) {
        console.error(e)
        this.error = this.$t('site.loadError')
        this.loading = false
        return
      }
      this.loading = false
      this.lastScenario = lastScenarioQuery()
      if (this.kind === 'survey') {
        this.addFaults(f => true)
        const lon = Number(q.lon)
        const lat = Number(q.lat)
        if (isFinite(lon) && isFinite(lat) && q.lon != null) this.setSite(lon, lat, false)
        else this.setSite(this.examples[0].lon, this.examples[0].lat, false)
      } else if (this.kind === 'impact') {
        const sq = q.src ? q : this.lastScenario || { src: 'emsc', id: NORCIA_ID }
        await this.setScenario(sq, false)
      } else {
        this.addFaults(f => f.db === 'EFSM20')
        this.computeActivity()
      }
      this.applyExtent(true)
      // 从制图记录“重新出图”：URL 带 gen=1，加载完成后直接生成版面
      if (q.gen === '1') {
        const { gen, ...rest } = this.$route.query // eslint-disable-line no-unused-vars
        this.$router.replace({ query: rest }).catch(() => {})
        this.$nextTick(() => this.generate())
      }
    },
    restoreQuery(q) {
      if (q.ext && ['view', 'content', 'box'].includes(q.ext)) this.extMode = q.ext
      if (q.bbox) {
        const b = String(q.bbox).split(',').map(Number)
        if (b.length === 4 && b.every(isFinite)) this.bbox = b
      }
      if (q.title) this.info.title = q.title
      if (q.date) this.info.date = q.date
      if (q.org) this.info.org = q.org
      if (q.author) this.info.author = q.author
      if (q.ov === '0') this.overview = false
      if (q.r && [10, 20, 30].includes(Number(q.r))) this.radius = Number(q.r)
      if (q.area) this.area = q.area
    },
    teardown() {
      if (this.ro) this.ro.disconnect()
      if (this.map) this.map.setTarget(null)
      this.map = null
    },
    initMap() {
      this.baseSource = new XYZ({ url: BASE_URL, crossOrigin: 'anonymous', maxZoom: 16, attributions: 'Basemap: ' + ESRI_COPYRIGHT })
      this.refSource = new XYZ({ url: REF_URL, crossOrigin: 'anonymous', maxZoom: 16 })
      this.faultSource = new VectorSource()
      this.quakeSource = new VectorSource()
      this.bandSource = new VectorSource()
      this.townSource = new VectorSource()
      this.markSource = new VectorSource()
      this.boxSource = new VectorSource()
      this.countMap = null
      this.map = new Map({
        target: this.$refs.map,
        layers: [...this.makeLayers(), new VectorLayer({ source: this.boxSource, zIndex: 50, style: new Style({ stroke: new Stroke({ color: '#d7191c', width: 2, lineDash: [8, 5] }) }) })],
        controls: defaultControls({ attributionOptions: { collapsible: false } }).extend([new ScaleLine()]),
        view: new View({ center: fromLonLat([13, 43]), zoom: 7, minZoom: 3, maxZoom: 14 })
      })
      this.ro = new ResizeObserver(() => this.map && this.map.updateSize())
      this.ro.observe(this.$refs.map)
      this.map.on('singleclick', e => {
        if (this.kind !== 'survey' || this.drawing) return
        const [lon, lat] = toLonLat(e.coordinate)
        this.setSite(lon, lat, false)
      })
      this.map.on('moveend', () => {
        if (this.extMode === 'view' && !this.fitting) {
          this.bbox = this.viewBbox()
          this.syncUrl()
        }
        this.fitting = false
      })
      this.dragBox = new DragBox()
      this.dragBox.on('boxend', () => {
        const ext = this.dragBox.getGeometry().getExtent()
        this.bbox = transformExtent(ext, 'EPSG:3857', 'EPSG:4326').map(v => Math.round(v * 1e4) / 1e4)
        this.map.removeInteraction(this.dragBox)
        this.drawing = false
        this.showBox()
        this.syncUrl()
      })
    },

    // 图层（交互地图与离屏导出共用同一组数据源；每次调用生成新的图层实例）
    makeLayers({ base = true } = {}) {
      const layers = []
      if (base) layers.push(new TileLayer({ source: this.baseSource, zIndex: 0 }))
      layers.push(new VectorLayer({ source: this.bandSource, opacity: 0.6, zIndex: 5 }))
      // 影响图由本图层标注城镇，不叠加底图注记，避免地名重复
      if (base && this.kind !== 'impact') layers.push(new TileLayer({ source: this.refSource, zIndex: 8 }))
      layers.push(new VectorLayer({ source: this.quakeSource, zIndex: 9 }))
      layers.push(new VectorLayer({ source: this.faultSource, zIndex: 10, style: f => this.faultStyle(f) }))
      layers.push(new VectorLayer({ source: this.townSource, zIndex: 11, declutter: true }))
      layers.push(new VectorLayer({ source: this.markSource, zIndex: 20 }))
      return layers
    },
    faultStyle(f) {
      if (this.kind === 'activity') {
        const n = this.countMap ? this.countMap[f.get('uid')] || 0 : 0
        const c = ACTIVITY_CLASSES.find(k => n >= k.min)
        return new Style({ stroke: new Stroke({ color: c ? c.color : '#b8bec6', width: c ? 2.6 : 1.1 }), zIndex: n })
      }
      if (this.kind === 'impact') return new Style({ stroke: new Stroke({ color: 'rgba(120,120,120,0.55)', width: 1 }) })
      return new Style({ stroke: new Stroke({ color: 'rgba(192,57,43,0.85)', width: 1.6 }) })
    },
    addFaults(filter) {
      const fmt = new GeoJSON()
      const feats = []
      this.ad.faults.filter(filter).forEach(f => {
        const ft = fmt.readFeature(f.feature, { dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857' })
        ft.set('uid', f.uid)
        ft.set('db', f.db)
        feats.push(ft)
      })
      this.faultSource.addFeatures(feats)
    },

    /* ---------------- 城市活动断层探测：场地 ---------------- */
    onSiteInput() {
      const lon = Number(this.siteLon)
      const lat = Number(this.siteLat)
      if (isFinite(lon) && isFinite(lat) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) this.setSite(lon, lat, true)
    },
    setSite(lon, lat, fit) {
      lon = Math.round(lon * 1e4) / 1e4
      lat = Math.round(lat * 1e4) / 1e4
      this.siteLon = String(lon)
      this.siteLat = String(lat)
      const r = siteReport(this.ad, lon, lat)
      this.report = r
      // 地震：50 km 内（有详细目录时用详细目录）为橙色，其余为浅蓝
      this.quakeSource.clear()
      const inside = r.local ? r.local.quakes : r.quakes
      const ids = new Set(inside.map(q => q.id))
      const ext = bufferExtent(fromLonLat([lon, lat]).concat(fromLonLat([lon, lat])), 400000)
      const [w, s, e, n] = transformExtent(ext, 'EPSG:3857', 'EPSG:4326')
      const feats = []
      this.ad.quakes.forEach(q => {
        if (ids.has(q.id) || q.lon < w || q.lon > e || q.lat < s || q.lat > n) return
        const f = new Feature(new Point(fromLonLat([q.lon, q.lat])))
        f.setStyle(quakeStyle(q.mag, QUAKE_OUT))
        feats.push(f)
      })
      inside.forEach(q => {
        const f = new Feature(new Point(fromLonLat([q.lon, q.lat])))
        f.setStyle(quakeStyle(q.mag, QUAKE_IN))
        feats.push(f)
      })
      this.quakeSource.addFeatures(feats)
      // 查询点、50 km 范围、最近断层
      this.markSource.clear()
      const ring = new Feature(circular([lon, lat], r.quakeRadiusKm * 1000, 128).transform('EPSG:4326', 'EPSG:3857'))
      ring.setStyle(new Style({ stroke: new Stroke({ color: '#1F60A7', width: 1.5, lineDash: [6, 4] }), fill: new Fill({ color: 'rgba(31,96,167,0.06)' }) }))
      this.markSource.addFeature(ring)
      this.siteExtent = ring.getGeometry().getExtent()
      if (r.nearest) {
        const nf = new GeoJSON().readFeature(r.nearest.fault.feature, { dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857' })
        nf.setStyle([new Style({ stroke: new Stroke({ color: '#ffffff', width: 6 }) }), new Style({ stroke: new Stroke({ color: '#8b0000', width: 3.5 }) })])
        this.markSource.addFeature(nf)
      }
      const pt = new Feature(new Point(fromLonLat([lon, lat])))
      pt.setStyle(new Style({ image: new CircleStyle({ radius: 6, fill: new Fill({ color: '#1F60A7' }), stroke: new Stroke({ color: '#fff', width: 2.5 }) }) }))
      this.markSource.addFeature(pt)
      this.syncUrl()
      if (fit || this.extMode === 'content') this.applyExtent(true)
    },

    /* ---------------- 地震影响预评估：情景 ---------------- */
    async setScenario(q, fit = true) {
      const s = resolveScenario(this.ad, q)
      this.scenario = s
      this.result = null
      this.exposure = null
      this.bandSource.clear()
      this.townSource.clear()
      this.markSource.clear()
      if (!s) return
      this.scenarioQ = scenarioQuery(s)
      this.syncUrl()
      // 断层迹线与震中
      if (s.fault) {
        const f = new GeoJSON().readFeature(s.fault.feature, { dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857' })
        f.setStyle([new Style({ stroke: new Stroke({ color: '#ffffff', width: 6 }) }), new Style({ stroke: new Stroke({ color: '#8b0000', width: 3 }) })])
        this.markSource.addFeature(f)
      }
      const ep = new Feature(new Point(fromLonLat([s.lon, s.lat])))
      ep.setStyle(new Style({ image: new RegularShape({ points: 5, radius: 11, radius2: 5, fill: new Fill({ color: '#d7191c' }), stroke: new Stroke({ color: '#fff', width: 1.5 }) }) }))
      this.markSource.addFeature(ep)
      if (!inRange(s.mw)) return
      const r = await computeIntensity(s)
      if (s !== this.scenario) return
      this.result = r
      const feats = new GeoJSON().readFeatures(r.bands, { dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857' })
      feats.forEach(f => {
        const c = MMI_CLASSES.find(k => k.level === Math.min(9, f.get('level')))
        f.setStyle(new Style({ fill: new Fill({ color: c ? c.color : '#ccc' }), stroke: new Stroke({ color: 'rgba(80,80,80,0.5)', width: 0.6 }) }))
      })
      this.bandSource.addFeatures(feats)
      // 受影响城镇：VI 度及以上全部绘出，标注规则见下
      this.exposure = computeExposure(s, this.towns)
      const shown = this.exposure.towns.filter(t => t.level >= 6)
      // 标注：烈度最高的 3 个 + 人口最多的 9 个（避免只标出震中附近的小村）
      const top3 = shown.slice(0, 3)
      const label = new Set([...top3, ...[...shown].sort((a, b) => b.pop - a.pop).filter(t => !top3.includes(t)).slice(0, 9)])
      shown.forEach((t, i) => {
        const f = new Feature(new Point(fromLonLat([t.lon, t.lat])))
        const labelled = label.has(t)
        f.setStyle(new Style({
          image: new CircleStyle({ radius: labelled ? 3.5 : 2.2, fill: new Fill({ color: '#222' }), stroke: new Stroke({ color: '#fff', width: 1 }) }),
          text: labelled ? new Text({ text: t.name, offsetY: -11, font: '600 13px "Segoe UI", Arial, sans-serif', fill: new Fill({ color: '#111' }), stroke: new Stroke({ color: '#fff', width: 3 }) }) : undefined,
          zIndex: labelled ? 10000 - i : shown.length - i
        }))
        this.townSource.addFeature(f)
      })
      // V 度区：只标出人口最多的 10 个城镇，作为方位参考
      this.exposure.towns.filter(x => x.level === 5).sort((a, b) => b.pop - a.pop).slice(0, 10).forEach(x => {
        const f = new Feature(new Point(fromLonLat([x.lon, x.lat])))
        f.setStyle(new Style({
          image: new CircleStyle({ radius: 2.5, fill: new Fill({ color: '#555' }), stroke: new Stroke({ color: '#fff', width: 1 }) }),
          text: new Text({ text: x.name, offsetY: -10, font: '500 12px "Segoe UI", Arial, sans-serif', fill: new Fill({ color: '#333' }), stroke: new Stroke({ color: '#fff', width: 3 }) }),
          zIndex: 5000
        }))
        this.townSource.addFeature(f)
      })
      if (fit || this.extMode === 'content') this.applyExtent(true)
    },

    /* ---------------- 断层活动性 ---------------- */
    computeActivity() {
      const m = {}
      rankFaults(this.ad, this.radius).forEach(x => { m[x.fault.uid] = x.count })
      this.countMap = m
      this.faultSource.changed()
    },
    onActivityChange() {
      this.computeActivity()
      this.syncUrl()
      if (this.extMode === 'content') this.applyExtent(true)
    },

    /* ---------------- 制图范围 ---------------- */
    contentExtent() {
      if (this.kind === 'survey') return this.siteExtent ? bufferExtent(this.siteExtent, getWidth(this.siteExtent) * 0.08) : null
      if (this.kind === 'impact') {
        const e = this.bandSource.getExtent()
        if (isFinite(e[0])) {
          // 烈度分区通常延伸到 V 度边界，范围取 VI 度及以上区域外扩一些，保证震中区域清晰
          const inner = this.bandSource.getFeatures().filter(f => f.get('level') >= 6)
          if (inner.length) {
            let ext = inner[0].getGeometry().getExtent().slice()
            inner.forEach(f => { const g = f.getGeometry().getExtent(); ext = [Math.min(ext[0], g[0]), Math.min(ext[1], g[1]), Math.max(ext[2], g[2]), Math.max(ext[3], g[3])] })
            return bufferExtent(ext, Math.max(getWidth(ext), getHeight(ext)) * 0.35)
          }
          return e
        }
        return this.scenario ? bufferExtent(fromLonLat([this.scenario.lon, this.scenario.lat]).concat(fromLonLat([this.scenario.lon, this.scenario.lat])), 120000) : null
      }
      const a = this.area === 'europe' ? EUROPE : (CASE_AREAS.find(x => x.id === this.area) || {}).bbox
      return a ? transformExtent(a, 'EPSG:4326', 'EPSG:3857') : null
    },
    targetExtent() {
      if (this.extMode === 'content') return this.contentExtent()
      if (this.bbox) return transformExtent(this.bbox, 'EPSG:4326', 'EPSG:3857')
      return this.map.getView().calculateExtent(this.map.getSize())
    },
    applyExtent(fit) {
      if (!this.map) return
      this.showBox()
      const ext = this.extMode === 'view' && !this.bbox ? null : this.targetExtent()
      if (fit && ext) {
        this.fitting = true
        this.map.getView().fit(ext, { padding: [20, 20, 20, 20], duration: 300 })
      }
    },
    onExtMode() {
      if (this.extMode === 'view') this.bbox = this.viewBbox()
      if (this.extMode === 'box' && !this.bbox) this.bbox = this.viewBbox()
      this.applyExtent(this.extMode !== 'view')
      this.syncUrl()
    },
    viewBbox() {
      const e = this.map.getView().calculateExtent(this.map.getSize())
      return transformExtent(e, 'EPSG:3857', 'EPSG:4326').map(v => Math.round(v * 1e4) / 1e4)
    },
    startBox() {
      if (this.drawing) {
        this.map.removeInteraction(this.dragBox)
        this.drawing = false
        return
      }
      this.drawing = true
      this.map.addInteraction(this.dragBox)
    },
    showBox() {
      this.boxSource.clear()
      if (this.extMode === 'box' && this.bbox) {
        this.boxSource.addFeature(new Feature(fromExtent(transformExtent(this.bbox, 'EPSG:4326', 'EPSG:3857'))))
      }
    },

    /* ---------------- URL 状态 ---------------- */
    syncUrl() {
      if (!this.map) return
      const q = { ext: this.extMode }
      if (this.extMode !== 'content' && this.bbox) q.bbox = this.bbox.join(',')
      if (this.kind === 'survey' && this.report) Object.assign(q, { lon: this.siteLon, lat: this.siteLat })
      if (this.kind === 'impact' && this.scenarioQ) Object.assign(q, this.scenarioQ)
      if (this.kind === 'activity') Object.assign(q, { r: String(this.radius), area: this.area })
      if (this.info.title) q.title = this.info.title
      if (this.info.date) q.date = this.info.date
      if (this.info.org) q.org = this.info.org
      if (this.info.author) q.author = this.info.author
      if (!this.overview) q.ov = '0'
      if (this.$route.query.cat === 'snapshot') q.cat = 'snapshot' // 历史目录模式（见 CatalogueStatus）
      Object.keys(q).forEach(k => q[k] === undefined && delete q[k])
      const cur = this.$route.query
      const same = Object.keys(q).length === Object.keys(cur).length && Object.keys(q).every(k => String(q[k]) === String(cur[k]))
      if (!same) this.$router.replace({ query: q }).catch(() => {})
    },

    /* ---------------- 版面 ---------------- */
    legend() {
      const t = (k, p) => this.$t(k, p)
      const mmR = mag => quakeRadius(mag) * CSS_TO_MM
      if (this.kind === 'impact') {
        const items = [{ heading: t('charting.maker.lg.mmi') }]
        ;[...MMI_CLASSES].sort((a, b) => b.level - a.level).forEach(c => items.push({ symbol: { type: 'fill', color: c.color, opacity: 0.6 }, label: `${c.roman} · ${t('scenario.mmi.' + c.key)}` }))
        items.push({ heading: t('charting.maker.lg.other') })
        items.push({ symbol: { type: 'star', color: '#d7191c' }, label: t('scenario.epicentre') })
        if (this.scenario.fault) items.push({ symbol: { type: 'line', color: '#8b0000', width: 0.8, halo: true }, label: t('charting.maker.lg.scenarioFault') })
        items.push({ symbol: { type: 'line', color: 'rgba(120,120,120,0.7)', width: 0.3 }, label: t('charting.maker.lg.otherFaults') })
        items.push({ symbol: { type: 'dot', color: '#222', r: 0.9 }, label: t('charting.maker.lg.towns') })
        items.push({ symbol: { type: 'dot', color: '#555', r: 0.65 }, label: t('charting.maker.lg.townsV') })
        return { title: '', items, note: t('charting.maker.lg.impactNote', { s: this.sigmaRange() }) }
      }
      if (this.kind === 'survey') {
        return {
          title: '',
          items: [
            { symbol: { type: 'dot', color: '#1F60A7', r: 1.4 }, label: t('charting.maker.lg.site') },
            { symbol: { type: 'ring', color: '#1F60A7', fill: 'rgba(31,96,167,0.08)' }, label: t('site.legend.radius', { r: 50 }) },
            { symbol: { type: 'line', color: '#8b0000', width: 0.9, halo: true }, label: t('charting.maker.lg.nearest') },
            { symbol: { type: 'line', color: 'rgba(192,57,43,0.85)', width: 0.42 }, label: t('site.legend.faults') },
            { heading: t('charting.maker.lg.quakes') },
            { symbol: { type: 'dot', color: QUAKE_IN, r: mmR(5.5) }, label: t('charting.maker.lg.quakesIn') },
            { symbol: { type: 'dot', color: QUAKE_OUT, r: mmR(5.5) }, label: t('charting.maker.lg.quakesOut') },
            { symbol: { type: 'dot', color: '#888', r: mmR(4.5) }, label: 'M 4.5' },
            { symbol: { type: 'dot', color: '#888', r: mmR(5.5) }, label: 'M 5.5' },
            { symbol: { type: 'dot', color: '#888', r: mmR(6.5) }, label: 'M 6.5' }
          ],
          note: this.report.local ? t('charting.maker.lg.localCatalogue', { m: this.report.local.area.minMag.toFixed(1) }) : t('charting.maker.lg.catalogue')
        }
      }
      return {
        title: t('site.legend.activity', { r: this.radius }),
        items: [
          ...ACTIVITY_CLASSES.map(c => ({ symbol: { type: 'line', color: c.color, width: 0.75 }, label: c.label })),
          { symbol: { type: 'line', color: '#b8bec6', width: 0.3 }, label: '0' }
        ],
        note: t('charting.maker.lg.activityNote')
      }
    },
    sigmaRange() {
      const s = this.scenario
      return predictMMI(modelOf(s), s.mw, s.depthKm).sigma.toFixed(2) + '–' + predictMMI(modelOf(s), s.mw, 100).sigma.toFixed(2)
    },
    subtitle(extent) {
      const t = (k, p) => this.$t(k, p)
      if (this.kind === 'impact') {
        return t('charting.maker.sub.impact', { name: this.scenarioName, line: this.scenarioLine, max: toRoman(this.result.maxMMI), n: this.exposure.towns.filter(x => x.level >= 6).length })
      }
      if (this.kind === 'survey') {
        return t('charting.maker.sub.survey', { lat: Number(this.siteLat).toFixed(4), lon: Number(this.siteLon).toFixed(4) }) + ' · ' + this.siteSummary
      }
      // 只统计图幅范围内的断层
      const n = rankFaults(this.ad, this.radius, transformExtent(extent, 'EPSG:3857', 'EPSG:4326')).length
      return t('charting.maker.sub.activity', { r: this.radius, n })
    },
    sources() {
      const t = k => this.$t('charting.maker.src.' + k)
      const efsm = `${t('faults')}: EFSM20 — European Fault-Source Model 2020 (EFEHR/INGV), doi:10.13127/efsm20, CC BY 4.0`
      // 历史目录的数据状态：快照截至日期，以及实时补齐（如有）
      const c = this.ad && this.ad.catalogue
      const cs = !c ? '' : c.mode === 'snapshot' || c.error ? this.$t('catStatus.mapSnapshot', { d: c.snapshotEnd })
        : this.$t('catStatus.mapLive', { d: c.snapshotEnd, n: c.added, t: String(c.checkedAt).replace('T', ' ').slice(0, 16) })
      const emsc = `${t('quakes')}: EMSC-CSEM, SeismicPortal FDSN event service (seismicportal.eu), CC BY 4.0${cs ? '; ' + cs : ''}`
      const base = `${t('basemap')}: Esri World Light Gray Canvas — ${ESRI_COPYRIGHT}`
      if (this.kind === 'survey') {
        return [
          efsm,
          `${t('faults')}: NOAFaults v7.0 (National Observatory of Athens), CC BY 4.0; QAFI v4 (IGME), CC BY-SA 4.0`,
          emsc,
          base
        ]
      }
      if (this.kind === 'impact') {
        return [
          `${t('ipe')}: Allen, Wald & Worden (2012), J. Seismol. 16, 409–433`,
          efsm,
          emsc,
          `${t('towns')}: GeoNames cities1000 (geonames.org), CC BY 4.0`,
          base
        ]
      }
      return [efsm, emsc, base]
    },
    async generate() {
      this.error = ''
      this.rendering = true
      try {
        const extent = this.targetExtent()
        if (!extent) throw new Error(this.$t('charting.maker.noExtent'))
        const main = await renderMap({ layers: this.makeLayers(), extent, widthMm: MAP_MM[0], heightMm: MAP_MM[1] })
        let overview = null
        if (this.overview) {
          // 概览图：主图范围外扩，至少覆盖约 1500 km
          const me = main.info.extent
          const span = Math.max(getWidth(me), getHeight(me), 1500000)
          const c = getCenter(me)
          const ovExt = [c[0] - span, c[1] - span * 0.66, c[0] + span, c[1] + span * 0.66]
          const ov = await renderMap({ layers: [new TileLayer({ source: this.baseSource }), new TileLayer({ source: this.refSource })], extent: ovExt, widthMm: OVERVIEW_MM[0], heightMm: OVERVIEW_MM[1] })
          const oe = ov.info.extent
          const px = x => (x - oe[0]) / (oe[2] - oe[0]) * ov.canvas.width
          const py = y => (oe[3] - y) / (oe[3] - oe[1]) * ov.canvas.height
          overview = { ...ov, box: [px(me[0]), py(me[3]), px(me[2]), py(me[1])] }
        }
        const t = (k, p) => this.$t(k, p)
        const canvas = composeLayout({
          title: this.info.title || this.defaultTitle,
          subtitle: this.subtitle(main.info.extent),
          mapWidthMm: MAP_MM[0],
          mapHeightMm: MAP_MM[1],
          main,
          overview,
          legend: this.legend(),
          sources: this.sources(),
          disclaimer: t('scenario.disclaimer'),
          info: { date: this.info.date, org: this.info.org, author: this.info.author },
          labels: {
            legend: t('charting.maker.lg.title'),
            overview: t('charting.maker.overviewTitle'),
            crs: t('charting.maker.crs'),
            crsText: t('charting.maker.crsText'),
            sources: t('charting.maker.sourcesTitle'),
            disclaimer: t('scenario.disclaimerTitle'),
            scaleNote: t('charting.maker.scaleNote'),
            date: t('charting.mapDate'),
            org: t('charting.organisation'),
            author: t('charting.cartographer'),
            generated: t('charting.maker.generated')
          }
        })
        this.layoutCanvas = canvas
        this.previewUrl = canvas.toDataURL('image/jpeg', 0.85)
        this.preview = true
        this.saveRecord('done', main.info.extent, thumbnailOf(canvas))
      } catch (e) {
        console.error(e)
        this.error = e && e.name === 'SecurityError' ? this.$t('charting.maker.corsError') : this.$t('charting.maker.renderError')
        this.saveRecord('failed', null, '')
      }
      this.rendering = false
    },
    // 写一条制图记录（见 utils/mapRecords.js）
    saveRecord(status, extent3857, thumb) {
      let bbox = this.bbox
      try {
        const e = extent3857 || this.targetExtent()
        if (e) bbox = transformExtent(e, 'EPSG:3857', 'EPSG:4326').map(v => Math.round(v * 1000) / 1000)
      } catch (err) {
        // 范围无法计算时保留用户框选的范围
      }
      const { gen, ...query } = this.$route.query // eslint-disable-line no-unused-vars
      addRecord({
        routeId: this.routeId,
        status,
        title: this.info.title || this.defaultTitle,
        bbox: bbox || null,
        org: this.info.org,
        author: this.info.author,
        mapDate: this.info.date,
        query,
        thumb
      })
    },
    fileName(ext) {
      const base = (this.info.title || this.defaultTitle).replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '_').slice(0, 80)
      return `${base}.${ext}`
    },
    savePng() {
      return exportPng(this.layoutCanvas, this.fileName('png'))
    },
    savePdf() {
      return exportPdf(this.layoutCanvas, this.fileName('pdf'), { title: this.info.title || this.defaultTitle })
    },
    fmtMw(v) {
      return fmtMw(v)
    }
  }
}
</script>

<style scoped>
.cm-page {
  position: absolute;
  top: 68px;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  min-width: 900px;
}
.cm-panel {
  width: clamp(340px, 28vw, 420px);
  flex-shrink: 0;
  background: #fff;
  padding: 14px 18px 24px;
  box-sizing: border-box;
  overflow-y: auto;
  font-size: 13px;
  color: #303133;
}
.cm-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
}
.cm-head h2 {
  font-size: 18px;
  line-height: 1.3;
  margin: 0;
  font-weight: 600;
}
.records {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  font-weight: 500;
  white-space: nowrap;
}
.records img {
  width: 18px;
}
.lead {
  color: #606266;
  line-height: 1.5;
  margin: 6px 0 4px;
}
.type_title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  font-weight: 600;
  margin: 16px 0 6px;
  color: #081E49;
}
.type_title img {
  width: 20px;
}
.cm-panel > label,
.cm-panel .el-col > label {
  display: block;
  margin: 8px 0 4px;
  color: #606266;
}
.hint {
  color: #909399;
  font-size: 12px;
  margin: 6px 0;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 6px 0;
}
.chip {
  padding: 3px 10px;
  border-radius: 12px;
  background: #eef3f9;
  color: #1F60A7;
  cursor: pointer;
  font-size: 12px;
}
.chip:hover {
  background: #dce8f5;
}
.summary,
.scn {
  background: #f5f7fa;
  border-radius: 6px;
  padding: 8px 10px;
  line-height: 1.5;
  margin: 6px 0;
}
.scn {
  display: flex;
  flex-direction: column;
}
.link {
  color: #1F60A7;
  font-size: 12px;
}
.ext {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ext .el-radio {
  margin-right: 0;
}
.boxrow {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  font-size: 12px;
}
.ov {
  margin-top: 12px;
}
.startbtn {
  display: block;
  width: 100%;
  margin-top: 18px;
}
.warn {
  color: #b42318;
  background: #fde8e8;
  padding: 6px 8px;
  border-radius: 4px;
  line-height: 1.5;
}
.state {
  padding: 20px 0;
  color: #606266;
}
.muted {
  color: #909399;
}
.small {
  font-size: 12px;
  margin-right: 12px;
}
.cm-map {
  flex: 1;
  position: relative;
  min-width: 0;
}
.map {
  position: absolute;
  inset: 0;
}
.drawtip {
  position: absolute;
  top: 12px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  padding: 6px 14px;
  border-radius: 14px;
  font-size: 13px;
}
.preview {
  width: 100%;
  display: block;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.2);
}
</style>
