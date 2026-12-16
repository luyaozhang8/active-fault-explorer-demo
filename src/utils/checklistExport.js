/*
 * 清单导出：Markdown（情景清单 / 通用清单模板）
 */
import { CHECKLIST_RULES, WINDOWS } from '@/data/checklistRules'

function offsetText(min) {
  const h = Math.floor(min / 60)
  const m = min % 60
  return `T+${h}:${String(m).padStart(2, '0')}`
}

// 情景清单：groups 为 buildChecklist 的结果，times(item) 返回 { utc, local }
export function checklistMarkdown({ title, summary, groups, times, t }) {
  const out = [`# ${title}`, '', `> ${t('checklist.disclaimer')}`, '']
  out.push(`## ${t('checklist.summaryTitle')}`, '')
  summary.forEach(([k, v]) => out.push(`- **${k}:** ${v}`))
  out.push('')
  groups.forEach(g => {
    out.push(`## ${t('checklist.windows.' + g.window)}`, '')
    if (!g.items.length) out.push(`- ${t('checklist.noItems')}`)
    g.items.forEach(i => {
      const tm = times(i)
      out.push(`- [ ] **${offsetText(i.offsetMin)}** (${t('checklist.suggested')}; ${tm.utc} UTC · ${tm.local}) — ${t('checklist.rules.' + i.id, i.params)}`)
      out.push(`  - ${t('emergency.group')}: ${t('emergency.groups.' + i.group)}`)
      if (i.basis) out.push(`  - ${t('checklist.basisLabel')}: ${t('checklist.basisText.' + i.basis, i.basisParams)}`)
    })
    out.push('')
  })
  out.push(`## ${t('checklist.method.title')}`, '')
  ;['structure', 'triggers', 'intensity', 'use'].forEach(k => out.push(`- ${t('checklist.method.' + k)}`))
  out.push('', '---', t('checklist.sources'), '', `**${t('scenario.disclaimerTitle')}:** ${t('scenario.disclaimer')}`)
  return out.join('\n')
}

// 通用清单模板：列出全部规则及触发条件，不依赖情景
export function genericChecklistMarkdown(t) {
  const out = [`# ${t('checklist.genericTitle')}`, '', `> ${t('checklist.disclaimer')}`, '']
  WINDOWS.forEach(w => {
    out.push(`## ${t('checklist.windows.' + w)}`, '')
    CHECKLIST_RULES.filter(r => r.window === w).forEach(r => {
      const cond = r.when ? ` _(${t('checklist.conditions.' + r.id)})_` : ''
      out.push(`- [ ] **${offsetText(r.offsetMin)}** — ${t('checklist.generic.' + r.id)}${cond}`)
      out.push(`  - ${t('emergency.group')}: ${t('emergency.groups.' + r.group)}`)
    })
    out.push('')
  })
  return out.join('\n')
}

export { offsetText }
