<template>
  <div class="m-page">
    <div class="urban_activity">
      <div class="urban_header">
        <h2>{{ $t('charting.titles.riskScreeningMaps') }}</h2>
        <div @click="gomapsRecords()"><img src="@/assets/img/计算记录.png" alt="">{{ $t('charting.records') }}</div>
      </div>
      <div class="type_title"><img src="@/assets/img/类型配置.png" alt="">{{ $t('charting.typeConfig') }}</div>
      <label>{{ $t('charting.mapType') }}</label>
      <el-select style="width: 100%;" v-model="form.region" :placeholder="$t('charting.selectMapType')">
        <el-option :label="$t('charting.types.earthquakes')" value="shanghai"></el-option>
        <el-option :label="$t('charting.types.riskLevel')" value="beijing"></el-option>
        <el-option :label="$t('charting.types.economicLoss')" value="3"></el-option>
        <el-option :label="$t('charting.types.economicLossLevel')" value="4"></el-option>
        <el-option :label="$t('charting.types.casualties')" value="5"></el-option>
        <el-option :label="$t('charting.types.casualtyLevel')" value="6"></el-option>
        <el-option :label="$t('charting.types.riskPrevention')" value="7"></el-option>
      </el-select>
      <div class="type_title"><img src="@/assets/img/制图范围.png" alt="">{{ $t('charting.extent') }}</div>
      <el-radio v-model="radio" label="1">
        {{ $t('charting.customExtent') }}
        <div v-if="radio == 1" style="width: 100%;">
          <div style="width: 100%;">
            <el-input style="width: 220px; margin: 10px auto; display: block;" v-model="form.name" :placeholder="$t('charting.topLat')">
              <img style="margin-top: 50%;" slot="prefix" src="@/assets/img/纬度.png" alt="">
            </el-input>
          </div>
          <div class="therebox">
            <el-input style="width: 220px;" v-model="form.name" :placeholder="$t('charting.leftLon')">
              <img style="margin-top: 50%;" slot="prefix" src="@/assets/img/经度.png" alt="">
            </el-input>
            <el-button style="width: 80px; margin: 0 10px;" :disabled="whetherDisabled" :type="btnType">{{ $t('charting.adjust') }}</el-button>
            <el-input style="width: 220px;" v-model="form.name" :placeholder="$t('charting.rightLon')">
              <img style="margin-top: 50%;" slot="prefix" src="@/assets/img/经度.png" alt="">
            </el-input>
          </div>
          <div>
            <el-input style="width: 220px; margin: 10px auto; display: block;" v-model="form.name" :placeholder="$t('charting.bottomLat')">
              <img style="margin-top: 50%;" slot="prefix" src="@/assets/img/纬度.png" alt="">
            </el-input>
          </div>
        </div>
        
      </el-radio>
      <el-radio v-model="radio" label="2">
        {{ $t('charting.adminExtent') }}
        <el-row v-if="radio == 2" :gutter="20" style="margin-top: 10px;">
          <el-col :span="12">
            <el-select style="width: 100%;" v-model="form.region" :placeholder="$t('charting.selectCountry')">
              <el-option :label="$t('charting.region1')" value="shanghai"></el-option>
              <el-option :label="$t('charting.region2')" value="beijing"></el-option>
            </el-select>
          </el-col>
          <el-col :span="12">
            <el-select style="width: 100%;" v-model="form.region" :placeholder="$t('charting.selectCity')">
              <el-option :label="$t('charting.region1')" value="shanghai"></el-option>
              <el-option :label="$t('charting.region2')" value="beijing"></el-option>
            </el-select>
          </el-col>
        </el-row>
      </el-radio>
      <div class="type_title"><img src="@/assets/img/图面信息.png" alt="">{{ $t('charting.mapInfo') }}</div>
      <el-row :gutter="20">
        <el-col :span="12">
          <label>{{ $t('charting.mapTitle') }}</label>
          <el-input v-model="form.name" :placeholder="$t('charting.enterMapTitle')"></el-input>
        </el-col>
        <el-col :span="12">
          <label>{{ $t('charting.mapDate') }}</label>
          <el-date-picker
            v-model="form.time"
            type="date"
            :placeholder="$t('charting.selectDate')">
          </el-date-picker>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <label>{{ $t('charting.organisation') }}</label>
          <el-input v-model="form.name" :placeholder="$t('charting.enterOrganisation')"></el-input>
        </el-col>
        <el-col :span="12">
          <label>{{ $t('charting.cartographer') }}</label>
          <el-input v-model="form.name" :placeholder="$t('charting.enterCartographer')"></el-input>
        </el-col>
      </el-row>
      <el-button class="disabledbtn" :disabled="whetherDisabled" :type="btnType">{{ $t('charting.start') }}</el-button>
    </div>
    <mapview class="mapview" :isShowCapture="false" ref="mapview">
      <SwitchMap id="swtichMap" ref="switchMap"></SwitchMap>
      <footinfo  class='footinfo'></footinfo>
    </mapview>
  </div>
</template>
<script>
import mapview from "../omap/mapview.vue"
import SwitchMap from "../omap/SwitchMap.vue";
import footinfo from "../omap/footinfo.vue";
export default{
  components: { 
      mapview, SwitchMap, footinfo
  },
  data(){
    return{
      radio: '1',
      form: {},
      whetherDisabled: true,
      btnType: 'info'
    }
  },
  created() {
    
  },
  mounted() {
    this.$refs.switchMap.clickItem("gray","Esri Light Gray") 
  },
  methods:{
    gomapsRecords(){
      this.$router.push({name: "mapsRecords", params:{name: 'riskScreeningMaps'}})
    }
  }
}
</script>
<style scoped>
.urban_activity{
  width: 30%;
  height: calc(100vh - 68px);
  background-color: white;
  padding: 16px;
}
#swtichMap {
    position: absolute;
    right: 16px;
    bottom: 142px;
    width: 40px;
    height: 40px;
    border-radius: 5px;
    /* background: #ffffff; */
    box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.6);
}
.mapview {
  height: calc(100vh - 68px);
  width:70%;
  /* background: red; */
}
.footinfo {
  height: 30px;
  background: #ffffff;
  border-radius: 6px;
  /* opacity: 0.6; */
}
.m-page{
  z-index: 1;
  position: absolute;
  width: 100%;
  min-width: 800px;
  min-height: calc(100% - 68px);
  /* padding: 20px; */
  top: 68px;
  display: flex;
}
.urban_header{
  width: 100%;
  display: flex;
  justify-content: space-between;
}
.urban_header > h2{
  font-size: 18px;
  line-height: 1.3;
  color: #000000;
  font-weight: 550;
}
.urban_header > div{
  /* 不换行、不被压缩 */
  flex-shrink: 0;
  white-space: nowrap;
  margin-left: 12px;
  display: flex;
  align-items: center;
  font-weight: 550;
  font-size: 16px;
  color: #303030;
  cursor: pointer;
}
.urban_header > div > img{
  width: 16px;
  height: 16px;
  margin-right: 10px;
}
.type_title{
  margin-top: 25px;
  display: flex;
  align-items: center;
  font-weight: 550;
  font-size: 18px;
  color: #181818;
}
.type_title > img{
  width: 24px;
  height: 24px;
  margin-right: 10px;
}
label{
  display: block;
  font-size: 16px;
  color: #181818;
  margin: 16px 0 10px 0;
}
.disabledbtn{
  width: 240px;
  height: 38px;
  display: block;
  margin: 40px auto;
  /* margin-left: 500px; */
}
.therebox{
  width: 100%;
  display: flex;
  justify-content: center;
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

