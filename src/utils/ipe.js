/*
 * 烈度预测方程（IPE）：Allen, Wald & Worden (2012)
 *   Allen, T. I., Wald, D. J., Worden, C. B. (2012). Intensity attenuation for active
 *   crustal regions. Journal of Seismology, 16, 409–433. doi:10.1007/s10950-012-9278-7
 *
 * 适用范围（原文摘要）：活动地壳区，Mw 5.0–7.9，距离 < 300 km，预测修正麦加利烈度 MMI。
 *
 * 系数来源说明：
 *   原文在 Springer 付费墙后，未能直接查阅原表；下列系数与公式形式依据 OpenQuake
 *   hazardlib 中 AllenEtAl2012 / AllenEtAl2012Rhypo 的系数表核对，并用 OpenQuake 的验证
 *   数据表 tests/gsim/data/a12ipe/AWW_IPE_{RRUP,RHYPO}_{MEAN,SIGMA}.csv 逐点检验
 *   （见 scripts/test_ipe.js）。本文件为独立实现，未复制 OpenQuake 代码。
 *   原文无开放获取版本（已查 Springer、USGS 出版物库、OpenQuake 源码），因此未标注
 *   原文的表号、公式编号与页码；引用以全文页码 409–433 和 DOI 为准。
 *
 * 破裂距版本（R_rup）：
 *   MMI = c0 + c1·M + c2·ln( √(R_rup² + (1 + c3·e^(M−5))²) )
 * 震源距版本（R_hyp）：
 *   R_M = m1 + m2·e^(M−5)
 *   MMI = c0 + c1·M + c2·ln( √(R_hyp² + R_M²) ) + S,  S = c4·ln(R_hyp/50)（R_hyp > 50 km），否则 0
 * 标准差（两种版本形式相同，随距离变化）：
 *   σ = s1 + s2 / (1 + (R/s3)²)
 */

export const IPE_RANGE = { mwMin: 5.0, mwMax: 7.9, rMaxKm: 300 }

const RRUP = { c0: 3.950, c1: 0.913, c2: -1.107, c3: 0.813, s1: 0.72, s2: 0.23, s3: 44.7 }
const RHYP = { c0: 2.085, c1: 1.428, c2: -1.402, c4: 0.078, m1: -0.209, m2: 2.042, s1: 0.82, s2: 0.37, s3: 22.9 }

function sigma(C, r) {
  return C.s1 + C.s2 / (1 + (r / C.s3) ** 2)
}

// 破裂距版本：断层情景
export function allen2012Rrup(mw, rrupKm) {
  const C = RRUP
  const sat = (1 + C.c3 * Math.exp(mw - 5)) ** 2
  const mmi = C.c0 + C.c1 * mw + C.c2 * Math.log(Math.sqrt(rrupKm ** 2 + sat))
  return { mmi, sigma: sigma(C, rrupKm) }
}

// 震源距版本：真实地震（破裂面未知）
export function allen2012Rhyp(mw, rhypKm) {
  const C = RHYP
  const rm = C.m1 + C.m2 * Math.exp(mw - 5)
  let mmi = C.c0 + C.c1 * mw + C.c2 * Math.log(Math.sqrt(rhypKm ** 2 + rm ** 2))
  if (rhypKm > 50) mmi += C.c4 * Math.log(rhypKm / 50)
  return { mmi, sigma: sigma(C, rhypKm) }
}

export function predictMMI(model, mw, rKm) {
  return model === 'rrup' ? allen2012Rrup(mw, rKm) : allen2012Rhyp(mw, rKm)
}

export function inRange(mw) {
  return mw >= IPE_RANGE.mwMin - 1e-9 && mw <= IPE_RANGE.mwMax + 1e-9
}

/*
 * 烈度分级、配色与描述：采用 USGS ShakeMap 图例（“Perceived shaking”一行）
 *   https://www.usgs.gov/programs/earthquake-hazards/modified-mercalli-intensity-scale
 * 分级边界取四舍五入：VI 表示 5.5 ≤ MMI < 6.5，依此类推。
 */
export const MMI_CLASSES = [
  { level: 9, roman: 'IX+', min: 8.5, max: 13, color: '#ff9100', key: 'violent' },
  { level: 8, roman: 'VIII', min: 7.5, max: 8.5, color: '#ffc800', key: 'severe' },
  { level: 7, roman: 'VII', min: 6.5, max: 7.5, color: '#ffff00', key: 'veryStrong' },
  { level: 6, roman: 'VI', min: 5.5, max: 6.5, color: '#7aff93', key: 'strong' },
  { level: 5, roman: 'V', min: 4.5, max: 5.5, color: '#80ffff', key: 'moderate' }
]

// 等值面分界（从低到高）
export const MMI_BREAKS = [4.5, 5.5, 6.5, 7.5, 8.5, 13]

export function toRoman(mmi) {
  const n = Math.max(1, Math.min(12, Math.round(mmi)))
  return ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][n - 1]
}
