import Vue from 'vue'
import App from './App.vue'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
// 多语言排版修正（需在 Element 样式之后引入）
import '@/styles/i18n-layout.css'
import router from './router'
import store from './store/index.js'
import Vuex from 'vuex'
import OmMap from '@/components/omap'
import i18n from './i18n'


Vue.use(OmMap)
Vue.config.productionTip = false
// Element UI 组件文字跟随当前语言
Vue.use(ElementUI, { i18n: (key, value) => i18n.t(key, value) });
Vue.config.silent = true; // 关闭 Vue Router 的警告信息
Vue.use(Vuex);


new Vue({
  store,
  router,
  i18n,
  render: h => h(App),
}).$mount('#app')
