<!-- 使用说明：内容在 src/data/guide.js（三种语言），跟随界面语言切换；可打印或保存为 PDF -->
<template>
  <div class="gd-page">
    <AnalysisHeader active="guide" class="no-print"></AnalysisHeader>
    <main class="gd-body">
      <div class="gd-wrap">
        <nav class="toc no-print">
          <div class="toc-title">{{ g.toc }}</div>
          <a v-for="s in g.sections" :key="s.id" :href="'#' + s.id" @click.prevent="jump(s.id)">{{ s.title }}</a>
          <el-button size="small" icon="el-icon-printer" class="print-btn" @click="print">{{ g.print }}</el-button>
        </nav>

        <article class="doc">
          <div class="doc-head">
            <div class="app">Urban Active Fault DB — Demo</div>
            <h1>{{ g.title }}</h1>
            <p class="lead">{{ g.lead }}</p>
          </div>

          <section v-for="s in g.sections" :id="s.id" :key="s.id" class="sec">
            <h2>{{ s.title }}</h2>
            <template v-for="(b, i) in s.blocks">
              <h3 v-if="b.h" :key="i">{{ b.h }}</h3>
              <p v-else-if="b.p" :key="i">{{ b.p }}</p>
              <ul v-else-if="b.ul" :key="i"><li v-for="(x, j) in b.ul" :key="j">{{ x }}</li></ul>
              <ol v-else-if="b.ol" :key="i"><li v-for="(x, j) in b.ol" :key="j">{{ x }}</li></ol>
              <div v-else-if="b.note" :key="i" class="note"><i class="el-icon-info"></i> {{ b.note }}</div>
              <table v-else-if="b.table" :key="i" class="tbl">
                <thead><tr><th v-for="h in b.table.head" :key="h">{{ h }}</th></tr></thead>
                <tbody><tr v-for="(r, j) in b.table.rows" :key="j"><td v-for="(c, k) in r" :key="k">{{ c }}</td></tr></tbody>
              </table>
              <div v-else-if="b.links" :key="i" class="links no-print">
                <el-button v-for="l in b.links" :key="l.label" size="mini" icon="el-icon-right" @click="$router.push(l.route)">{{ l.label }}</el-button>
              </div>
            </template>
          </section>

          <p class="foot">{{ $t('scenario.disclaimer') }}</p>
        </article>
      </div>
    </main>
  </div>
</template>

<script>
import AnalysisHeader from '@/components/AnalysisHeader.vue'
import { GUIDE } from '@/data/guide'

export default {
  name: 'Guide',
  components: { AnalysisHeader },
  computed: {
    g() {
      return GUIDE[this.$i18n.locale] || GUIDE.en
    }
  },
  watch: {
    // 打印 / 另存 PDF 时文件名跟随语言
    '$i18n.locale': { immediate: true, handler() { document.title = this.g.title + ' — Urban Active Fault DB Demo' } }
  },
  beforeDestroy() {
    document.title = 'Urban Active Fault DB — Demo'
  },
  methods: {
    jump(id) {
      const el = document.getElementById(id)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    },
    print() {
      window.print()
    }
  }
}
</script>

<style scoped>
.gd-page {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  background: #f4f6f9;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
  color: #303133;
}
.gd-body {
  flex: 1;
  overflow-y: auto;
  scroll-padding-top: 16px;
}
.gd-wrap {
  display: flex;
  gap: 28px;
  align-items: flex-start;
  max-width: 1120px;
  margin: 0 auto;
  padding: 24px 32px 48px;
  box-sizing: border-box;
}
.toc {
  position: sticky;
  top: 16px;
  flex: 0 0 210px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 13px;
}
.toc-title {
  font-weight: 600;
  color: #081E49;
  margin-bottom: 6px;
}
.toc a {
  color: #1F60A7;
  text-decoration: none;
  padding: 4px 6px;
  border-radius: 4px;
  line-height: 1.35;
}
.toc a:hover {
  background: #e6eef8;
}
.print-btn {
  margin-top: 12px;
  align-self: flex-start;
}
.doc {
  flex: 1;
  min-width: 0;
  background: #fff;
  padding: 28px 36px 32px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  border-radius: 6px;
  line-height: 1.65;
  font-size: 14px;
}
.doc p,
.doc li,
.doc td {
  word-break: normal;
  overflow-wrap: break-word;
  hyphens: auto;
}
.app {
  color: #909399;
  font-size: 12px;
  letter-spacing: 0.02em;
}
h1 {
  font-size: 26px;
  color: #081E49;
  margin: 2px 0 8px;
}
.lead {
  color: #606266;
  margin: 0;
}
h2 {
  font-size: 18px;
  color: #081E49;
  margin: 30px 0 10px;
  border-bottom: 2px solid #1F60A7;
  padding-bottom: 4px;
}
h3 {
  font-size: 15px;
  color: #081E49;
  margin: 16px 0 4px;
}
.doc p {
  margin: 6px 0;
}
.doc ul,
.doc ol {
  margin: 6px 0;
  padding-left: 22px;
}
.doc li {
  margin: 3px 0;
}
.note {
  margin: 10px 0;
  padding: 8px 12px;
  background: #fff8e6;
  border: 1px solid #f5dfa8;
  border-radius: 4px;
  color: #6b5a2b;
  font-size: 13px;
}
.tbl {
  width: 100%;
  border-collapse: collapse;
  margin: 8px 0;
  font-size: 13px;
}
.tbl th,
.tbl td {
  border: 1px solid #e3e7ec;
  padding: 6px 8px;
  text-align: left;
  vertical-align: top;
}
.tbl th {
  background: #f0f4f9;
  color: #081E49;
}
.links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 10px 0 4px;
}
.links .el-button + .el-button {
  margin-left: 0;
}
.foot {
  margin-top: 28px;
  padding-top: 10px;
  border-top: 1px solid #e3e7ec;
  color: #909399;
  font-size: 12px;
}

@media (max-width: 900px) {
  .toc {
    display: none;
  }
}

/* 打印 / 另存 PDF：只保留正文，章节不跨页断开标题 */
@media print {
  .no-print {
    display: none !important;
  }
  .gd-page {
    position: static;
    background: #fff;
  }
  .gd-body {
    overflow: visible;
  }
  .gd-wrap {
    display: block;
    padding: 0;
    max-width: none;
  }
  .doc {
    box-shadow: none;
    padding: 0;
    font-size: 11pt;
  }
  h2,
  h3 {
    break-after: avoid;
  }
  .tbl,
  .note,
  li {
    break-inside: avoid;
  }
}
</style>
