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
 *
 * ctx：{ scenario, maxMMI, maxRoman, exposure, ge6, ge7, ge8, nearFaults, popThreshold, fmtPop, popBasisText, townList }
 */

export const WINDOWS = ['0-1', '1-3', '3-6', '6-12']

// “评估临时安置需求”的人口阈值（烈度 ≥ VI 区域人口：有 GHS-POP 用格网人口，否则用城镇人口之和）
export const SHELTER_POP_THRESHOLD = 10000

export const CHECKLIST_RULES = [
  // ---------- 0–1 小时 ----------
  {
    id: 'activate', window: '0-1', offsetMin: 5, group: 'gService'
  },
  {
    id: 'confirmParams', window: '0-1', offsetMin: 10, group: 'gMonitor',
    params: ctx => ({ mw: ctx.mwText, depth: ctx.scenario.depthKm })
  },
  {
    id: 'firstInfo', window: '0-1', offsetMin: 15, group: 'gMonitorPress',
    params: ctx => ({ roman: ctx.maxRoman })
  },
  {
    id: 'responseLevel', window: '0-1', offsetMin: 20, group: 'gCoord',
    when: ctx => ctx.maxMMI >= 5.5,
    params: ctx => ({ roman: ctx.maxRoman, n: ctx.ge6.count })
  },
  {
    id: 'rapidAssessment', window: '0-1', offsetMin: 30, group: 'gMonitor',
    params: ctx => ({ n: ctx.exposure.towns.length })
  },
  {
    // 最大预测烈度 ≥ VII：优先核查关键设施，列出具体城镇
    id: 'criticalFacilities', window: '0-1', offsetMin: 45, group: 'gService',
    when: ctx => ctx.ge7.count > 0,
    params: ctx => ({ towns: ctx.townList(ctx.ge7.towns, 8) })
  },

  // ---------- 1–3 小时 ----------
  {
    // 烈度 ≥ VI 区域人口超过阈值：评估临时安置需求
    id: 'shelter', window: '1-3', offsetMin: 90, group: 'gCoord',
    when: ctx => ctx.ge6.pop > ctx.popThreshold,
    params: ctx => ({ pop: ctx.fmtPop(ctx.ge6.pop), n: ctx.ge6.count, basis: ctx.popBasisText(ctx.ge6) })
  },
  {
    id: 'searchRescue', window: '1-3', offsetMin: 105, group: 'gService',
    when: ctx => ctx.ge8.count > 0,
    params: ctx => ({ towns: ctx.townList(ctx.ge8.towns, 6) })
  },
  {
    // 震中附近有已知活动断层：关注余震，链接到断层活动性
    id: 'aftershocks', window: '1-3', offsetMin: 120, group: 'gMonitor',
    when: ctx => ctx.nearFaults.length > 0,
    params: ctx => ({ fault: ctx.nearFaults[0].label, d: ctx.nearFaults[0].distKm.toFixed(1) }),
    link: ctx => ctx.nearFaults[0].code ? { path: '/siteCheck', query: { tab: 'activity', fault: ctx.nearFaults[0].code } } : null
  },
  {
    id: 'publicInfo', window: '1-3', offsetMin: 150, group: 'gMonitorPress'
  },

  // ---------- 3–6 小时 ----------
  {
    id: 'compareObs', window: '3-6', offsetMin: 240, group: 'gMonitor',
    when: ctx => ctx.maxMMI >= 5.5
  },
  {
    id: 'lifelines', window: '3-6', offsetMin: 300, group: 'gCoord',
    when: ctx => ctx.ge7.count > 0,
    params: ctx => ({ towns: ctx.townList(ctx.ge7.towns, 6) })
  },

  // ---------- 6–12 小时 ----------
  {
    id: 'updateAssessment', window: '6-12', offsetMin: 480, group: 'gMonitor'
  },
  {
    id: 'sitrep', window: '6-12', offsetMin: 660, group: 'gCoord'
  }
]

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
      link: r.link ? r.link(ctx) : null
    })
  }
  return WINDOWS.map(w => ({ window: w, items: items.filter(i => i.window === w) }))
}
