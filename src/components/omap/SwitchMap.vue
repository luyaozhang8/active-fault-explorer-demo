<template>
  <div class="swtich-container">
    <div class="switch-container2">
      <div v-show="isPopOpen" class="swtich-panel">
        <!-- <div class="switch-title"> -->
          <!-- <span class="panel-title">切换底图</span> -->
          <div class="luwang">
            <el-checkbox 
              v-model="lwValue"
              @change="lwSwitchChange"
              :true-label="1"
              :false-label="0"
            >
            </el-checkbox>
            <div style="font-size: 8px; color: #777777">{{ $t('map.labels') }}</div>
          </div>
        <!-- </div> -->
        <el-radio-group
          class="radio-group"
          v-model="radioValue"
          @change="mapChange"
        >
          <!-- 缩略图自带中文字样，用当前语言的标题覆盖 -->
          <el-radio class="radio-item" :label="2">
                <span class="thumb">
                  <img src="@/assets/logos/map2.png">
                  <span class="thumb-caption">{{ $t('map.basemaps.terrain') }}</span>
                </span>
            </el-radio>
            <el-radio class="radio-item" :label="3">
                <span class="thumb">
                  <img src="@/assets/logos/map3.png">
                  <span class="thumb-caption">{{ $t('map.basemaps.gray') }}</span>
                </span>
            </el-radio>
            <el-radio class="radio-item" :label="1">
                <span class="thumb">
                  <img src="@/assets/logos/map1.png">
                  <span class="thumb-caption">{{ $t('map.basemaps.imagery') }}</span>
                </span>
            </el-radio>
        </el-radio-group>
      </div>
      <div>
        <div class="switch-button" @click="showSwitchPop" :title="$t('map.switchBasemap')">
          <span class="thumb">
            <img src="@/assets/logos/map1.png">
            <span class="thumb-caption">{{ $t(currentLabelKey) }}</span>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { OMEvent } from "./js/OMapEvent";

export default {
  data() {
    return {
      isPopOpen: false,
      lwValue: 1,
      radioValue: 1,
      OMEvent: {},
    };
  },
  computed: {
    // 按钮上显示当前底图名称
    currentLabelKey() {
      const keys = { 1: "map.basemaps.imagery", 2: "map.basemaps.terrain", 3: "map.basemaps.gray" };
      return keys[this.radioValue];
    },
  },
  mounted() {
    this.omEvent = new OMEvent(this);
  },
  methods: {
    showSwitchPop() {
      this.isPopOpen = !this.isPopOpen;
    },

    clickItem(item, name) {
      this.omEvent.switchBaseLayer(item, name);
      // this.isPopOpen = false;
    },

    lwSwitchChange() {
      this.omEvent.emit("luwuvisible", this.lwValue == 1 ? true : false);
    },

    mapChange() {
      let key = "";
      let name = "";
      if (this.radioValue == 1) {
        key = "imagery";
        name = "Esri World Imagery";
      } else if (this.radioValue == 2) {
        key = "terrain";
        name = "Esri World Topo";
      } else if (this.radioValue == 3) {
        key = "gray";
        name = "Esri Light Gray";
      }
      this.omEvent.switchBaseLayer(key, name);
      this.isPopOpen = false;
    },
  },
};
</script>

<style scoped>
.el-switch__core {
  width: 15px !important;
  height: 10px !important;
}
.el-switch__core::after {
  width: 8px !important;
  height: 8px !important;
  margin-top: -1px;
}
.el-switch.is-checked .el-switch__core::after {
  margin-left: -8px !important;
}
</style>

<style scoped>
.swtich-container {
  position: absolute;
  z-index: 10;
  right: 16px;
  bottom: 142px;
}

.switch-container2 {
  display: flex;
  position: absolute;
  right: 0px;
  top: 0;
}

.switch-button {
  width: 40px;
  height: 40px;
  color: #2c2c2c;
  background-color: #fff; 
  border-radius: 5px;
  display: flex;
  justify-content: center;
  align-items: center;
  /* border: 1px solid #1b2544; */
}
/* 
.switch-button:hover {
  border: 1px solid rgb(76, 150, 247);
} */

.swtich-panel {
    width: 220px;
    margin-right: 5px;
    border-radius: 5px;
    background-color: white;
    display: flex;
    justify-content: center;
    margin-bottom: -110px;
    position: absolute;
    right: 45px;
    padding-top: 3px;
    bottom: 109px;
}
/* 缩略图 + 覆盖标题 */
.thumb {
  position: relative;
  display: inline-block;
  width: 36px;
  height: 36px;
  overflow: hidden;
  border-radius: 3px;
}
.thumb img {
  width: 36px;
  height: 36px;
  display: block;
}
.thumb-caption {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 13px;
  line-height: 13px;
  font-size: 8px;
  text-align: center;
  color: #ffffff;
  background: #1f60a7;
  white-space: nowrap;
  overflow: hidden;
}
.luwang{
  display: flex;
  align-items: center
}
.map-item {
  flex: 1;
  text-align: center;
}

.radio-group {
  display: flex;
  color: #181818;
}
.el-radio{
  display: flex;
  align-items: center;
  margin-right: 0px
}
.el-radio__label {
    padding: 0 4px;
    /* padding-left: 10px; */
}
.add{
  margin-right: 30px
}
.panel-title {
  font-size: 12px;
  color: #777777;
  margin-top: 4px;
}
.switch-title {
  margin-bottom: 10px;
  margin-top: 5px;
  justify-content: space-between;
  display: flex;
  margin-right: 10px;
}
</style>