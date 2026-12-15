<!-- 情景地图：烈度分区、震中、断层迹线、受影响城镇（情景页、清单页共用） -->
<template>
  <div class="scenario-map">
    <div ref="map" class="map"></div>
    <div v-if="legend && bands" class="legend">
      <b>{{ $t('scenario.legendTitle') }}</b>
      <div v-for="c in classes" :key="c.level"><i class="sw" :style="{ background: c.color }"></i>{{ c.roman }} · {{ $t('scenario.mmi.' + c.key) }}</div>
      <div><i class="star">★</i>{{ $t('scenario.epicentre') }}</div>
      <div v-if="scenario && scenario.parts"><i class="line"></i>{{ $t('scenario.faultTrace') }}</div>
      <div v-if="towns && towns.length"><i class="town"></i>{{ $t('exposure.townsLegend') }}</div>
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
import { Style, Stroke, Fill, Text, RegularShape, Circle as CircleStyle } from 'ol/style'
import { defaults as defaultControls, ScaleLine } from 'ol/control'
import { MMI_CLASSES } from '@/utils/ipe'
import { fmtMw } from '@/utils/scenario'

const ESRI_ATTR = 'Tiles © <a href="https://www.esri.com" target="_blank">Esri</a>'
const DATA_ATTR = 'Earthquakes: <a href="https://www.emsc-csem.org" target="_blank">EMSC</a> · Faults: <a href="https://doi.org/10.13127/efsm20" target="_blank">EFSM20</a> · Towns: <a href="https://www.geonames.org" target="_blank">GeoNames</a> · IPE: Allen et al. (2012)'

export default {
  name: 'ScenarioMap',
  props: {
    scenario: { type: Object, default: null },
    bands: { type: Object, default: null },        // GeoJSON（等值面）
    towns: { type: Array, default: () => [] },     // 受影响城镇
    legend: { type: Boolean, default: true },
    townLabels: { type: Number, default: 12 }      // 标注名称的城镇数（按烈度排序后的前 N 个）
  },
  data() {
    return { classes: MMI_CLASSES }
  },
  watch: {
    scenario() { this.drawMarks() },
    bands() { this.drawBands() },
    towns() { this.drawTowns() }
  },
  mounted() {
    this.bandSource = new VectorSource()
    this.townSource = new VectorSource()
    this.markSource = new VectorSource()
    this.map = new Map({
      target: this.$refs.map,
      layers: [
        new TileLayer({ source: new XYZ({ url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', attributions: [ESRI_ATTR, DATA_ATTR], crossOrigin: 'anonymous', maxZoom: 16 }) }),
        new VectorLayer({ source: this.bandSource, opacity: 0.6, zIndex: 5 }),
        new TileLayer({ source: new XYZ({ url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', crossOrigin: 'anonymous', maxZoom: 16 }), zIndex: 8 }),
        new VectorLayer({ source: this.townSource, zIndex: 9, declutter: true }),
        new VectorLayer({ source: this.markSource, zIndex: 10 })
      ],
      controls: defaultControls({ attributionOptions: { collapsible: false } }).extend([new ScaleLine()]),
      view: new View({ center: fromLonLat([15, 45]), zoom: 4, minZoom: 3, maxZoom: 14 })
    })
    this.ro = new ResizeObserver(() => this.map.updateSize())
    this.ro.observe(this.$refs.map)
    this.drawMarks()
    this.drawBands()
    this.drawTowns()
  },
  beforeDestroy() {
    if (this.ro) this.ro.disconnect()
    if (this.map) this.map.setTarget(null)
  },
  methods: {
    getMap() {
      return this.map
    },
    drawBands() {
      if (!this.map) return
      this.bandSource.clear()
      if (!this.bands) return
      const feats = new GeoJSON().readFeatures(this.bands, { dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857' })
      feats.forEach(f => {
        const c = MMI_CLASSES.find(k => k.level === Math.min(9, f.get('level')))
        f.setStyle(new Style({ fill: new Fill({ color: c ? c.color : '#ccc' }), stroke: new Stroke({ color: 'rgba(80,80,80,0.5)', width: 0.6 }) }))
      })
      this.bandSource.addFeatures(feats)
      this.fit()
    },
    drawTowns() {
      if (!this.map) return
      this.townSource.clear()
      this.towns.forEach((t, i) => {
        const f = new Feature(new Point(fromLonLat([t.lon, t.lat])))
        const labelled = i < this.townLabels
        f.setStyle(new Style({
          image: new CircleStyle({ radius: labelled ? 4 : 3, fill: new Fill({ color: '#222' }), stroke: new Stroke({ color: '#fff', width: 1.2 }) }),
          text: labelled ? new Text({ text: t.name, offsetY: -11, font: '500 12px system-ui, sans-serif', fill: new Fill({ color: '#111' }), stroke: new Stroke({ color: '#fff', width: 3 }) }) : undefined,
          zIndex: this.towns.length - i
        }))
        this.townSource.addFeature(f)
      })
    },
    drawMarks() {
      if (!this.map) return
      this.markSource.clear()
      const s = this.scenario
      if (!s) return
      if (s.fault) {
        const f = new GeoJSON().readFeature(s.fault.feature, { dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857' })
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
      if (!this.bands) this.map.getView().animate({ center: fromLonLat([s.lon, s.lat]), zoom: 7, duration: 300 })
    },
    fit() {
      const ext = this.bandSource.getExtent()
      if (isFinite(ext[0])) this.map.getView().fit(ext, { padding: [30, 30, 30, 30], duration: 400, maxZoom: 10 })
    },
    focus(lon, lat) {
      this.map.getView().animate({ center: fromLonLat([lon, lat]), zoom: 10, duration: 400 })
    }
  }
}
</script>

<style scoped>
.scenario-map {
  position: relative;
  width: 100%;
  height: 100%;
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
.sw {
  display: inline-block;
  width: 14px;
  height: 14px;
  margin-right: 8px;
  vertical-align: -2px;
  border: 1px solid rgba(0, 0, 0, 0.2);
}
.star {
  color: #d7191c;
  font-style: normal;
  margin-right: 8px;
}
.line {
  display: inline-block;
  width: 16px;
  height: 3px;
  background: #8b0000;
  margin-right: 8px;
  vertical-align: middle;
}
.town {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #222;
  border: 1.5px solid #fff;
  box-shadow: 0 0 0 1px #999;
  margin: 0 10px 0 3px;
  vertical-align: middle;
}
.map >>> .ol-scale-line {
  left: auto;
  right: 8px;
  bottom: 30px;
}
</style>
