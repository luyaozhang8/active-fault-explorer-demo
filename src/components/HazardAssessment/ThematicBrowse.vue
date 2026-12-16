<!--
  专题浏览（嵌在项目浏览页中，URL 参数 view=thematic）
  按专题浏览演示版里的开放数据：断层（EFSM20 / NOAFaults / QAFI）、地震目录（欧洲 + 四个案例区）、城镇（GeoNames）。
  可检索、高级筛选、排序、分页；“加入列表”放进批量查看列表，“查看位置”/“在地图上查看”在弹窗地图里显示。
  原系统中的探槽、钻孔、样品等专题是项目内部资料，演示版不包含，只在专题树里列出并说明。
  状态（专题、关键词、筛选、排序、页码、批量列表）都写在 URL 中。
-->
<template>
  <div class="tb-page">
    <!-- 专题树 -->
    <div class="left">
      <span class="left-title">{{ $t('thematic.selectTheme') }}</span>
      <el-tree
        ref="tree"
        :data="treeData"
        :props="{ children: 'children', label: 'label' }"
        node-key="id"
        :current-node-key="theme"
        :default-expanded-keys="expanded"
        :expand-on-click-node="false"
        highlight-current
        @node-click="onNodeClick"
      >
        <span slot-scope="{ node, data }" :class="['tree-node', { legacy: data.legacy, group: data.group }]">
          <span class="tn-label">{{ node.label }}</span>
          <span v-if="data.count != null" class="count">{{ fmtInt(data.count) }}</span>
        </span>
      </el-tree>
    </div>

    <div class="right">
      <!-- 工具栏 -->
      <div class="top-group">
        <div class="tools">
          <div class="search-group">
            <i class="el-icon-search search-icon"></i>
            <el-input v-model="keyword" :placeholder="$t('thematic.searchPlaceholder.' + (themeKind || 'faults'))" :disabled="!isData" clearable @keyup.enter.native="applySearch" @clear="applySearch"></el-input>
            <el-divider direction="vertical"></el-divider>
            <el-button type="text" :disabled="!isData" @click="applySearch">{{ $t('common.search') }}</el-button>
          </div>
          <el-select v-model="sort" :disabled="!isData" class="sort-select" @change="v => setQuery({ sort: v, page: undefined })">
            <el-option v-for="o in sortOptions" :key="o.id" :label="$t('thematic.sort.' + o.id)" :value="o.id"></el-option>
          </el-select>
          <el-button class="tool-btn" :class="{ on: activeAdvCount > 0 }" :disabled="!isData" icon="el-icon-s-operation" @click="openAdvanced">
            {{ $t('search.advanced') }}<span v-if="activeAdvCount" class="badge">{{ activeAdvCount }}</span>
          </el-button>
        </div>
        <div ref="batch" class="batch">
          <el-button class="tool-btn batch-btn" icon="el-icon-location-outline" @click="listShow = !listShow">
            {{ $t('thematic.batchList') }}<span class="badge">{{ picks.length }}</span>
          </el-button>
          <!-- 批量查看列表：挂在按钮下方 -->
          <div v-if="listShow" class="view-list">
            <div class="vl-head">
              <span>{{ $t('thematic.batchList') }}（{{ picks.length }}）</span>
              <i class="el-icon-close vl-close" @click="listShow = false"></i>
            </div>
            <div class="vl-body">
              <p v-if="!picks.length" class="vl-empty">{{ $t('thematic.batchEmpty') }}</p>
              <div v-for="g in pickGroups" :key="g.kind">
                <div class="vl-group-title">{{ $t('thematic.themes.' + g.kind) }}</div>
                <div v-for="r in g.rows" :key="r.key" class="vl-item">
                  <span class="dot" :class="r.kind"></span>
                  <span class="vl-label" :title="r.title">{{ r.title }}</span>
                  <i class="el-icon-close vl-remove" :title="$t('thematic.remove')" @click="removePick(r.key)"></i>
                </div>
              </div>
            </div>
            <div class="vl-foot">
              <el-button size="small" :disabled="!picks.length" @click="clearPicks">{{ $t('thematic.clearList') }}</el-button>
              <el-button size="small" type="primary" :disabled="!pickRows.length" @click="openMap(pickRows)">{{ $t('thematic.viewOnMap') }}</el-button>
            </div>
          </div>
        </div>
      </div>

      <CatalogueStatus v-if="hasLive && catalogue" :catalogue="catalogue" class="cat"></CatalogueStatus>

      <!-- 表格 -->
      <div class="right-body">
        <div v-if="loading" class="state"><i class="el-icon-loading"></i> {{ $t('site.loading') }}</div>
        <div v-else-if="loadError" class="state warn">{{ $t('site.loadError') }}</div>
        <div v-else-if="!isData" class="state legacy-note">
          <i class="el-icon-lock"></i>
          <div>
            <b>{{ themeLabel }}</b>
            <p>{{ $t('thematic.legacyNote') }}</p>
          </div>
        </div>
        <el-table
          v-else
          :key="theme"
          :data="pageRows"
          border
          height="100%"
          :empty-text="$t('thematic.noMatch')"
          :header-cell-style="{ backgroundColor: '#D9E2ED', color: '#000000' }"
        >
          <el-table-column type="index" :index="i => (curPage - 1) * pageSize + i + 1" :label="$t('table.index')" width="64" align="center"></el-table-column>
          <el-table-column v-for="c in columns" :key="c.key" :label="$t(c.labelKey)" :min-width="c.width" :align="c.num ? 'right' : 'left'" show-overflow-tooltip>
            <template slot-scope="{ row }">
              <el-tag v-if="c.key === 'live'" v-show="row.live" size="mini" type="success">{{ $t('thematic.liveTag') }}</el-tag>
              <span v-else>{{ cell(row, c) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('table.actions')" width="230" align="center">
            <template slot-scope="{ row }">
              <el-button type="text" :icon="isPicked(row.key) ? 'el-icon-check' : 'el-icon-plus'" :disabled="isPicked(row.key)" @click="addPick(row)">
                {{ isPicked(row.key) ? $t('thematic.added') : $t('table.addToList') }}
              </el-button>
              <el-button type="text" icon="el-icon-location-outline" @click="openMap([row])">{{ $t('table.showLocation') }}</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div v-if="isData && !loading && !loadError" class="right-bottom">
        <div class="total-tip">
          {{ $t('thematic.totalRecords', { n: fmtInt(filtered.length), category: themeLabel }) }}
          <span v-if="filtered.length !== allRows.length" class="muted">{{ $t('thematic.ofTotal', { n: fmtInt(allRows.length) }) }}</span>
          <div class="muted src">{{ $t('thematic.sourceLabel') }}{{ sourceText }}</div>
        </div>
        <el-pagination
          background
          layout="prev, pager, next, jumper"
          :current-page="curPage"
          :page-size="pageSize"
          :total="filtered.length"
          @current-change="p => setQuery({ page: p > 1 ? String(p) : undefined })"
        ></el-pagination>
      </div>
    </div>

    <!-- 高级检索 -->
    <el-dialog :visible.sync="advShow" :title="$t('search.advanced') + ' · ' + themeLabel" width="480px" append-to-body>
      <el-form label-width="170px" size="small" @submit.native.prevent>
        <el-form-item v-for="f in advFields" :key="f.k" :label="$t('thematic.adv.' + f.k)">
          <el-date-picker v-if="f.type === 'date'" v-model="advDraft[f.k]" type="date" value-format="yyyy-MM-dd" style="width: 100%"></el-date-picker>
          <el-input v-else v-model="advDraft[f.k]" :placeholder="f.ph || ''" clearable></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button size="small" @click="resetAdvanced">{{ $t('thematic.reset') }}</el-button>
        <el-button size="small" type="primary" @click="applyAdvanced">{{ $t('common.confirm') }}</el-button>
      </span>
    </el-dialog>

    <!-- 地图查看 -->
    <el-dialog :visible.sync="mapShow" :title="$t('thematic.mapTitle', { n: mapRows.length })" width="min(1100px, 92vw)" top="6vh" append-to-body @opened="drawMap">
      <div class="map-wrap">
        <div ref="map" class="tb-map"></div>
        <div class="map-list">
          <div v-for="r in mapRows" :key="r.key" class="ml-item" :title="$t('thematic.zoomTo')" @click="zoomTo(r)">
            <span class="dot" :class="r.kind"></span>
            <span class="ml-label">{{ r.title }}</span>
            <a class="ml-site" :title="$t('thematic.openSiteCheck')" @click.stop="openSiteCheck(r)"><i class="el-icon-aim"></i></a>
          </div>
        </div>
      </div>
      <p class="muted small">{{ $t('thematic.mapNote') }}</p>
    </el-dialog>
  </div>
</template>

<script>
import 'ol/ol.css'
import OlMap from 'ol/Map'
import View from 'ol/View'
import TileLayer from 'ol/layer/Tile'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import Feature from 'ol/Feature'
import Point from 'ol/geom/Point'
import MultiLineString from 'ol/geom/MultiLineString'
import { fromLonLat } from 'ol/proj'
import { Style, Stroke, Fill, Circle as CircleStyle, RegularShape, Text } from 'ol/style'
import { createEmpty, extend, isEmpty } from 'ol/extent'
import BaseLayerSource from '@/components/omap/js/BaseLayerSource'
import CatalogueStatus from '@/components/CatalogueStatus.vue'
import { loadAnalysisDataCached, catalogueModeOf, traceMidpoint } from '@/utils/faultAnalysis'
import { loadTowns } from '@/utils/scenario'

// 有开放数据的专题；children 为数据库 / 案例区
const DATA_THEMES = [
  { id: 'faults', kind: 'faults', children: [
    { id: 'faults_EFSM20' }, { id: 'faults_NOAFaults' }, { id: 'faults_QAFI' }
  ] },
  { id: 'quakes', kind: 'quakes', children: [
    { id: 'quakes_eu' }, { id: 'quakes_vienna' }, { id: 'quakes_italy' }, { id: 'quakes_corinth' }, { id: 'quakes_murcia' }
  ] },
  { id: 'towns', kind: 'towns' }
]
// 原系统专题（项目内部调查资料，演示版不含）
const LEGACY = ['remoteSensing', 'seismoGeology', 'microGeomorphology', 'trench', 'drilling', 'samples', 'geophysics', 'geochemistry', 'volcano', 'rawData']

// 各专题的表格列（labelKey 为 i18n 键；num 为数值列，digits 为小数位）
const COLUMNS = {
  faults: [
    { key: 'code', labelKey: 'fields.code', width: 100 },
    { key: 'name', labelKey: 'fields.name', width: 190 },
    { key: 'db', labelKey: 'thematic.col.db', width: 110 },
    { key: 'type', labelKey: 'fields.faultType', width: 170 },
    { key: 'lengthKm', labelKey: 'fields.lengthKm', width: 110, num: true, digits: 1 },
    { key: 'mwMax', labelKey: 'fields.mwMax', width: 150, num: true, digits: 2 },
    { key: 'slipRate', labelKey: 'fields.slipRate', width: 170, num: true, digits: 2 }
  ],
  quakes: [
    { key: 'time', labelKey: 'fields.time', width: 180 },
    { key: 'magText', labelKey: 'fields.mag', width: 100, num: true },
    { key: 'depthKm', labelKey: 'fields.depthKm', width: 100, num: true, digits: 1 },
    { key: 'region', labelKey: 'fields.region', width: 230 },
    { key: 'id', labelKey: 'fields.eventId', width: 170 },
    { key: 'live', labelKey: 'thematic.col.live', width: 110 }
  ],
  towns: [
    { key: 'name', labelKey: 'fields.name', width: 220 },
    { key: 'cc', labelKey: 'thematic.col.country', width: 90 },
    { key: 'lat', labelKey: 'map.lat', width: 110, num: true, digits: 4 },
    { key: 'lon', labelKey: 'map.lon', width: 110, num: true, digits: 4 },
    { key: 'pop', labelKey: 'thematic.col.pop', width: 130, num: true, int: true }
  ]
}

const byNum = (k, dir = -1) => (a, b) => dir * (num(a[k]) - num(b[k]))
// 排序选项（第一项为默认）
const SORTS = {
  faults: [
    { id: 'code', cmp: (a, b) => a.code.localeCompare(b.code) },
    { id: 'lengthDesc', cmp: byNum('lengthKm') },
    { id: 'mwDesc', cmp: byNum('mwMax') },
    { id: 'slipDesc', cmp: byNum('slipRate') }
  ],
  quakes: [
    { id: 'timeDesc', cmp: (a, b) => (a.time < b.time ? 1 : a.time > b.time ? -1 : 0) },
    { id: 'magDesc', cmp: byNum('mag') }
  ],
  towns: [
    { id: 'popDesc', cmp: byNum('pop') },
    { id: 'name', cmp: (a, b) => a.name.localeCompare(b.name) }
  ]
}

// 高级检索字段：k 为 URL 参数名；数值字段缺失的记录在筛选时排除
const ADV = {
  faults: [
    { k: 'lenMin', number: true, test: (r, v) => r.lengthKm != null && r.lengthKm >= v },
    { k: 'lenMax', number: true, test: (r, v) => r.lengthKm != null && r.lengthKm <= v },
    { k: 'mwMin', number: true, test: (r, v) => r.mwMax != null && r.mwMax >= v },
    { k: 'slipMin', number: true, test: (r, v) => r.slipRate != null && r.slipRate >= v }
  ],
  quakes: [
    { k: 'magMin', number: true, test: (r, v) => r.mag >= v },
    { k: 'magMax', number: true, test: (r, v) => r.mag <= v },
    { k: 'depthMax', number: true, test: (r, v) => r.depthKm != null && r.depthKm <= v },
    { k: 'from', type: 'date', test: (r, v) => r.date >= v },
    { k: 'to', type: 'date', test: (r, v) => r.date <= v }
  ],
  towns: [
    { k: 'popMin', number: true, test: (r, v) => r.pop >= v },
    { k: 'cc', ph: 'AT, IT, GR, ES', test: (r, v) => v.toUpperCase().split(/[\s,，]+/).filter(Boolean).includes(r.cc) }
  ]
}
const ALL_ADV_KEYS = [].concat(...Object.values(ADV).map(l => l.map(f => f.k)))

function num(v) {
  return v == null || isNaN(v) ? -Infinity : Number(v)
}

export default {
  name: 'ThematicBrowse',
  components: { CatalogueStatus },
  data() {
    return {
      loading: true,
      loadError: false,
      ready: 0, // 数据就绪后 +1，触发依赖数据的计算属性（数据本身不放进响应式系统）
      catalogue: null,
      townsSource: '',
      keyword: '',
      sort: '',
      pageSize: 20,
      listShow: false,
      advShow: false,
      advDraft: {},
      mapShow: false,
      mapRows: []
    }
  },
  computed: {
    q() {
      return this.$route.query
    },
    theme() {
      const t = this.q.theme
      return t && (LEGACY.includes(t) || this.findTheme(t)) ? t : 'faults'
    },
    themeKind() {
      const n = this.findTheme(this.theme)
      return n ? n.kind : null
    },
    isData() {
      return !!this.themeKind
    },
    expanded() {
      const n = this.findTheme(this.theme)
      return n && n.parent ? [n.parent] : LEGACY.includes(this.theme) ? ['_legacy'] : ['faults']
    },
    // 专题树：数据专题带记录数；原系统专题单独一组、置灰
    treeData() {
      this.ready // eslint-disable-line no-unused-expressions
      const data = DATA_THEMES.map(t => ({
        id: t.id,
        label: this.$t('thematic.themes.' + t.id),
        count: this.countOf(t.id),
        children: t.children && t.children.map(c => ({ id: c.id, label: this.$t('thematic.sub.' + c.id), count: this.countOf(c.id) }))
      }))
      data.push({
        id: '_legacy',
        group: true,
        label: this.$t('thematic.legacyGroup'),
        children: LEGACY.map(id => ({ id, label: this.$t('thematic.categories.' + id), legacy: true }))
      })
      return data
    },
    themeLabel() {
      if (LEGACY.includes(this.theme)) return this.$t('thematic.categories.' + this.theme)
      return this.$t((this.theme.includes('_') ? 'thematic.sub.' : 'thematic.themes.') + this.theme)
    },
    // 只有欧洲目录有 EMSC 实时补齐；案例区目录不显示目录状态
    hasLive() {
      return this.theme === 'quakes' || this.theme === 'quakes_eu'
    },
    columns() {
      const cols = COLUMNS[this.themeKind] || []
      return this.hasLive ? cols : cols.filter(c => c.key !== 'live')
    },
    sortOptions() {
      return SORTS[this.themeKind] || []
    },
    advFields() {
      return ADV[this.themeKind] || []
    },
    activeAdvCount() {
      return this.advFields.filter(f => this.q[f.k] != null && this.q[f.k] !== '').length
    },
    // 当前专题的全部记录
    allRows() {
      this.ready // eslint-disable-line no-unused-expressions
      return this.rowsOf(this.theme)
    },
    filtered() {
      let rows = this.allRows
      const kw = String(this.q.q || '').trim().toLowerCase()
      if (kw) rows = rows.filter(r => r.search.includes(kw))
      for (const f of this.advFields) {
        const raw = this.q[f.k]
        if (raw == null || raw === '') continue
        const v = f.number ? Number(raw) : String(raw)
        if (f.number && isNaN(v)) continue
        rows = rows.filter(r => f.test(r, v))
      }
      const s = this.sortOptions.find(o => o.id === this.q.sort) || this.sortOptions[0]
      return s ? rows.slice().sort(s.cmp) : rows
    },
    pageCount() {
      return Math.max(1, Math.ceil(this.filtered.length / this.pageSize))
    },
    curPage() {
      return Math.min(Math.max(1, parseInt(this.q.page, 10) || 1), this.pageCount)
    },
    pageRows() {
      return this.filtered.slice((this.curPage - 1) * this.pageSize, this.curPage * this.pageSize)
    },
    sourceText() {
      if (this.themeKind === 'towns') return this.townsSource
      const set = new Set()
      for (const r of this.allRows) { set.add(r.source); if (set.size > 3) break }
      return [...set].filter(Boolean).join('；')
    },
    // 批量查看列表（URL 参数 pick，以 | 分隔记录键）
    picks() {
      return String(this.q.pick || '').split('|').filter(Boolean)
    },
    pickRows() {
      this.ready // eslint-disable-line no-unused-expressions
      return this.picks.map(k => this.rowByKey(k)).filter(Boolean)
    },
    pickGroups() {
      return ['faults', 'quakes', 'towns']
        .map(kind => ({ kind, rows: this.pickRows.filter(r => r.kind === kind) }))
        .filter(g => g.rows.length)
    }
  },
  watch: {
    theme: { immediate: true, handler() { this.syncControls() } },
    'q.q'() { this.syncControls() },
    'q.sort'() { this.syncControls() },
    '$i18n.locale'() {
      // 断层类型的译名在建索引时生成
      if (this.raw) this.index = this.buildIndex(this.raw.ad, this.raw.towns)
      this.ready++
    }
  },
  async mounted() {
    // 点击列表以外的地方时收起批量查看列表
    this.onDocClick = e => {
      if (this.listShow && this.$refs.batch && !this.$refs.batch.contains(e.target)) this.listShow = false
    }
    document.addEventListener('mousedown', this.onDocClick)
    try {
      const base = process.env.BASE_URL + 'data/'
      const [ad, towns] = await Promise.all([loadAnalysisDataCached(base, catalogueModeOf(this.q)), loadTowns(base)])
      // 大数据对象不放入 data()，避免 Vue 深度监听
      this.raw = { ad, towns }
      this.index = this.buildIndex(ad, towns)
      this.catalogue = ad.catalogue
      this.townsSource = towns.source
      this.ready++
    } catch (e) {
      console.error(e)
      this.loadError = true
    }
    this.loading = false
    this.$nextTick(() => this.$refs.tree && this.$refs.tree.setCurrentKey(this.theme))
  },
  beforeDestroy() {
    document.removeEventListener('mousedown', this.onDocClick)
    this.destroyMap()
  },
  methods: {
    findTheme(id) {
      for (const t of DATA_THEMES) {
        if (t.id === id) return { id: t.id, kind: t.kind, parent: null }
        for (const c of t.children || []) if (c.id === id) return { id: c.id, kind: t.kind, parent: t.id }
      }
      return null
    },
    setQuery(patch) {
      const q = { ...this.q, ...patch }
      Object.keys(q).forEach(k => (q[k] === undefined || q[k] === '') && delete q[k])
      this.$router.replace({ query: q }).catch(() => {})
    },
    syncControls() {
      this.keyword = this.q.q || ''
      const opts = SORTS[this.themeKind] || []
      this.sort = opts.some(o => o.id === this.q.sort) ? this.q.sort : (opts[0] ? opts[0].id : '')
      this.$nextTick(() => this.$refs.tree && this.$refs.tree.setCurrentKey(this.theme))
    },
    onNodeClick(data) {
      if (data.group || data.id === this.theme) return
      // 切换专题：清空关键词、筛选、排序和页码；保留页面、批量列表与目录模式
      const keep = { view: this.q.view, theme: data.id, pick: this.q.pick, cat: this.q.cat }
      Object.keys(keep).forEach(k => keep[k] === undefined && delete keep[k])
      this.$router.replace({ query: keep }).catch(() => {})
    },
    applySearch() {
      this.setQuery({ q: this.keyword.trim() || undefined, page: undefined })
    },
    fmtInt(n) {
      return Number(n).toLocaleString(this.$i18n.locale)
    },

    /* ---------------- 记录 ---------------- */
    buildIndex(ad, towns) {
      const faults = ad.faults.map(f => {
        const p = f.props
        // EFSM20 为类型代码（N/R/LL/RL），NOAFaults 为运动学文字，QAFI 无此字段
        const type = p.faultType ? this.$t('faultTypes.' + p.faultType) : (p.kinematics || '')
        return {
          kind: 'faults', key: 'f:' + f.uid, db: f.db, code: p.code || '', name: p.name || '',
          type, lengthKm: p.lengthKm, mwMax: p.mwMax, slipRate: p.slipRate, source: p.source, fault: f,
          title: [p.code, p.name].filter(Boolean).join(' · ') || f.label,
          search: [p.code, p.name, p.section, p.setting, f.db, type].filter(Boolean).join(' ').toLowerCase()
        }
      })
      const toRow = qk => ({
        kind: 'quakes', key: 'q:' + qk.id, id: qk.id, time: qk.time, date: qk.date, mag: qk.mag,
        magText: qk.mag.toFixed(1) + ' ' + (qk.magType || ''), depthKm: qk.depthKm, region: qk.region,
        live: qk.live, lon: qk.lon, lat: qk.lat, source: 'EMSC',
        title: `M${qk.mag.toFixed(1)} · ${String(qk.time).slice(0, 16)} · ${qk.region || ''}`,
        search: [qk.id, qk.region, qk.date].join(' ').toLowerCase()
      })
      const quakesEu = ad.quakes.map(toRow)
      const quakesArea = {}
      ad.areas.forEach(a => { quakesArea[a.id] = a.quakes.map(toRow) })
      const townRows = towns.rows.map(t => ({
        kind: 'towns', key: `t:${t.cc}:${t.name}`, name: t.name, cc: t.cc, lon: t.lon, lat: t.lat, pop: t.pop,
        title: `${t.name} (${t.cc})`, search: (t.name + ' ' + t.cc).toLowerCase()
      }))
      const byKey = new Map()
      ;[faults, quakesEu, ...Object.values(quakesArea), townRows].forEach(list => list.forEach(r => { if (!byKey.has(r.key)) byKey.set(r.key, r) }))
      return { faults, quakesEu, quakesArea, towns: townRows, byKey }
    },
    rowsOf(id) {
      const ix = this.index
      if (!ix) return []
      if (id === 'faults') return ix.faults
      if (id.startsWith('faults_')) return ix.faults.filter(r => r.db === id.slice(7))
      // 地震总表：欧洲目录 + 案例区目录（同一事件只出现一次）
      if (id === 'quakes') {
        const seen = new Set()
        return ix.quakesEu.concat(...Object.values(ix.quakesArea)).filter(r => !seen.has(r.key) && seen.add(r.key))
      }
      if (id === 'quakes_eu') return ix.quakesEu
      if (id.startsWith('quakes_')) return ix.quakesArea[id.slice(7)] || []
      if (id === 'towns') return ix.towns
      return []
    },
    countOf(id) {
      return this.index ? this.rowsOf(id).length : null
    },
    rowByKey(k) {
      return this.index ? this.index.byKey.get(k) || null : null
    },
    cell(row, c) {
      const v = row[c.key]
      if (v == null || v === '') return '—'
      if (c.int) return this.fmtInt(v)
      if (c.digits != null && typeof v === 'number') return v.toFixed(c.digits)
      return v
    },

    /* ---------------- 批量列表 ---------------- */
    isPicked(k) {
      return this.picks.includes(k)
    },
    addPick(row) {
      if (!this.isPicked(row.key)) this.setQuery({ pick: this.picks.concat(row.key).join('|') })
    },
    removePick(k) {
      this.setQuery({ pick: this.picks.filter(x => x !== k).join('|') || undefined })
    },
    clearPicks() {
      this.setQuery({ pick: undefined })
    },

    /* ---------------- 高级检索 ---------------- */
    openAdvanced() {
      this.advDraft = Object.fromEntries(this.advFields.map(f => [f.k, this.q[f.k] || '']))
      this.advShow = true
    },
    applyAdvanced() {
      const patch = { page: undefined }
      this.advFields.forEach(f => { patch[f.k] = String(this.advDraft[f.k] || '').trim() || undefined })
      this.setQuery(patch)
      this.advShow = false
    },
    resetAdvanced() {
      const patch = { page: undefined }
      ALL_ADV_KEYS.forEach(k => { patch[k] = undefined })
      this.setQuery(patch)
      this.advShow = false
    },

    /* ---------------- 地图弹窗 ---------------- */
    openMap(rows) {
      this.mapRows = rows
      this.listShow = false
      if (this.mapShow && this.olMap) this.drawMap()
      this.mapShow = true
    },
    drawMap() {
      if (!this.olMap) {
        const [base, ref] = BaseLayerSource.gray
        this.olSource = new VectorSource()
        this.olMap = new OlMap({
          target: this.$refs.map,
          layers: [new TileLayer({ source: base }), new TileLayer({ source: ref }), new VectorLayer({ source: this.olSource, style: f => this.styleOf(f) })],
          view: new View({ center: fromLonLat([15, 47]), zoom: 4, minZoom: 2, maxZoom: 15 })
        })
      }
      this.olSource.clear()
      const ext = createEmpty()
      for (const r of this.mapRows) {
        const geom = r.kind === 'faults'
          ? new MultiLineString(r.fault.parts.map(p => p.map(c => fromLonLat(c))))
          : new Point(fromLonLat([r.lon, r.lat]))
        this.olSource.addFeature(new Feature({ geometry: geom, row: r }))
        extend(ext, geom.getExtent())
      }
      this.olMap.updateSize()
      if (!isEmpty(ext)) this.olMap.getView().fit(ext, { padding: [60, 60, 60, 60], maxZoom: 10 })
    },
    styleOf(f) {
      const r = f.get('row')
      const text = new Text({
        text: r.kind === 'quakes' ? 'M' + r.mag.toFixed(1) : r.kind === 'faults' ? (r.code || r.name) : r.name,
        font: '12px sans-serif',
        offsetY: -14,
        fill: new Fill({ color: '#1b1b1b' }),
        stroke: new Stroke({ color: '#fff', width: 3 })
      })
      if (r.kind === 'faults') return new Style({ stroke: new Stroke({ color: '#d7301f', width: 3 }), text })
      if (r.kind === 'quakes') {
        return new Style({
          image: new CircleStyle({ radius: 4 + Math.max(0, r.mag - 2) * 2, fill: new Fill({ color: 'rgba(255,140,0,0.75)' }), stroke: new Stroke({ color: '#7a3b00', width: 1 }) }),
          text
        })
      }
      return new Style({
        image: new RegularShape({ points: 4, radius: 7, angle: Math.PI / 4, fill: new Fill({ color: '#1f60a7' }), stroke: new Stroke({ color: '#fff', width: 1.5 }) }),
        text
      })
    },
    zoomTo(r) {
      if (!this.olMap) return
      const f = this.olSource.getFeatures().find(x => x.get('row') === r)
      if (f) this.olMap.getView().fit(f.getGeometry().getExtent(), { padding: [80, 80, 80, 80], maxZoom: 11, duration: 300 })
    },
    destroyMap() {
      if (this.olMap) {
        this.olMap.setTarget(null)
        this.olMap = null
      }
    },
    // 在场地查询中查看该位置（断层取迹线中点）
    openSiteCheck(r) {
      const [lon, lat] = r.kind === 'faults' ? traceMidpoint(r.fault) : [r.lon, r.lat]
      const query = { tab: 'site', lon: lon.toFixed(4), lat: lat.toFixed(4) }
      if (this.q.cat) query.cat = this.q.cat
      this.mapShow = false
      this.$router.push({ path: '/siteCheck', query })
    }
  }
}
</script>

<style scoped>
.tb-page {
  display: flex;
  height: calc(100vh - 68px - 36px);
  margin: 18px;
}
.left {
  width: 270px;
  flex: none;
  padding: 16px;
  background: #fff;
  border-radius: 6px;
  overflow-y: auto;
  box-sizing: border-box;
}
.left-title {
  font-size: 14px;
  color: #777;
}
.left /deep/ .el-tree {
  margin-top: 8px;
}
.left /deep/ .el-tree-node__content {
  height: 36px;
  border-radius: 6px;
}
.left /deep/ .el-tree-node.is-current > .el-tree-node__content {
  background: #ecf6ff;
}
.tree-node {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: 1;
  min-width: 0;
  padding-right: 8px;
  font-size: 15px;
  color: #303030;
}
.tn-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tree-node .count {
  flex: none;
  margin-left: 8px;
  font-size: 12px;
  color: #999;
}
.tree-node.group {
  font-size: 13px;
  color: #999;
}
.tree-node.legacy {
  font-size: 14px;
  color: #aaa;
}
.right {
  flex: 1;
  min-width: 0;
  margin-left: 16px;
  display: flex;
  flex-direction: column;
}
.top-group {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}
.tools {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  min-width: 0;
}
.search-group {
  display: flex;
  align-items: center;
  width: 440px;
  max-width: 100%;
  height: 40px;
  background: #eee;
  border-radius: 6px;
}
.search-icon {
  margin-left: 14px;
  color: #777;
}
.search-group /deep/ .el-input__inner {
  background: transparent;
  border: none;
  color: #181818;
}
.search-group .el-button {
  padding: 0 14px 0 6px;
  font-size: 15px;
  color: #181818;
}
.sort-select {
  width: 200px;
}
.sort-select /deep/ .el-input__inner {
  height: 40px;
  background: #eee;
  border: none;
  border-radius: 6px;
  font-size: 15px;
  color: #181818;
}
.tool-btn {
  height: 40px;
  padding: 0 14px;
  border-radius: 6px;
  font-size: 15px;
  background: #eee;
  border: none;
  color: #181818;
}
.tool-btn.on {
  color: #1f60a7;
}
.badge {
  display: inline-block;
  min-width: 18px;
  padding: 0 5px;
  margin-left: 6px;
  line-height: 18px;
  font-size: 12px;
  border-radius: 9px;
  background: #1f60a7;
  color: #fff;
}
.batch {
  position: relative;
  flex: none;
}
.batch-btn {
  background: #fff;
  border: 1px solid #e3e3e3;
  color: #1f60a7;
}
.view-list {
  position: absolute;
  right: 0;
  top: 48px;
  z-index: 20;
  width: 360px;
  background: #fff;
  border-radius: 6px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.16);
}
.vl-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  font-size: 16px;
  font-weight: 600;
  border-bottom: 1px solid #eee;
}
.vl-close {
  cursor: pointer;
  color: #999;
}
.vl-body {
  max-height: 340px;
  overflow-y: auto;
  padding: 4px 16px 8px;
}
.vl-empty {
  color: #999;
  font-size: 13px;
  line-height: 1.6;
}
.vl-group-title {
  margin: 10px 0 2px;
  font-size: 13px;
  color: #777;
}
.vl-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 0;
  font-size: 14px;
}
.vl-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.vl-remove {
  flex: none;
  color: #999;
  cursor: pointer;
}
.vl-remove:hover {
  color: #e5534b;
}
.vl-foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 10px 16px;
  border-top: 1px solid #eee;
}
.cat {
  margin-top: 10px;
}
.right-body {
  flex: 1;
  min-height: 0;
  margin-top: 14px;
}
.state {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 24px;
  background: #fff;
  border-radius: 6px;
  color: #555;
}
.state.warn {
  color: #c0392b;
}
.legacy-note {
  align-items: flex-start;
  gap: 14px;
}
.legacy-note i {
  margin-top: 2px;
  font-size: 22px;
  color: #999;
}
.legacy-note p {
  max-width: 680px;
  margin: 6px 0 0;
  line-height: 1.6;
}
.right-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding-top: 12px;
}
.total-tip {
  font-size: 14px;
  color: #555;
}
.muted {
  color: #999;
}
.src {
  margin-top: 2px;
  font-size: 12px;
}
.small {
  font-size: 12px;
}
.map-wrap {
  display: flex;
  gap: 12px;
  height: 62vh;
}
.tb-map {
  flex: 1;
  min-width: 0;
  border-radius: 4px;
  overflow: hidden;
}
.map-list {
  width: 270px;
  overflow-y: auto;
  padding-left: 12px;
  border-left: 1px solid #eee;
}
.ml-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 4px;
  font-size: 13px;
  border-radius: 4px;
  cursor: pointer;
}
.ml-item:hover {
  background: #f2f6fb;
}
.ml-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ml-site {
  color: #1f60a7;
}
.dot {
  flex: none;
  width: 10px;
  height: 10px;
  border-radius: 50%;
}
.dot.faults {
  height: 3px;
  border-radius: 0;
  background: #d7301f;
}
.dot.quakes {
  background: rgba(255, 140, 0, 0.85);
}
.dot.towns {
  width: 8px;
  height: 8px;
  border-radius: 1px;
  background: #1f60a7;
  transform: rotate(45deg);
}
</style>
