<!--
  最新地震（EMSC 实时）：FDSN 查询最近 N 天的地震 + WebSocket 推送新地震
  点击一行 → 以该地震生成情景（参数写入 URL）
-->
<template>
  <section class="live">
    <div class="lv-head">
      <h3>{{ $t('live.title') }}</h3>
      <span class="status" :class="status" :title="$t('live.status.' + status)"><i></i>{{ $t('live.status.' + status) }}</span>
    </div>
    <div class="lv-ctrl">
      <el-select :value="days" size="mini" class="sel" @change="v => $emit('params', { days: v, minMag })">
        <el-option v-for="d in [7, 30, 90]" :key="d" :value="d" :label="$t('live.days', { n: d })"></el-option>
      </el-select>
      <el-select :value="minMag" size="mini" class="sel" @change="v => $emit('params', { days, minMag: v })">
        <el-option v-for="m in [4, 4.5, 5]" :key="m" :value="m" :label="'M ≥ ' + m.toFixed(1)"></el-option>
      </el-select>
      <el-button size="mini" icon="el-icon-refresh" :loading="loading" @click="load">{{ $t('live.refresh') }}</el-button>
    </div>

    <div v-if="error" class="err">{{ $t('live.error') }}</div>
    <div v-else-if="!loading && !events.length" class="empty">{{ $t('live.none', { n: days, m: minMag.toFixed(1) }) }}</div>
    <ul v-else class="list">
      <li v-for="e in events" :key="e.id" :class="{ fresh: fresh[e.id], low: e.mag < 5 }" @click="$emit('open', e)">
        <span class="mag">M{{ e.mag.toFixed(1) }}<small>{{ e.magType }}</small></span>
        <span class="mid">
          <span class="region">{{ e.region }}<el-tag v-if="fresh[e.id]" size="mini" type="danger" effect="dark" class="new">{{ $t('live.new') }}</el-tag></span>
          <span class="sub">{{ ago(e.time) }} · {{ utc(e.time) }} UTC · {{ fmtDepth(e.depthKm) }} km</span>
        </span>
        <i class="el-icon-arrow-right"></i>
      </li>
    </ul>
    <p class="note">{{ $t('live.note') }}</p>
    <p class="credit">{{ $t('live.credit') }}<span v-if="loadedAt"> · {{ $t('live.loadedAt', { t: utc(loadedAt) }) }} UTC</span></p>
  </section>
</template>

<script>
import { fetchRecent, subscribeLive } from '@/utils/emscLive'

export default {
  name: 'LiveQuakes',
  props: {
    days: { type: Number, default: 30 },
    minMag: { type: Number, default: 4.5 }
  },
  data() {
    return { events: [], loading: false, error: false, status: 'connecting', fresh: {}, loadedAt: '', now: Date.now() }
  },
  watch: {
    days() { this.load() },
    minMag() { this.load(); this.resubscribe() }
  },
  mounted() {
    this.load()
    this.resubscribe()
    this.tick = setInterval(() => { this.now = Date.now() }, 60000) // 每分钟更新“x 分钟前”
  },
  beforeDestroy() {
    if (this.unsub) this.unsub()
    clearInterval(this.tick)
  },
  methods: {
    async load() {
      this.loading = true
      this.error = false
      try {
        this.events = await fetchRecent({ days: this.days, minMag: this.minMag })
        this.loadedAt = new Date().toISOString()
      } catch (e) {
        console.warn(e)
        this.error = true
      }
      this.loading = false
    },
    resubscribe() {
      if (this.unsub) this.unsub()
      this.unsub = subscribeLive({
        minMag: this.minMag,
        onStatus: s => { this.status = s },
        onEvent: e => this.onLive(e)
      })
    },
    onLive(e) {
      const i = this.events.findIndex(x => x.id === e.id)
      if (i >= 0) {
        this.events.splice(i, 1, e) // 参数更新
      } else {
        this.events.unshift(e)
        this.events.sort((a, b) => String(b.time).localeCompare(String(a.time)))
        this.$set(this.fresh, e.id, true)
        // 列表中新出现的地震（create，或首次达到震级下限的 update）弹出提示
        this.$notify({
          title: this.$t('live.notifyTitle'),
          message: `M${e.mag.toFixed(1)} ${e.magType} · ${e.region}`,
          type: 'warning',
          duration: 15000,
          onClick: () => this.$emit('open', e)
        })
      }
    },
    ago(t) {
      const d = new Date(t)
      const mins = Math.round((this.now - d.getTime()) / 60000)
      const rtf = new Intl.RelativeTimeFormat(this.$i18n.locale, { numeric: 'auto' })
      if (mins < 60) return rtf.format(-Math.max(0, mins), 'minute')
      if (mins < 48 * 60) return rtf.format(-Math.round(mins / 60), 'hour')
      return rtf.format(-Math.round(mins / 1440), 'day')
    },
    utc(t) {
      return String(t).replace('T', ' ').slice(0, 16)
    },
    fmtDepth(d) {
      return Math.round(d)
    }
  }
}
</script>

<style scoped>
.live {
  margin-top: 16px;
  border: 1px solid #e3e7ec;
  border-radius: 6px;
  padding: 10px 12px;
  background: #fff;
}
.lv-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
h3 {
  margin: 0;
  font-size: 14px;
  color: #081E49;
}
.status {
  font-size: 11px;
  color: #909399;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
}
.status i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #c0c4cc;
}
.status.live i {
  background: #3bb54a;
  box-shadow: 0 0 0 3px rgba(59, 181, 74, 0.2);
}
.status.connecting i {
  background: #e6a23c;
}
.lv-ctrl {
  display: flex;
  gap: 6px;
  margin: 8px 0;
}
.sel {
  width: 112px;
}
.sel + .sel {
  width: 92px;
}
.list {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 320px;
  overflow-y: auto;
}
.list li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 4px;
  border-top: 1px solid #f0f2f5;
  cursor: pointer;
}
.list li:hover {
  background: #f4f8fd;
}
.list li.fresh {
  background: #fff4f0;
}
.mag {
  flex: 0 0 56px;
  font-weight: 700;
  color: #081E49;
  font-size: 14px;
}
.mag small {
  font-weight: 400;
  color: #909399;
  margin-left: 2px;
  font-size: 10px;
}
.low .mag {
  color: #909399;
}
.mid {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.region {
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.new {
  margin-left: 6px;
}
.sub {
  font-size: 11px;
  color: #909399;
}
.empty,
.err {
  font-size: 12px;
  color: #909399;
  padding: 8px 0;
}
.err {
  color: #c45656;
}
.note,
.credit {
  margin: 8px 0 0;
  font-size: 11px;
  color: #909399;
  line-height: 1.5;
}
</style>
