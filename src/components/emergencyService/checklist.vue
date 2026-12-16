<!-- 震后 12 小时行动清单：根据情景的烈度与暴露结果按规则生成 -->
<template>
  <div class="ck-page">
    <div class="ck-bar no-print">
      <span class="back" @click="backToForm"><i class="el-icon-arrow-left"></i> {{ $t('checklist.backToForm') }}</span>
      <span class="spacer"></span>
      <el-button size="small" icon="el-icon-map-location" :disabled="!groups" @click="toScenario">{{ $t('checklist.toScenario') }}</el-button>
      <el-button size="small" icon="el-icon-download" :disabled="!groups" @click="exportMarkdown">{{ $t('checklist.exportMd') }}</el-button>
      <el-button size="small" icon="el-icon-printer" :disabled="!groups" @click="print">{{ $t('checklist.print') }}</el-button>
    </div>

    <div v-if="loading" class="state"><i class="el-icon-loading"></i> {{ $t('scenario.computing') }}</div>
    <div v-else-if="error" class="state error">{{ error }}</div>

    <template v-else>
      <h1>{{ title }}</h1>
      <div class="disclaimer"><i class="el-icon-warning-outline"></i> {{ $t('checklist.disclaimer') }}</div>

      <div class="ck-top">
        <!-- 情景摘要卡片 -->
        <div class="summary">
          <div class="kind" :class="scenario.source">{{ $t('scenario.kind.' + kindKey(scenario)) }}</div>
          <div class="stats">
            <div><span class="big">M{{ mwText }}</span><span class="lbl">{{ $t('scenario.magnitude') }}</span></div>
            <div><span class="big">{{ scenario.depthKm }} km</span><span class="lbl">{{ $t('scenario.depth') }}</span></div>
            <div><span class="big badge" :style="{ background: maxColor }">{{ maxRoman }}</span><span class="lbl">{{ $t('scenario.maxMMI') }}</span></div>
            <div><span class="big">{{ exposure.towns.length }}</span><span class="lbl">{{ $t('checklist.affectedTowns') }}</span></div>
            <div><span class="big">{{ fmtPop(ge6.pop) }}</span><span class="lbl">{{ $t('checklist.exposedPop') }}</span></div>
          </div>
          <dl>
            <dt>{{ $t('scenario.time') }}</dt><dd>{{ originText.utc }} UTC · {{ originText.local }}</dd>
            <dt>{{ $t('scenario.epicentre') }}</dt><dd>{{ scenario.lat.toFixed(3) }}, {{ scenario.lon.toFixed(3) }}<span v-if="refText"> · {{ refText }}</span></dd>
            <dt>{{ $t('scenario.model') }}</dt><dd>{{ modelText }}</dd>
          </dl>
          <p class="muted small">{{ exposure.popBasis === 'ghs' ? $t('checklist.popNoteGhs') : $t('checklist.popNote') }}</p>
        </div>
        <div class="minimap">
          <ScenarioMap :scenario="scenario" :bands="bands" :towns="exposure.towns" :legend="false" :town-labels="8"></ScenarioMap>
        </div>
      </div>

      <!-- 清单 -->
      <div v-for="g in groups" :key="g.window" class="window">
        <h2>{{ $t('checklist.windows.' + g.window) }}</h2>
        <p v-if="!g.items.length" class="muted">{{ $t('checklist.noItems') }}</p>
        <div v-for="i in g.items" :key="i.id" class="item">
          <div class="when">
            <b>{{ offset(i.offsetMin) }}</b>
            <span class="suggested">{{ $t('checklist.suggested') }}</span>
            <span>{{ timesOf(i).utc }} UTC</span>
            <span class="muted">{{ timesOf(i).local }}</span>
          </div>
          <div class="what">
            <p>{{ $t('checklist.rules.' + i.id, i.params) }}
              <a v-if="i.link" class="link no-print" @click="$router.push(i.link)">{{ $t('checklist.openFault') }}</a></p>
            <span class="group">{{ $t('emergency.group') }}: {{ $t('emergency.groups.' + i.group) }}</span>
            <!-- 触发这条行动的数据 -->
            <span class="basis"><i class="el-icon-data-analysis"></i> {{ $t('checklist.basisLabel') }}: {{ $t('checklist.basisText.' + i.basis, i.basisParams) }}</span>
          </div>
        </div>
      </div>
      <!-- 清单的依据与局限 -->
      <div class="method">
        <h3>{{ $t('checklist.method.title') }}</h3>
        <ul>
          <li v-for="k in ['structure', 'triggers', 'intensity', 'use']" :key="k">{{ $t('checklist.method.' + k) }}</li>
        </ul>
      </div>
      <p class="muted small sources">{{ $t('checklist.sources') }}</p>
      <p class="short-disclaimer"><b>{{ $t('scenario.disclaimerTitle') }}:</b> {{ $t('scenario.disclaimer') }}</p>
    </template>
  </div>
</template>

<script>
import ScenarioMap from '@/components/ScenarioMap.vue'
import { loadAnalysisDataCached, siteReport } from '@/utils/faultAnalysis'
import { MMI_CLASSES, inRange, toRoman } from '@/utils/ipe'
import { resolveScenario, fmtMw, loadTowns, computeExposure, atLeast, nearestTown, timeZoneOf, formatTimes, parseUtc, modelOf, loadPopCells, kindKey } from '@/utils/scenario'
import { computeIntensity } from '@/utils/intensityClient'
import { buildChecklist } from '@/data/checklistRules'
import { checklistMarkdown, offsetText } from '@/utils/checklistExport'

export default {
  name: 'Checklist',
  components: { ScenarioMap },
  data() {
    return {
      loading: true,
      error: '',
      scenario: null,
      bands: null,
      maxMMI: 0,
      exposure: null,
      groups: null,
      tz: 'UTC',
      origin: null
    }
  },
  computed: {
    title() {
      const q = this.$route.query
      return this.$t('checklist.title', { name: q.name || this.$t('scenario.manualName', { mw: this.mwText }) })
    },
    mwText() {
      return this.scenario ? fmtMw(this.scenario.mw) : ''
    },
    maxRoman() {
      return toRoman(this.maxMMI)
    },
    maxColor() {
      const c = MMI_CLASSES.find(k => this.maxMMI >= k.min && this.maxMMI < k.max)
      return c ? c.color : '#e0e0e0'
    },
    ge6() {
      return atLeast(this.exposure, 6)
    },
    originText() {
      return formatTimes(this.origin, this.tz, this.$i18n.locale)
    },
    refText() {
      return this.$route.query.ref || ''
    },
    modelText() {
      return modelOf(this.scenario) === 'rrup' ? this.$t('checklist.modelRrup') : this.$t('checklist.modelRhyp')
    }
  },
  watch: {
    '$route.query'() { this.build() },
    '$i18n.locale'() { if (this.scenario) this.makeGroups() }
  },
  mounted() {
    this.build()
  },
  methods: {
    async build() {
      this.loading = true
      this.error = ''
      try {
        const q = this.$route.query
        const base = process.env.BASE_URL + 'data/'
        const [ad, towns] = await Promise.all([loadAnalysisDataCached(base), loadTowns(base)])
        const s = resolveScenario(ad, q)
        if (!s) throw new Error(this.$t('scenario.notFound'))
        if (q.model === 'rhyp' && s.source === 'fault') s.model = 'rhyp' // 表单中选择了震源距版本
        if (!inRange(s.mw)) throw new Error(this.$t('scenario.outOfRange', { mw: fmtMw(s.mw), min: '5.0', max: '7.9' }))
        this.origin = parseUtc(q.t) || parseUtc(s.timeUtc)
        if (!this.origin) throw new Error(this.$t('checklist.needTime'))
        const near = nearestTown(s, towns.rows)
        this.tz = near ? timeZoneOf(near.cc) : 'UTC'
        const [r, cells] = await Promise.all([computeIntensity(s), loadPopCells(base, s)])
        this.scenario = s
        this.bands = r.bands
        this.maxMMI = r.maxMMI
        this.exposure = computeExposure(s, towns.rows, cells)
        // 震中 20 km 内的已知活动断层（用于余震提示）
        this.nearFaults = siteReport(ad, s.lon, s.lat, { faultRadiusKm: 20 }).nearby.map(x => ({
          label: x.fault.label, distKm: x.distKm, code: x.fault.db === 'EFSM20' ? x.fault.props.code : null
        }))
        this.makeGroups()
      } catch (e) {
        console.error(e)
        this.error = e.message
      }
      this.loading = false
    },
    makeGroups() {
      const ctx = {
        scenario: this.scenario,
        mwText: this.mwText,
        maxMMI: this.maxMMI,
        maxRoman: this.maxRoman,
        exposure: this.exposure,
        ge6: atLeast(this.exposure, 6),
        ge7: atLeast(this.exposure, 7),
        ge8: atLeast(this.exposure, 8),
        nearFaults: this.nearFaults,
        fmtPop: p => this.fmtPop(p),
        // 人口口径说明（用于“临时安置”一条）
        popBasisText: g => g.basis === 'ghs' ? this.$t('checklist.basisGhs', { n: g.count }) : this.$t('checklist.basisTowns', { n: g.count }),
        townList: (list, n) => {
          const names = list.slice(0, n).map(t => `${t.name} (${t.roman})`).join(', ')
          return list.length > n ? names + ' ' + this.$t('checklist.andMore', { n: list.length - n }) : names
        }
      }
      this.groups = buildChecklist(ctx)
    },
    timesOf(i) {
      return formatTimes(new Date(this.origin.getTime() + i.offsetMin * 60000), this.tz, this.$i18n.locale)
    },
    offset(min) {
      return offsetText(min)
    },
    fmtPop(p) {
      return p ? p.toLocaleString(this.$i18n.locale) : '0'
    },
    exportMarkdown() {
      const t = (k, p) => this.$t(k, p)
      const summary = [
        [t('scenario.magnitude'), 'M' + this.mwText],
        [t('scenario.depth'), this.scenario.depthKm + ' km'],
        [t('scenario.epicentre'), `${this.scenario.lat.toFixed(3)}, ${this.scenario.lon.toFixed(3)}`],
        [t('scenario.time'), `${this.originText.utc} UTC · ${this.originText.local}`],
        [t('scenario.maxMMI'), this.maxRoman],
        [t('checklist.affectedTowns'), String(this.exposure.towns.length)],
        [t('checklist.exposedPop'), this.fmtPop(this.ge6.pop)],
        [t('scenario.model'), this.modelText]
      ]
      const md = checklistMarkdown({ title: this.title, summary, groups: this.groups, times: i => this.timesOf(i), t })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown;charset=utf-8' }))
      a.download = '12h-checklist.md'
      a.click()
      URL.revokeObjectURL(a.href)
    },
    print() {
      window.print()
    },
    kindKey(s) {
      return kindKey(s)
    },
    // 在情景页打开同一地震（手动输入的真实地震也可以继续查看烈度分区、制作成果图）
    toScenario() {
      const { model, ref, ...rest } = this.$route.query // eslint-disable-line no-unused-vars
      this.$router.push({ path: '/scenario', query: rest })
    },
    backToForm() {
      const { t, model, ref, ...rest } = this.$route.query // eslint-disable-line no-unused-vars
      this.$router.push({ path: '/emergencyService/form', query: rest })
    }
  }
}
</script>

<style scoped>
.ck-page {
  position: absolute;
  top: 68px;
  left: 0;
  right: 0;
  min-width: 900px;
  padding: 16px 32px 40px;
  box-sizing: border-box;
  background: #f9f9f9;
  min-height: calc(100% - 68px);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
  color: #303133;
}
.ck-bar {
  display: flex;
  align-items: center;
  gap: 8px;
}
.ck-bar .back {
  cursor: pointer;
  color: #606266;
}
.spacer {
  flex: 1;
}
.state {
  padding: 40px 0;
  color: #606266;
}
.state.error {
  color: #b42318;
}
h1 {
  font-size: 24px;
  color: #081E49;
  margin: 14px 0 10px;
}
.disclaimer {
  background: #fff8e6;
  border: 1px solid #f5dfa8;
  color: #6b5a2b;
  border-radius: 6px;
  padding: 8px 12px;
  font-size: 13px;
  line-height: 1.5;
}
.ck-top {
  display: flex;
  gap: 16px;
  margin: 14px 0 6px;
}
.summary {
  flex: 1;
  min-width: 0;
  background: #fff;
  border-radius: 8px;
  padding: 14px 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}
.kind {
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 12px;
  background: #fde8e8;
  color: #b42318;
}
.kind.emsc {
  background: #e8f1fb;
  color: #1F60A7;
}
.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 22px;
  margin: 12px 0;
}
.stats > div {
  display: flex;
  flex-direction: column;
}
.big {
  font-size: 22px;
  font-weight: 600;
  color: #1F60A7;
}
.big.badge {
  color: #222;
  padding: 0 10px;
  border-radius: 4px;
  border: 1px solid rgba(0, 0, 0, 0.15);
  align-self: flex-start;
}
.lbl {
  font-size: 12px;
  color: #909399;
}
dl {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 4px 12px;
  margin: 0;
  font-size: 13px;
}
dt {
  color: #909399;
}
dd {
  margin: 0;
}
.minimap {
  width: 40%;
  min-width: 360px;
  height: 300px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}
.window {
  margin-top: 18px;
}
.window h2 {
  font-size: 17px;
  color: #081E49;
  border-bottom: 2px solid #1F60A7;
  padding-bottom: 4px;
  margin: 0 0 6px;
}
.item {
  display: flex;
  gap: 18px;
  background: #fff;
  border-radius: 6px;
  padding: 10px 14px;
  margin-top: 6px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  break-inside: avoid;
}
.when {
  width: 190px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  font-size: 12px;
}
.when b {
  font-size: 15px;
  color: #1F60A7;
}
.what p {
  margin: 0 0 4px;
  line-height: 1.55;
  font-size: 14px;
}
.group {
  font-size: 12px;
  color: #777;
}
.link {
  color: #1F60A7;
  cursor: pointer;
  margin-left: 6px;
  white-space: nowrap;
}
.muted {
  color: #909399;
}
.small {
  font-size: 12px;
}
.sources {
  margin-top: 20px;
  line-height: 1.5;
}
.short-disclaimer {
  font-size: 12px;
  color: #6b5a2b;
  line-height: 1.5;
}

/* 打印样式：隐藏导航与按钮，单栏排版 */
@media print {
  .no-print {
    display: none !important;
  }
  .ck-page {
    position: static;
    padding: 0;
    min-width: 0;
    background: #fff;
  }
  .summary,
  .item {
    box-shadow: none;
    border: 1px solid #ddd;
  }
  .minimap {
    height: 260px;
  }
}
.suggested {
  font-size: 11px;
  color: #999;
}
.basis {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: #5a6b7d;
}
.method {
  margin: 28px 0 12px;
  padding: 14px 18px;
  background: #f5f8fb;
  border-left: 3px solid #1f60a7;
  border-radius: 4px;
}
.method h3 {
  margin: 0 0 8px;
  font-size: 15px;
}
.method ul {
  margin: 0;
  padding-left: 18px;
  line-height: 1.7;
  font-size: 13px;
  color: #333;
}
</style>

<style>
/* 打印时隐藏顶部导航 */
@media print {
  .topNav {
    display: none !important;
  }
}
</style>
