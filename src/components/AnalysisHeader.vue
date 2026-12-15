<!-- 分析类页面（场地查询 / 断层活动性 / 地震情景）共用的顶部导航 -->
<template>
  <header class="sc-header">
    <div class="sc-brand" @click="go('/')">
      <img src="@/assets/logos/logo.png" alt="">
      <span>{{ $t('app.title') }}</span>
    </div>
    <nav class="sc-nav">
      <div class="menu" :class="{ active: active === 'site' }" @click="go('/siteCheck', { tab: 'site' })">{{ $t('site.tabs.site') }}</div>
      <div class="menu" :class="{ active: active === 'activity' }" @click="go('/siteCheck', { tab: 'activity' })">{{ $t('site.tabs.activity') }}</div>
      <div class="menu" :class="{ active: active === 'scenario' }" @click="goScenario">{{ $t('site.tabs.scenario') }}</div>
      <div class="menu" @click="goMap">{{ $t('site.tabs.map') }}</div>
      <div class="menu" :class="{ active: active === 'sources' }" @click="go('/dataSources')">{{ $t('sources.nav') }}</div>
      <div class="menu" :class="{ active: active === 'guide' }" @click="go('/guide')">{{ $t('guide.nav') }}</div>
      <div class="menu" @click="go('/')"><i class="el-icon-s-home"></i>{{ $t('header.home') }}</div>
      <LangSwitch class="lang"></LangSwitch>
    </nav>
  </header>
</template>

<script>
import LangSwitch from '@/components/LangSwitch.vue'
import { LAST_SCENARIO_KEY, lastScenarioQuery } from '@/utils/scenario'

export { LAST_SCENARIO_KEY }

export default {
  name: 'AnalysisHeader',
  components: { LangSwitch },
  props: { active: { type: String, default: '' } },
  methods: {
    go(path, query) {
      this.$router.push(query ? { path, query } : path)
    },
    goScenario() {
      this.$router.push({ path: '/scenario', query: lastScenarioQuery() || {} })
    },
    goMap() {
      this.$store.dispatch('page/changepage0', 1)
      this.$router.push('/projectBrowse')
    }
  }
}
</script>

<style scoped>
.sc-header {
  height: 60px;
  flex-shrink: 0;
  background: #1F60A7;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-left: 16px;
}
.sc-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 19px;
  cursor: pointer;
  white-space: nowrap;
}
.sc-brand img {
  width: 32px;
  height: 32px;
}
.sc-nav {
  display: flex;
  align-items: center;
  height: 100%;
}
.sc-nav .menu {
  height: 100%;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 16px;
  font-size: 15px;
  white-space: nowrap;
  cursor: pointer;
}
.sc-nav .menu:hover,
.sc-nav .menu.active {
  background: #195392;
}
.sc-nav .lang {
  margin: 0 12px;
}
</style>
