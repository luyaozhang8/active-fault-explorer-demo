<!--
  历史地震目录的数据状态：快照截至日期 + EMSC 实时补齐的地震数；可切换“仅用快照”（URL 参数 cat=snapshot）
  切换后重新加载页面，使所有统计使用同一份目录
-->
<template>
  <div v-if="catalogue" class="cat-status" :class="{ snap: catalogue.mode === 'snapshot', err: catalogue.error }">
    <i :class="catalogue.mode === 'snapshot' ? 'el-icon-lock' : 'el-icon-refresh'"></i>
    <span>{{ text }}</span>
    <a v-if="toggleable" class="toggle" @click="toggle">{{ catalogue.mode === 'snapshot' ? $t('catStatus.useLive') : $t('catStatus.useSnapshot') }}</a>
  </div>
</template>

<script>
export default {
  name: 'CatalogueStatus',
  props: {
    catalogue: { type: Object, default: null },
    toggleable: { type: Boolean, default: true }
  },
  computed: {
    text() {
      const c = this.catalogue
      if (c.mode === 'snapshot') return this.$t('catStatus.snapshot', { d: c.snapshotEnd })
      if (c.error) return this.$t('catStatus.error', { d: c.snapshotEnd })
      return this.$t('catStatus.live', { d: c.snapshotEnd, n: c.added, t: String(c.checkedAt).replace('T', ' ').slice(0, 16) })
    }
  },
  methods: {
    toggle() {
      const q = { ...this.$route.query }
      if (this.catalogue.mode === 'snapshot') delete q.cat
      else q.cat = 'snapshot'
      this.$router.replace({ query: q }).catch(() => {}).then(() => window.location.reload())
    }
  }
}
</script>

<style scoped>
.cat-status {
  display: block;
  margin: 6px 0;
  padding: 5px 8px;
  border-radius: 4px;
  background: #eef6ee;
  color: #3d6b42;
  font-size: 11px;
  line-height: 1.45;
}
.cat-status.snap {
  background: #f0f2f5;
  color: #606266;
}
.cat-status.err {
  background: #fdf0e6;
  color: #8a5a2b;
}
.cat-status i {
  margin-right: 4px;
}
.toggle {
  margin-left: 6px;
  color: #1F60A7;
  cursor: pointer;
  white-space: nowrap;
}
.toggle:hover {
  text-decoration: underline;
}
</style>
