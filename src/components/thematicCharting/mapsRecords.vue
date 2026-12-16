<!--
  制图记录：列出在本浏览器中生成过的成果图（见 utils/mapRecords.js）。
  来源成果图类型取自 URL 参数 from（刷新后仍在）；可切换为显示全部类型。
  “重新出图”按记录里的参数打开制图页并直接生成版面，在预览中下载 PNG / PDF；“删除”真正删除记录。
-->
<template>
  <div class="m-page">
    <div class="m-head">
      <el-breadcrumb separator-class="el-icon-arrow-left">
        <el-breadcrumb-item :to="{ name: sourcePage }">{{ $t(`charting.titles.${sourcePage}`) }}</el-breadcrumb-item>
        <el-breadcrumb-item>{{ $t('charting.records') }}</el-breadcrumb-item>
      </el-breadcrumb>
      <div class="m-tools">
        <el-checkbox :value="showAll" @change="v => setQuery({ all: v ? '1' : undefined })">{{ $t('charting.rec.showAll') }}</el-checkbox>
        <el-popconfirm v-if="rows.length" :title="$t('charting.rec.clearConfirm')" :confirm-button-text="$t('charting.delete')" :cancel-button-text="$t('common.cancel')" @confirm="clearAll">
          <el-button slot="reference" size="small" icon="el-icon-delete">{{ $t('charting.rec.clear') }}</el-button>
        </el-popconfirm>
      </div>
    </div>

    <el-table
      :data="rows"
      border
      :empty-text="$t('charting.rec.empty')"
      :default-sort="{ prop: 'createdAt', order: 'descending' }"
      :header-cell-style="{ backgroundColor: 'rgba(31,96,167,0.15)', color: '#000' }"
      class="m-table"
    >
      <el-table-column type="index" :label="$t('table.index')" width="60" align="center"></el-table-column>
      <el-table-column :label="$t('charting.rec.preview')" width="120" align="center">
        <template slot-scope="{ row }">
          <el-image v-if="row.thumb" :src="row.thumb" :preview-src-list="[row.thumb]" fit="cover" class="thumb"></el-image>
          <span v-else class="muted">—</span>
        </template>
      </el-table-column>
      <el-table-column prop="title" :label="$t('charting.mapTitle')" min-width="220" show-overflow-tooltip></el-table-column>
      <el-table-column v-if="showAll" :label="$t('charting.mapType')" min-width="170">
        <template slot-scope="{ row }">{{ $t(`charting.titles.${row.routeId}`) }}</template>
      </el-table-column>
      <el-table-column :label="$t('charting.extent')" min-width="200">
        <template slot-scope="{ row }">{{ bboxText(row.bbox) }}</template>
      </el-table-column>
      <el-table-column :label="$t('charting.organisation')" min-width="140" show-overflow-tooltip>
        <template slot-scope="{ row }">{{ row.org || '—' }}</template>
      </el-table-column>
      <el-table-column :label="$t('charting.cartographer')" min-width="110" show-overflow-tooltip>
        <template slot-scope="{ row }">{{ row.author || '—' }}</template>
      </el-table-column>
      <el-table-column prop="createdAt" :label="$t('charting.mapTime')" width="170" sortable>
        <template slot-scope="{ row }">{{ timeText(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column :label="$t('charting.status')" width="110">
        <template slot-scope="{ row }">
          <span v-if="row.status === 'done'" class="st ok"><i class="el-icon-success"></i>{{ $t('charting.statusDone') }}</span>
          <span v-else class="st bad"><i class="el-icon-error"></i>{{ $t('charting.statusFailed') }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="$t('table.actions')" width="250" align="center">
        <template slot-scope="{ row }">
          <el-button type="text" icon="el-icon-refresh-right" :title="$t('charting.rec.regenerateTip')" @click="open(row, true)">{{ $t('charting.rec.regenerate') }}</el-button>
          <el-button type="text" icon="el-icon-edit-outline" :title="$t('charting.rec.openTip')" @click="open(row, false)">{{ $t('charting.rec.open') }}</el-button>
          <el-popconfirm :title="$t('charting.rec.deleteConfirm')" :confirm-button-text="$t('charting.delete')" :cancel-button-text="$t('common.cancel')" @confirm="remove(row)">
            <el-button slot="reference" type="text" icon="el-icon-delete" class="danger">{{ $t('charting.delete') }}</el-button>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <div class="m-foot">
      <span>{{ $t('charting.totalProduced', { n: rows.length, title: showAll ? $t('charting.rec.allTypes') : $t(`charting.titles.${sourcePage}`) }) }}</span>
      <p class="muted">{{ $t('charting.rec.note') }}</p>
    </div>
  </div>
</template>

<script>
import { listRecords, removeRecord, clearRecords } from '@/utils/mapRecords'

const PAGES = ['activeFaultSurvey', 'lossAssessmentMaps', 'riskScreeningMaps']

export default {
  name: 'MapsRecords',
  data() {
    return {
      version: 0 // 删除后 +1，重新读取记录
    }
  },
  computed: {
    // 来源成果图类型（URL 参数 from；旧链接用 params.name）
    sourcePage() {
      const f = this.$route.query.from || this.$route.params.name
      return PAGES.includes(f) ? f : 'activeFaultSurvey'
    },
    showAll() {
      return this.$route.query.all === '1'
    },
    rows() {
      this.version // eslint-disable-line no-unused-expressions
      return listRecords(this.showAll ? null : this.sourcePage)
    }
  },
  methods: {
    setQuery(patch) {
      const q = { ...this.$route.query, ...patch }
      Object.keys(q).forEach(k => q[k] === undefined && delete q[k])
      this.$router.replace({ query: q }).catch(() => {})
    },
    bboxText(b) {
      if (!b || b.length !== 4) return '—'
      const lon = v => `${Math.abs(v).toFixed(2)}°${v < 0 ? 'W' : 'E'}`
      const lat = v => `${Math.abs(v).toFixed(2)}°${v < 0 ? 'S' : 'N'}`
      return `${lon(b[0])} – ${lon(b[2])}, ${lat(b[1])} – ${lat(b[3])}`
    },
    timeText(iso) {
      const d = new Date(iso)
      return isNaN(d) ? '—' : d.toLocaleString(this.$i18n.locale, { dateStyle: 'short', timeStyle: 'short' })
    },
    // 打开制图页（regenerate=true 时直接生成版面）
    open(row, regenerate) {
      const query = { ...(row.query || {}) }
      if (regenerate) query.gen = '1'
      this.$router.push({ name: row.routeId, query })
    },
    remove(row) {
      removeRecord(row.id)
      this.version++
    },
    clearAll() {
      clearRecords(this.showAll ? null : this.sourcePage)
      this.version++
    }
  }
}
</script>

<style scoped>
.m-page {
  position: absolute;
  top: 68px;
  left: 0;
  right: 0;
  min-width: 900px;
  padding: 20px;
  box-sizing: border-box;
}
.m-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.m-tools {
  display: flex;
  align-items: center;
  gap: 16px;
}
.m-table {
  width: 100%;
  box-shadow: 0 4px 10px #ededed;
}
.thumb {
  width: 96px;
  height: 64px;
  border: 1px solid #e3e3e3;
  border-radius: 3px;
  cursor: zoom-in;
  vertical-align: middle;
}
.st {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.st.ok i {
  color: #2e9d55;
}
.st.bad i {
  color: #e5534b;
}
.danger {
  color: #e5534b;
  margin-left: 10px;
}
.muted {
  color: #999;
}
.m-foot {
  margin-top: 14px;
  font-size: 14px;
  color: #303030;
}
.m-foot p {
  margin: 6px 0 0;
  font-size: 12px;
  line-height: 1.6;
}
</style>
