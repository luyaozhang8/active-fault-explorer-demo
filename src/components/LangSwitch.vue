<template>
  <!-- 语言切换：EN / DE / 中文 -->
  <el-dropdown trigger="click" class="lang-switch" @command="change">
    <span class="lang-trigger" :title="$t('app.language')">
      <svg class="lang-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
      <span>{{ current.short }}</span>
      <i class="el-icon-arrow-down el-icon--right"></i>
    </span>
    <el-dropdown-menu slot="dropdown">
      <el-dropdown-item
        v-for="lang in languages"
        :key="lang.code"
        :command="lang.code"
        :class="{ 'is-active-lang': lang.code === $i18n.locale }"
      >{{ lang.label }}</el-dropdown-item>
    </el-dropdown-menu>
  </el-dropdown>
</template>

<script>
import { LANGUAGES, setLocale } from '@/i18n'

export default {
  name: 'LangSwitch',
  data() {
    return { languages: LANGUAGES }
  },
  computed: {
    current() {
      return this.languages.find(l => l.code === this.$i18n.locale) || this.languages[0]
    }
  },
  methods: {
    change(code) {
      setLocale(code)
    }
  }
}
</script>

<style scoped>
.lang-switch {
  color: #ffffff;
  cursor: pointer;
}
.lang-trigger {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  font-size: 15px;
  color: #ffffff;
  border-radius: 4px;
  user-select: none;
}
.lang-trigger:hover {
  background: rgba(255, 255, 255, 0.12);
}
.lang-icon {
  width: 18px;
  height: 18px;
}
.is-active-lang {
  color: #1f60a7;
  font-weight: 600;
}
</style>
