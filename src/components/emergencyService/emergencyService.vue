<!-- 震后 12 小时应急服务响应清单：表单（可由地震情景自动填充，也可手动填写） -->
<template>
  <div class="m-page">
    <div class="downlodeBox">
      <span @click="downloadGeneric">
        <img src="@/assets/img/通用清单下载.png" alt="">
        {{ $t('emergency.downloadGeneric') }}
      </span>
      <span @click="gomergencyhistory()">
        <img src="@/assets/img/计算记录.png" alt="">
        {{ $t('emergency.history') }}
      </span>
    </div>
    <div class="formBox">
      <h1>{{ $t('emergency.title') }}</h1>
      <p v-if="fromScenario" class="prefill"><i class="el-icon-info"></i> {{ $t('checklist.prefilled') }}</p>
      <el-form style="width: 860px; margin: 0 auto;" ref="form" :model="form" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <label>{{ $t('emergency.name') }}</label>
            <el-input v-model="form.name" :placeholder="$t('emergency.enterName')"></el-input>
          </el-col>
          <el-col :span="12">
            <label>{{ $t('emergency.type') }}</label>
            <el-select style="width: 100%;" v-model="form.source" disabled>
              <el-option :label="$t('scenario.kind.emsc')" value="emsc"></el-option>
              <el-option :label="$t('scenario.kind.fault')" value="fault"></el-option>
              <el-option :label="$t('scenario.kind.manual')" value="manual"></el-option>
            </el-select>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <label>{{ $t('emergency.lon') }}</label>
            <el-input v-model="form.lon" :placeholder="$t('emergency.enterLon')">
              <img style="margin-top: 50%;" slot="prefix" src="@/assets/img/经度.png" alt="">
            </el-input>
          </el-col>
          <el-col :span="12">
            <label>{{ $t('emergency.lat') }}</label>
            <el-input v-model="form.lat" :placeholder="$t('emergency.enterLat')">
              <img style="margin-top: 50%;" slot="prefix" src="@/assets/img/纬度.png" alt="">
            </el-input>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <label>{{ $t('emergency.mag') }}</label>
            <el-input v-model="form.mw" :placeholder="$t('damage.picker.enterMag')"></el-input>
          </el-col>
          <el-col :span="12">
            <label>{{ $t('emergency.depth') }}</label>
            <el-input v-model="form.depth" :placeholder="$t('damage.picker.enterDepth')"></el-input>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <label>{{ $t('emergency.time') }}</label>
            <el-date-picker
              v-model="form.time"
              style="display: block; width: 100%"
              format="yyyy-MM-dd HH:mm"
              value-format="yyyy-MM-dd HH:mm:ss"
              type="datetime"
              :placeholder="$t('emergency.selectTime')"
            />
            <span style="color: #F87A35;font-size: 14px;">
              <i class="el-icon-warning-outline"></i>
              {{ $t('emergency.timeHint') }}
            </span>
          </el-col>
          <el-col :span="12">
            <label>{{ $t('emergency.refLocation') }}</label>
            <el-input v-model="form.ref" :placeholder="$t('emergency.enterRefLocation')"></el-input>
          </el-col>
        </el-row>
        <label>{{ $t('damage.batch.model') }}</label>
        <p style="margin: 10px 0; font-size: 16px;" >{{ $t('damage.batch.attenuation') }}</p>
        <el-select style="width: 100%;" v-model="form.model" :placeholder="$t('damage.batch.selectAttenuation')">
          <el-option :label="$t('checklist.modelRhyp')" value="rhyp"></el-option>
          <el-option :label="$t('checklist.modelRrup')" value="rrup" :disabled="form.source !== 'fault'"></el-option>
        </el-select>
        <p v-if="error" class="form-error">{{ error }}</p>
      </el-form>
      <el-button class="disabledbtn" :disabled="!canGenerate" :type="canGenerate ? 'primary' : 'info'" @click="generate">{{ $t('emergency.generate') }}</el-button>
    </div>
  </div>
</template>

<script>
import { loadAnalysisDataCached } from '@/utils/faultAnalysis'
import { resolveScenario, scenarioQuery, fmtMw, loadTowns, nearestTown } from '@/utils/scenario'
import { inRange } from '@/utils/ipe'
import { genericChecklistMarkdown } from '@/utils/checklistExport'

export default {
  data() {
    return {
      form: { name: '', source: 'manual', lon: '', lat: '', mw: '', depth: '', time: '', ref: '', model: 'rhyp' },
      fromScenario: null,
      error: ''
    }
  },
  computed: {
    canGenerate() {
      const f = this.form
      return [f.lon, f.lat, f.mw, f.depth].every(v => v !== '' && isFinite(Number(v))) && !!f.time
    }
  },
  watch: {
    '$route.query'() { this.prefill() }
  },
  async mounted() {
    const base = process.env.BASE_URL + 'data/'
    const [ad, towns] = await Promise.all([loadAnalysisDataCached(base), loadTowns(base)])
    this.ad = ad
    this.towns = towns.rows
    this.prefill()
  },
  methods: {
    // 从情景进入时自动填充全部字段
    prefill() {
      const s = resolveScenario(this.ad, this.$route.query)
      this.fromScenario = s
      this.error = ''
      if (!s) return
      const near = nearestTown(s, this.towns)
      const name = s.source === 'emsc' ? `${s.region} ${s.date} M${fmtMw(s.mw)}`
        : s.source === 'fault' ? this.$t('scenario.faultName', { fault: s.faultLabel, mw: fmtMw(s.mw) })
          : (s.manualName || '')
      this.form = {
        name,
        source: s.source,
        lon: s.lon.toFixed(4),
        lat: s.lat.toFixed(4),
        mw: fmtMw(s.mw),
        depth: String(s.depthKm),
        // 真实地震取 EMSC 发震时刻；断层情景为空，由用户指定
        time: s.timeUtc ? String(s.timeUtc).replace(' UTC', '').slice(0, 19) : '',
        ref: near ? `${near.name} (${near.cc}), ${near.distKm.toFixed(0)} km` : '',
        model: s.source === 'fault' ? 'rrup' : 'rhyp'
      }
    },
    generate() {
      const f = this.form
      const mw = Number(f.mw)
      if (!inRange(mw)) {
        this.error = this.$t('scenario.outOfRange', { mw: fmtMw(mw), min: '5.0', max: '7.9' })
        return
      }
      const s = this.fromScenario
      let query
      // 与情景一致时沿用情景编码（断层情景保留迹线）；手动改动过参数则作为手动情景
      const same = s && Number(f.lon).toFixed(4) === s.lon.toFixed(4) && Number(f.lat).toFixed(4) === s.lat.toFixed(4) &&
        fmtMw(mw) === fmtMw(s.mw) && Number(f.depth) === Number(s.depthKm)
      if (same) query = scenarioQuery(s)
      else query = { src: 'manual', lon: String(Number(f.lon)), lat: String(Number(f.lat)), mw: fmtMw(mw), depth: String(Number(f.depth)) }
      query = { ...query, name: f.name || undefined, t: f.time.replace(' ', 'T') + 'Z', model: f.model, ref: f.ref || undefined }
      this.$router.push({ path: '/emergencyService/checklist', query })
    },
    downloadGeneric() {
      const md = genericChecklistMarkdown(this.$t.bind(this))
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown;charset=utf-8' }))
      a.download = 'generic-12h-checklist.md'
      a.click()
      URL.revokeObjectURL(a.href)
    },
    gomergencyhistory() {
      this.$router.push({ name: 'mergencyhistory' })
    }
  }
}
</script>

<style scoped>
.m-page{
  z-index: 1;
  position: absolute;
  width: 100%;
  min-width: 800px;
  min-height: calc(100% - 68px);
  /* padding: 20px; */
  top: 68px;
}
.downlodeBox{
  position: absolute;
  top: 20px;
  right: 20px;
  display: flex;
}
.downlodeBox > span{
  display: flex;
  align-items: center;
  margin-left: 20px;
  font-size: 18px;
  color: #303030;
  cursor: pointer;
}
.downlodeBox > span > img{
  width: 24px;
  height: 24px;
  margin-right: 8px;
}
.formBox{
  width: 100%;
}
.formBox > h1{
  font-size: 32px;
  color: #081E49;
  text-align: center;
  margin: 30px 0 20px 0;
}
.formBox label{
  font-size: 18px;
  color: #181818;
  line-height: 50px;
}
.el-row{
  margin-top: 16px;
}
.prefill{
  width: 860px;
  margin: 0 auto;
  padding: 8px 12px;
  background: #e8f1fb;
  color: #1F60A7;
  border-radius: 4px;
  font-size: 14px;
}
.form-error{
  color: #b42318;
  margin-top: 12px;
}
.disabledbtn{
  width: 280px;
  height: 38px;
  display: block;
  margin: 40px auto;
  /* margin-left: 500px; */
}
</style>
<style>
.el-input__inner {
  background-color: #f9f9f9 !important; 
  /* border: none !important; */
}
.el-button--primary{
  background-color: #1F60A7 !important;
}
.el-button--info{
  color: #bab9b9 !important;
  border: none;
  background-color: #EEEEEE !important;
}
</style>

