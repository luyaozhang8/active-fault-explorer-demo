<!--
  模型 vs 实测：EMSC 有感报告（EMS-98 图片问卷，按 EMSC 推荐方法分箱、校正）与 Allen et al. (2012) R_hyp 预测（±1σ）
  数据由 scripts/build_felt.py 预处理（不含报告者坐标）
-->
<template>
  <div class="felt">
    <div v-if="!data" class="state"><i class="el-icon-loading"></i> {{ $t('site.loading') }}</div>
    <template v-else>
      <div ref="chart" class="chart"></div>
      <p class="scale"><b>{{ $t('felt.scaleTitle') }}</b> {{ $t('felt.scaleNote') }}</p>
      <h4>{{ $t('felt.conclusionTitle') }}</h4>
      <ul class="concl">
        <li>{{ c1 }}</li>
        <li>{{ $t('felt.c2', { n: data.stats.within32km }) }}</li>
        <li>{{ $t('felt.c3', { rome: num(data.stats.nearRome20km), total: num(data.stats.reports) }) }}</li>
        <li>{{ $t('felt.c4') }}</li>
      </ul>
      <p class="method">{{ $t('felt.method', { total: num(data.stats.reports), inside: num(data.stats.withinRange), beyond: num(data.stats.beyondRange), min: data.minPerBin }) }}</p>
      <p class="method">{{ $t('felt.credit') }}</p>
    </template>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import { predictMMI } from '@/utils/ipe'

// 已预处理的有感报告（EMSC 事件编号 → 文件）
export const FELT_DATA = { '20161030_0000029': 'felt_norcia.json' }

// EMSC 校正（Steed 2024）：对平均值使用；单条报告仅作示意
const correct = i => (i < 2.5 ? i : 1.3 * i - 0.75)
const NEAR_MAX = 31.6 // 近场样本太少，不纳入结论中的偏差范围
const SPLIT = 150

export default {
  name: 'FeltComparison',
  props: {
    eventId: { type: String, required: true },
    mw: { type: Number, required: true }
  },
  data() {
    return { data: null }
  },
  computed: {
    rows() {
      // 每个距离箱：实测（校正后均值）− 模型
      return this.data.bins.map(b => {
        const p = predictMMI('rhyp', this.mw, b.r)
        return { ...b, model: p.mmi, sigma: p.sigma, diff: b.corrected - p.mmi }
      })
    },
    c1() {
      const use = this.rows.filter(b => b.r0 >= NEAR_MAX - 0.1)
      const rng = list => {
        const d = list.map(b => b.diff)
        return [Math.min(...d), Math.max(...d)].map(v => v.toFixed(1).replace('-', '−'))
      }
      const near = use.filter(b => b.r < SPLIT)
      const far = use.filter(b => b.r >= SPLIT)
      const below = use.filter(b => b.diff < 0).length
      const inside = use.filter(b => Math.abs(b.diff) <= b.sigma).length
      const [a1, a2] = rng(near)
      const [b1, b2] = rng(far)
      return this.$t('felt.c1', { below, n: use.length, a1, a2, b1, b2, inside, split: SPLIT })
    }
  },
  watch: {
    '$i18n.locale'() { this.draw() }
  },
  async mounted() {
    const file = FELT_DATA[this.eventId]
    const r = await fetch(process.env.BASE_URL + 'data/' + file)
    this.data = await r.json()
    await this.$nextTick()
    this.chart = echarts.init(this.$refs.chart)
    this.draw()
    this.ro = new ResizeObserver(() => this.chart && this.chart.resize())
    this.ro.observe(this.$refs.chart)
  },
  beforeDestroy() {
    if (this.ro) this.ro.disconnect()
    if (this.chart) this.chart.dispose()
  },
  methods: {
    num(v) {
      return Number(v).toLocaleString(this.$i18n.locale)
    },
    draw() {
      if (!this.chart) return
      const t = (k, p) => this.$t(k, p)
      // 模型曲线与 ±1σ 带（对数距离等间隔取点）
      const xs = []
      for (let lr = Math.log10(10); lr <= Math.log10(300) + 1e-9; lr += 0.02) xs.push(Math.pow(10, lr))
      const curve = xs.map(x => [x, predictMMI('rhyp', this.mw, x)])
      const mean = curve.map(([x, p]) => [x, +p.mmi.toFixed(3)])
      // ±1σ 带：上边界正向 + 下边界反向组成多边形（对数轴上堆叠面积不可靠，改用 custom 系列）
      const ring = [
        ...curve.map(([x, p]) => [x, p.mmi + p.sigma]),
        ...curve.slice().reverse().map(([x, p]) => [x, p.mmi - p.sigma])
      ]
      const reports = this.data.reports.map(([r, i]) => [r, correct(i)])
      const bins = this.rows.map(b => ({ value: [b.r, +b.corrected.toFixed(2)], n: b.n, model: b.model, diff: b.diff, r0: b.r0, r1: b.r1 }))
      this.chart.setOption({
        animation: false,
        grid: { left: 52, right: 18, top: 40, bottom: 46 },
        legend: { top: 4, itemWidth: 14, itemHeight: 9, textStyle: { fontSize: 11 }, data: [t('felt.lgReports'), t('felt.lgBins'), t('felt.lgModel'), t('felt.lgSigma')] },
        tooltip: {
          trigger: 'item',
          formatter: p => {
            if (p.seriesId !== 'bins') return ''
            const d = p.data
            return `${d.r0}–${d.r1} km · n = ${d.n}<br>${t('felt.tipObs')}: ${d.value[1].toFixed(2)}<br>${t('felt.tipModel')}: ${d.model.toFixed(2)}<br>${t('felt.tipDiff')}: ${d.diff >= 0 ? '+' : ''}${d.diff.toFixed(2)}`
          }
        },
        xAxis: {
          type: 'log', logBase: 10, min: 10, max: 300, name: t('felt.xAxis'), nameLocation: 'middle', nameGap: 28,
          axisLabel: { fontSize: 11 }, splitLine: { lineStyle: { color: '#eee' } }
        },
        yAxis: {
          type: 'value', min: 1, max: 10, interval: 1, name: t('felt.yAxis'), nameLocation: 'middle', nameGap: 32,
          axisLabel: { fontSize: 11 }, splitLine: { lineStyle: { color: '#eee' } }
        },
        series: [
          {
            id: 'band', name: t('felt.lgSigma'), type: 'custom', data: [[10, 1]], silent: true, z: 1,
            itemStyle: { color: 'rgba(31,96,167,0.15)' },
            renderItem: (params, api) => ({
              type: 'polygon',
              shape: { points: ring.map(([x, y]) => api.coord([x, y])) },
              style: { fill: 'rgba(31,96,167,0.15)' }
            })
          },
          { id: 'reports', name: t('felt.lgReports'), type: 'scatter', data: reports, symbolSize: 3, itemStyle: { color: 'rgba(120,120,120,0.28)' }, silent: true, large: true },
          { id: 'model', name: t('felt.lgModel'), type: 'line', data: mean, symbol: 'none', lineStyle: { color: '#1F60A7', width: 2 }, itemStyle: { color: '#1F60A7' }, silent: true },
          {
            id: 'bins', name: t('felt.lgBins'), type: 'scatter', data: bins, z: 10,
            symbolSize: d => 6 + 2 * Math.sqrt(bins.find(b => b.value === d || b.value[0] === d[0]).n) / 3,
            itemStyle: { color: '#e65c00', borderColor: '#fff', borderWidth: 1 }
          }
        ]
      }, true)
    }
  }
}
</script>

<style scoped>
.felt {
  font-size: 13px;
  color: #303133;
}
/* 覆盖全局的强制断词，英文 / 德文按单词换行 */
.felt p,
.felt li {
  word-break: normal;
  overflow-wrap: break-word;
  hyphens: auto;
}
.chart {
  width: 100%;
  height: 340px;
}
.state {
  padding: 20px 0;
  color: #606266;
}
.scale {
  margin: 6px 0;
  padding: 8px 10px;
  background: #fff8e6;
  border: 1px solid #f5dfa8;
  border-radius: 4px;
  color: #6b5a2b;
  line-height: 1.5;
  font-size: 12px;
}
h4 {
  margin: 12px 0 4px;
  font-size: 14px;
}
.concl {
  margin: 0;
  padding-left: 18px;
  line-height: 1.6;
}
.method {
  margin: 8px 0 0;
  color: #909399;
  font-size: 12px;
  line-height: 1.5;
}
</style>
