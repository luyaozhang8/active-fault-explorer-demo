<template>
  <div class="m-page">
    <div class="downlodeBox">
      <span>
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
      <el-form style="width: 860px; margin: 0 auto;" ref="form" :model="form" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <label>{{ $t('emergency.name') }}</label>
            <el-input v-model="form.name" :placeholder="$t('emergency.enterName')"></el-input>
          </el-col>
          <el-col :span="12">
            <label>{{ $t('emergency.type') }}</label>
            <el-select style="width: 100%;" v-model="form.region" :placeholder="$t('emergency.selectType')">
              <el-option :label="$t('charting.region1')" value="shanghai"></el-option>
              <el-option :label="$t('charting.region2')" value="beijing"></el-option>
            </el-select>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <label>{{ $t('emergency.lon') }}</label>
            <el-input v-model="form.name" :placeholder="$t('emergency.enterLon')">
              <img style="margin-top: 50%;" slot="prefix" src="@/assets/img/经度.png" alt="">
            </el-input>
          </el-col>
          <el-col :span="12">
            <label>{{ $t('emergency.lat') }}</label>
            <el-input v-model="form.name" :placeholder="$t('emergency.enterLat')">
              <img style="margin-top: 50%;" slot="prefix" src="@/assets/img/纬度.png" alt="">
            </el-input>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <label>{{ $t('emergency.mag') }}</label>
            <el-input v-model="form.name" :placeholder="$t('damage.picker.enterMag')"></el-input>
          </el-col>
          <el-col :span="12">
            <label>{{ $t('emergency.depth') }}</label>
            <el-input v-model="form.name" :placeholder="$t('damage.picker.enterDepth')"></el-input>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <label>{{ $t('emergency.time') }}</label>
            <el-date-picker
              v-model="form.startTime"
              :picker-options="pickerOptions"
              style="display: block; width: 100%"
              format="yyyy-MM-dd HH:mm"
              value-format="timestamp"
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
            <el-input v-model="form.name" :placeholder="$t('emergency.enterRefLocation')"></el-input>
          </el-col>
        </el-row>
        <label>{{ $t('damage.batch.model') }}</label>
        <p style="margin: 10px 0; font-size: 16px;" >{{ $t('damage.batch.attenuation') }}</p>
        <el-select style="width: 100%;" v-model="form.region" :placeholder="$t('damage.batch.selectAttenuation')">
          <el-option :label="$t('charting.region1')" value="shanghai"></el-option>
          <el-option :label="$t('charting.region2')" value="beijing"></el-option>
        </el-select>
      </el-form>
      <el-button class="disabledbtn" :disabled="whetherDisabled" :type="btnType">{{ $t('emergency.generate') }}</el-button>
    </div>
  </div>
</template>
<script>
export default{
  data(){
      return{
         form: {},
         whetherDisabled: true,
         btnType: 'info',
         pickerOptions: {
          disabledDate: time => {
            return time.getTime() > Date.now()
          },
          selectableRange:'00:00:00 - ' + new Date().getHours() + ':'+(new Date().getMinutes()+1)+':00'
        }
      }
  },
  watch:{
    // 开始时间
    'form.startTime'(selectTime){
      const date = new Date(new Date(selectTime).setHours(0,0,0,0)).getTime()
      const today = new Date(new Date().setHours(0,0,0,0)).getTime()
      if (date < today){
        // 当选择的日期小于当天的时候，这个时候就要把时分秒的限制打开
        this.pickerOptions.selectableRange = '00:00:00 - 23:59:59'
      }else {
        // 当选择的日期等于当天的时候，这时需要限制时分秒小于当前时间
        this.pickerOptions.selectableRange =  new Date().getHours() + ':'+(new Date().getMinutes()+1)+':00' - '- 23:59:59'
      }
    },
  },
  methods:{
    gomergencyhistory(){
      this.$router.push({name: 'mergencyhistory'})
    },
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

