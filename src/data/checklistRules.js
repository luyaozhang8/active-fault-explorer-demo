/*
 * 震后 12 小时行动清单：规则表
 *
 * 结构沿用原系统“通用清单”：时间段 → 职责 → 负责小组。
 * 措辞为通用、示例性质，不代表任何国家或机构的官方应急预案。
 * 文案在 i18n 的 checklist.rules.<id>（三种语言），{} 占位符由 params(ctx) 提供。
 *
 * 字段：
 *   id        规则编号（对应文案键）
 *   window    时间段：'0-1' | '1-3' | '3-6' | '6-12'（小时）
 *   offsetMin 距发震时刻的分钟数（用于显示具体时间点）
 *   group     负责小组（沿用原系统小组：emergency.groups.*）
 *   when(ctx) 触发条件；省略表示总是加入
 *   params(ctx) 文案参数
 *   link(ctx) 可选：页面内链接（路由对象）
 *   basis     触发依据（文案 checklist.basisText.<basis>，显示在每条行动下方）：
 *             always 通用步骤；mmi6 / mmi7 / mmi8 预测烈度达到该等级；faults 震中附近有活动断层
 *
 * 烈度等级的含义参考 USGS ShakeMap 图例的“潜在破坏”一栏：VI 轻微，VII 中等，VIII 中等至严重。
 * 时间点（offsetMin）是示例性的建议时间，不来自任何官方预案；页面上标为“建议”。
 *
 * ctx：{ scenario, maxMMI, maxRoman, exposure, ge6, ge7, ge8, nearFaults, fmtPop, popBasisText, townList }
 */

export const WINDOWS = ['0-1', '1-3', '3-6', '6-12']

export const CHECKLIST_RULES = [
  // ---------- 0–1 小时 ----------
  {
    id: 'activate', window: '0-1', offsetMin: 5, group: 'gService', basis: 'always'
  },
  {
    id: 'confirmParams', window: '0-1', offsetMin: 10, group: 'gMonitor', basis: 'always',
    params: ctx => ({ mw: ctx.mwText, depth: ctx.scenario.depthKm })
  },
  {
    id: 'firstInfo', window: '0-1', offsetMin: 15, group: 'gMonitorPress', basis: 'always',
    params: ctx => ({ roman: ctx.maxRoman })
  },
  {
    id: 'responseLevel', window: '0-1', offsetMin: 20, group: 'gCoord', basis: 'mmi6',
    when: ctx => ctx.maxMMI >= 5.5,
    params: ctx => ({ roman: ctx.maxRoman, n: ctx.ge6.count })
  },
  {
    id: 'rapidAssessment', window: '0-1', offsetMin: 30, group: 'gMonitor', basis: 'always',
    params: ctx => ({ n: ctx.exposure.towns.length })
  },
  {
    // 最大预测烈度 ≥ VII：优先核查关键设施，列出具体城镇
    id: 'criticalFacilities', window: '0-1', offsetMin: 45, group: 'gService', basis: 'mmi7',
    when: ctx => ctx.ge7.count > 0,
    params: ctx => ({ towns: ctx.townList(ctx.ge7.towns, 8) })
  },

  // ---------- 1–3 小时 ----------
  {
    // 烈度 ≥ VII（ShakeMap：中等潜在破坏）区域有人居住：评估临时安置需求（不再使用自定的人口阈值）
    id: 'shelter', window: '1-3', offsetMin: 90, group: 'gCoord', basis: 'mmi7',
    when: ctx => ctx.ge7.pop > 0,
    params: ctx => ({ pop: ctx.fmtPop(ctx.ge7.pop), n: ctx.ge7.count, basis: ctx.popBasisText(ctx.ge7) })
  },
  {
    id: 'searchRescue', window: '1-3', offsetMin: 105, group: 'gService', basis: 'mmi8',
    when: ctx => ctx.ge8.count > 0,
    params: ctx => ({ towns: ctx.townList(ctx.ge8.towns, 6) })
  },
  {
    // 震中附近有已知活动断层：关注余震，链接到断层活动性
    id: 'aftershocks', window: '1-3', offsetMin: 120, group: 'gMonitor', basis: 'faults',
    when: ctx => ctx.nearFaults.length > 0,
    params: ctx => ({ fault: ctx.nearFaults[0].label, d: ctx.nearFaults[0].distKm.toFixed(1) }),
    link: ctx => ctx.nearFaults[0].code ? { path: '/siteCheck', query: { tab: 'activity', fault: ctx.nearFaults[0].code } } : null
  },
  {
    id: 'publicInfo', window: '1-3', offsetMin: 150, group: 'gMonitorPress', basis: 'always'
  },

  // ---------- 3–6 小时 ----------
  {
    id: 'compareObs', window: '3-6', offsetMin: 240, group: 'gMonitor', basis: 'mmi6',
    when: ctx => ctx.maxMMI >= 5.5
  },
  {
    id: 'lifelines', window: '3-6', offsetMin: 300, group: 'gCoord', basis: 'mmi7',
    when: ctx => ctx.ge7.count > 0,
    params: ctx => ({ towns: ctx.townList(ctx.ge7.towns, 6) })
  },

  // ---------- 6–12 小时 ----------
  {
    id: 'updateAssessment', window: '6-12', offsetMin: 480, group: 'gMonitor', basis: 'always'
  },
  {
    id: 'sitrep', window: '6-12', offsetMin: 660, group: 'gCoord', basis: 'always'
  }
]

// 触发依据的文案参数（与 basis 对应）
function basisParams(basis, ctx) {
  if (basis === 'mmi6') return { roman: ctx.maxRoman }
  if (basis === 'mmi7') return { n: ctx.ge7.count, pop: ctx.fmtPop(ctx.ge7.pop) }
  if (basis === 'mmi8') return { n: ctx.ge8.count, pop: ctx.fmtPop(ctx.ge8.pop) }
  if (basis === 'faults') return { fault: ctx.nearFaults[0].label, d: ctx.nearFaults[0].distKm.toFixed(1) }
  return {}
}

// 按规则生成清单项
export function buildChecklist(ctx) {
  const items = []
  for (const r of CHECKLIST_RULES) {
    if (r.when && !r.when(ctx)) continue
    items.push({
      id: r.id,
      window: r.window,
      offsetMin: r.offsetMin,
      group: r.group,
      params: r.params ? r.params(ctx) : {},
      basis: r.basis,
      basisParams: basisParams(r.basis, ctx),
      link: r.link ? r.link(ctx) : null
    })
  }
  return WINDOWS.map(w => ({ window: w, items: items.filter(i => i.window === w) }))
}
