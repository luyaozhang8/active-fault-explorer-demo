// 多语言入口：英文 / 德文 / 中文，默认英文，选择结果保存在 localStorage
import Vue from 'vue'
import VueI18n from 'vue-i18n'
import elementEn from 'element-ui/lib/locale/lang/en'
import elementDe from 'element-ui/lib/locale/lang/de'
import elementZh from 'element-ui/lib/locale/lang/zh-CN'
import en from './locales/en'
import de from './locales/de'
import zh from './locales/zh'

Vue.use(VueI18n)

export const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'de', label: 'Deutsch', short: 'DE' },
  { code: 'zh', label: '中文', short: '中文' }
]

const STORAGE_KEY = 'afe-locale'

function initialLocale() {
  const saved = window.localStorage.getItem(STORAGE_KEY)
  if (LANGUAGES.some(l => l.code === saved)) return saved
  return 'en'
}

const i18n = new VueI18n({
  locale: initialLocale(),
  fallbackLocale: 'en',
  messages: {
    en: { ...elementEn, ...en },
    de: { ...elementDe, ...de },
    zh: { ...elementZh, ...zh }
  }
})

// 切换语言：同步 html lang、页面标题并记住选择
export function setLocale(code) {
  i18n.locale = code
  window.localStorage.setItem(STORAGE_KEY, code)
  document.documentElement.setAttribute('lang', code === 'zh' ? 'zh-CN' : code)
  document.title = i18n.t('app.title')
}

setLocale(i18n.locale)

export default i18n
