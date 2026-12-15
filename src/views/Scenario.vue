<!-- 地震情景：真实地震（EMSC）或断层情景，Allen et al. (2012) 预测烈度分区 + 城镇暴露 -->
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
          <!-- EMSC 实时地震：选择一次最近的地震生成情景 -->
          <LiveQuakes :days="liveDays" :min-mag="liveMinMag" @open="openLive" @params="setLiveParams"></LiveQuakes>
        </template>

        <template v-else>
          <div class="kind-row">
            <div class="kind" :class="[scenario.source, { live: scenario.live }]">{{ $t('scenario.kind.' + kindKey(scenario)) }}</div>
            <a class="to-list" @click="open({})">{{ $t('live.backToList') }}</a>
          </div>
          <h2>{{ scenarioName }}</h2>
          <p class="terms">{{ $t('scenario.terms') }}</p>

          <!-- 参数 -->
          <section class="params">
            <div class="row">
              <span>{{ $t('scenario.magnitude') }}</span>
              <span v-if="scenario.source === 'emsc'">
                <b>{{ fmtMw(scenario.mw) }}</b> <span class="muted">({{ scenario.magType || 'M' }})</span>
              </span>
              <el-input-number v-else v-model="mwInput" :min="3" :max="9" :step="0.1" :precision="2" size="mini"
                controls-position="right" @change="onParamChange"></el-input-number>
            </div>
            <el-slider v-if="scenario.source !== 'emsc'" v-model="mwInput" :min="5" :max="7.9" :step="0.01"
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
            <div v-if="scenario.live" class="row">
              <span>{{ $t('live.updated') }}</span>
              <span>{{ scenario.lastUpdate ? utcText(scenario.lastUpdate) + ' UTC' : '—' }}
                <el-button type="text" size="mini" icon="el-icon-refresh" :loading="refreshing" @click="refreshLive">{{ $t('live.refreshParams') }}</el-button>
              </span>
            </div>
            <p v-if="refreshMsg" class="muted small">{{ refreshMsg }}</p>
            <p v-if="scenario.live" class="note">{{ $t('live.prelim') }}</p>
            <p v-if="deepNote" class="note">{{ deepNote }}</p>
            <p v-if="magTypeNote" class="note">{{ magTypeNote }}</p>
            <p v-if="scenario.source === 'fault'" class="note">{{ faultNote }}</p>
          </section>

          <!-- 结果 -->
          <section v-if="!inRange" class="warn">
            {{ $t('scenario.outOfRange', { mw: fmtMw(scenario.mw), min: '5.0', max: '7.9' }) }}
          </section>
          <section v-else-if="computing" class="state"><i class="el-icon-loading"></i> {{ $t('scenario.computing') }}</section>
          <template v-else-if="result">
            <section class="result">
              <div class="max">
                <span class="muted">{{ $t('scenario.maxMMI') }}</span>
                <span class="mmi-badge" :style="{ background: colorOf(result.maxMMI) }">{{ roman(result.maxMMI) }}</span>
                <span class="muted small">MMI {{ result.maxMMI.toFixed(1) }}</span>
              </div>
              <table class="bands">
                <thead>
                  <tr>
                    <th>MMI</th><th>{{ $t('scenario.shaking') }}</th><th class="num">{{ $t('scenario.area') }}</th>
                    <th class="num">{{ $t('exposure.towns') }}</th><th class="num">{{ $t('exposure.population') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="c in classes" :key="c.level">
                    <td><span class="sw" :style="{ background: c.color }"></span>{{ c.roman }}</td>
                    <td>{{ $t('scenario.mmi.' + c.key) }}</td>
                    <td class="num">{{ fmtArea(result.areaKm2[c.level]) }}</td>
                    <td class="num">{{ exposure ? exposure.byLevel[c.level].count : '…' }}</td>
                    <td class="num" :title="exposure ? $t('exposure.townPopTip', { pop: fmtPop(exposure.byLevel[c.level].pop) }) : ''">{{ exposure ? fmtPop(levelPop(exposure, c.level)) : '…' }}</td>
                  </tr>
                </tbody>
              </table>
              <p class="muted small">{{ $t('scenario.mmiSource') }} {{ exposure && exposure.popBasis === 'ghs' ? $t('exposure.popBasisGhs') : $t('exposure.popBasis') }}</p>
              <p class="note">{{ $t('scenario.sigma', { s: sigmaText }) }}</p>
            </section>

            <!-- 受影响城镇 -->
            <section v-if="exposure" class="towns">
              <h3>{{ $t('exposure.listTitle', { n: exposure.towns.length }) }}</h3>
              <el-table :data="exposure.towns.slice(0, 60)" size="mini" height="260" highlight-current-row
                @row-click="t => $refs.smap.focus(t.lon, t.lat)" :empty-text="$t('exposure.none')">
                <el-table-column :label="$t('exposure.town')" min-width="110">
                  <template slot-scope="s">{{ s.row.name }} <span class="muted">{{ s.row.cc }}</span></template>
                </el-table-column>
                <el-table-column :label="$t('exposure.population')" width="74" align="right">
                  <template slot-scope="s">{{ fmtPop(s.row.pop) }}</template>
                </el-table-column>
                <el-table-column :label="$t('exposure.dist')" width="62" align="right">
                  <template slot-scope="s">{{ Math.round(s.row.distKm) }}</template>
                </el-table-column>
                <el-table-column label="MMI ± 1σ" width="104" align="right">
                  <template slot-scope="s">
                    <span class="sw small-sw" :style="{ background: colorOf(s.row.mmi) }"></span>{{ s.row.mmi.toFixed(1) }} ± {{ s.row.sigma.toFixed(1) }}
                  </template>
                </el-table-column>
              </el-table>
              <p v-if="exposure.towns.length > 60" class="muted small">{{ $t('exposure.more', { n: exposure.towns.length - 60 }) }}</p>
            </section>

            <!-- 模型 vs 实测：仅对已预处理有感报告的真实地震显示 -->
            <section v-if="hasFelt" class="felt-box">
              <h3>{{ $t('felt.title') }}</h3>
              <p class="muted small">{{ $t('felt.teaser') }}</p>
              <el-button size="mini" icon="el-icon-data-analysis" @click="feltOpen = true">{{ $t('felt.open') }}</el-button>
            </section>

            <el-button type="primary" size="small" icon="el-icon-document-checked" class="cta" @click="toChecklist">{{ $t('scenario.toChecklist') }}</el-button>
          </template>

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

      <el-dialog v-if="hasFelt" :visible.sync="feltOpen" :title="$t('felt.title') + ' · ' + scenarioName" width="min(900px, 94vw)" top="5vh" append-to-body>
        <FeltComparison v-if="feltOpen" :event-id="scenario.emscId" :mw="scenario.mw"></FeltComparison>
      </el-dialog>

      <div class="sn-map">
        <ScenarioMap ref="smap" :scenario="scenario" :bands="inRange && result ? result.bands : null"
          :towns="exposure ? exposure.towns : []"></ScenarioMap>
      </div>
    </div>
  </div>
</template>

<script>
import AnalysisHeader, { LAST_SCENARIO_KEY } from '@/components/AnalysisHeader.vue'
import ScenarioMap from '@/components/ScenarioMap.vue'
import FeltComparison, { FELT_DATA } from '@/components/FeltComparison.vue'
import { loadAnalysisDataCached } from '@/utils/faultAnalysis'
import { MMI_CLASSES, inRange, toRoman, predictMMI } from '@/utils/ipe'
import { resolveScenario, scenarioQuery, modelOf, fmtMw, loadTowns, computeExposure, loadPopCells, levelPop, kindKey } from '@/utils/scenario'
import LiveQuakes from '@/components/LiveQuakes.vue'
import { liveQuery, fetchEvent } from '@/utils/emscLive'
import { computeIntensity } from '@/utils/intensityClient'

// 2016-10-30 诺尔恰 M6.5（EMSC 事件编号，用于示例入口）
const NORCIA_ID = '20161030_0000029'

export default {
  name: 'Scenario',
  components: { AnalysisHeader, ScenarioMap, FeltComparison, LiveQuakes },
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
      exposure: null,
      classes: MMI_CLASSES,
      copied: false,
      feltOpen: false,
      refreshing: false,
      refreshMsg: ''
    }
  },
  computed: {
    hasFelt() {
      const s = this.scenario
      return !!(s && s.source === 'emsc' && FELT_DATA[s.emscId])
    },
    liveDays() {
      const d = Number(this.$route.query.days)
      return [7, 30, 90].includes(d) ? d : 30
    },
    liveMinMag() {
      const m = Number(this.$route.query.minmag)
      return [4, 4.5, 5].includes(m) ? m : 4.5
    },
    // 深源地震提示：Allen et al. (2012) 针对活动地壳区（浅源）地震；40 km 为本演示采用的提示阈值
    deepNote() {
      const s = this.scenario
      return s && s.source === 'emsc' && s.depthKm > 40 ? this.$t('live.deep', { d: Math.round(s.depthKm) }) : ''
    },
    inRange() {
      return this.scenario ? inRange(this.scenario.mw) : false
    },
    scenarioName() {
      const s = this.scenario
      if (s.source === 'emsc') return `${s.region} ${s.date} M${fmtMw(s.mw)}`
      if (s.source === 'fault') return this.$t('scenario.faultName', { fault: s.faultLabel, mw: fmtMw(s.mw) })
      return s.manualName || this.$t('scenario.manualName', { mw: fmtMw(s.mw) })
    },
    magTypeNote() {
      const s = this.scenario
      if (!s || s.source !== 'emsc') return ''
      const t = String(s.magType || '').toLowerCase()
      return t === 'mw' ? '' : this.$t('scenario.magTypeNote', { t: s.magType || 'M' })
    },
    faultNote() {
      const s = this.scenario
      const parts = [this.$t('scenario.faultDefaults', { mw: fmtMw(s.mwDefault), depth: s.depthDefault })]
      if (s.mwClamped) parts.push(this.$t('scenario.mwClamped', { mw: s.mwModel }))
      return parts.join(' ')
    },
    sigmaText() {
      // 震源附近与 100 km 处的 σ，说明不确定性随距离变化
      const s = this.scenario
      const a = predictMMI(modelOf(s), s.mw, s.depthKm).sigma
      const b = predictMMI(modelOf(s), s.mw, 100).sigma
      return a.toFixed(2) + '–' + b.toFixed(2)
    }
  },
  watch: {
    '$route.query'() {
      if (this.ad) this.resolve()
    }
  },
  async mounted() {
    try {
      const base = process.env.BASE_URL + 'data/'
      const [ad, towns] = await Promise.all([loadAnalysisDataCached(base), loadTowns(base)])
      this.ad = ad
      this.towns = towns.rows
      this.loading = false
      this.resolve()
    } catch (e) {
      console.error(e)
      this.loading = false
      this.loadError = true
    }
  },
  beforeDestroy() {
    clearTimeout(this.debounce)
  },
  methods: {
    resolve() {
      const q = this.$route.query
      this.notFound = false
      this.result = null
      this.exposure = null
      const s = resolveScenario(this.ad, q)
      if (!s || !this.scenario || s.emscId !== this.scenario.emscId) this.refreshMsg = ''
      this.scenario = s
      if (!s) {
        this.notFound = !!q.src
        return
      }
      this.mwInput = s.mw
      this.depthInput = s.depthKm
      window.sessionStorage.setItem(LAST_SCENARIO_KEY, JSON.stringify(q))
      this.compute()
    },
    async compute() {
      const s = this.scenario
      if (!inRange(s.mw)) return
      this.computing = true
      const [r, cells] = await Promise.all([computeIntensity(s), loadPopCells(process.env.BASE_URL + 'data/', s)])
      if (s !== this.scenario) return // 已切换到新的情景
      this.result = r
      this.computing = false
      this.exposure = computeExposure(s, this.towns, cells)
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
    toChecklist() {
      // 进入应急表单并自动填充；断层情景的发震时刻由用户在表单中指定
      this.$router.push({ path: '/emergencyService/form', query: scenarioQuery(this.scenario) })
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
    kindKey(s) {
      return kindKey(s)
    },
    utcText(t) {
      return String(t).replace('T', ' ').slice(0, 19)
    },
    openLive(e) {
      this.$router.push({ path: '/scenario', query: liveQuery(e) })
    },
    setLiveParams({ days, minMag }) {
      this.$router.replace({ path: '/scenario', query: { days: String(days), minmag: String(minMag) } })
    },
    // 从 EMSC 取该地震的最新参数（速报参数可能修订），有变化时更新 URL 并重算
    async refreshLive() {
      const s = this.scenario
      this.refreshing = true
      this.refreshMsg = ''
      try {
        const e = await fetchEvent(s.emscId)
        if (!e) {
          this.refreshMsg = this.$t('live.notFoundRemote')
        } else {
          const q = liveQuery(e)
          const same = ['lon', 'lat', 'depth', 'mag', 'mt'].every(k => String(q[k] || '') === String(this.$route.query[k] || ''))
          this.refreshMsg = same ? this.$t('live.unchanged') : this.$t('live.changed')
          if (!same || q.upd !== this.$route.query.upd) this.$router.replace({ path: '/scenario', query: q })
        }
      } catch (err) {
        console.warn(err)
        this.refreshMsg = this.$t('live.error')
      }
      this.refreshing = false
    },
    levelPop(e, level) {
      return levelPop(e, level)
    },
    roman(v) {
      return toRoman(v)
    },
    colorOf(v) {
      const c = MMI_CLASSES.find(k => v >= k.min && v < k.max)
      return c ? c.color : '#e0e0e0'
    },
    fmtArea(a) {
      return a ? Math.round(a).toLocaleString(this.$i18n.locale) + ' km²' : '—'
    },
    fmtPop(p) {
      return p ? p.toLocaleString(this.$i18n.locale) : '—'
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
  width: clamp(380px, 32vw, 470px);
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
.sn-panel h3 {
  font-size: 14px;
  margin: 0 0 8px;
  font-weight: 600;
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
.terms {
  margin: -4px 0 10px;
  font-size: 12px;
  color: #909399;
  line-height: 1.45;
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
.kind-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.to-list {
  font-size: 12px;
  color: #1F60A7;
  cursor: pointer;
  white-space: nowrap;
}
.to-list:hover {
  text-decoration: underline;
}
.kind.emsc.live {
  background: #fff1e6;
  color: #b54708;
  border: 1px solid #f9c99a;
}
.kind.fault,
.kind.manual {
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
  white-space: nowrap;
}
.sw {
  display: inline-block;
  width: 14px;
  height: 14px;
  margin-right: 8px;
  vertical-align: -2px;
  border: 1px solid rgba(0, 0, 0, 0.2);
}
.small-sw {
  width: 10px;
  height: 10px;
  margin-right: 5px;
  vertical-align: -1px;
}
.towns {
  margin-bottom: 12px;
}
.towns >>> tr {
  cursor: pointer;
}
.felt-box {
  border: 1px solid #e3e7ec;
  border-radius: 6px;
  padding: 8px 12px 10px;
  margin-bottom: 12px;
}
.felt-box p {
  margin: 0 0 8px;
}
.cta {
  display: block;
  width: 100%;
  margin: 4px 0 10px;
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
</style>
