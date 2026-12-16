<template>
  <div class="swtich-container">
    <div class="switch-container2">
      <!-- 底图面板：缩略图卡片直接点选，不再用单选小圆圈 -->
      <div v-show="isPopOpen" class="swtich-panel">
        <div class="panel-head">
          <span class="panel-title">{{ $t('map.switchBasemap') }}</span>
          <el-tooltip :disabled="hasRefLayer" :content="$t('map.labelsBuiltIn')" placement="top">
            <span class="label-toggle">
              <!-- 地形图注记内置：开关显示为开、不可操作 -->
              <el-switch :value="hasRefLayer ? lwValue : 1" :active-value="1" :inactive-value="0" :disabled="!hasRefLayer" @input="v => (lwValue = v)" @change="lwSwitchChange"></el-switch>
              <span :class="{ off: !hasRefLayer }">{{ $t('map.labels') }}</span>
            </span>
          </el-tooltip>
        </div>
        <div class="cards">
          <div
            v-for="b in basemaps"
            :key="b.id"
            :class="['card', { active: radioValue === b.id }]"
            role="button"
            tabindex="0"
            @click="select(b.id)"
            @keydown.enter="select(b.id)"
          >
            <span class="thumb">
              <img v-for="(u, k) in b.thumbs" :key="k" :src="u" alt="">
              <i v-if="radioValue === b.id" class="el-icon-check tick"></i>
            </span>
            <span class="card-label">{{ $t(b.labelKey) }}</span>
          </div>
        </div>
      </div>
      <div>
        <div class="switch-button" @click="showSwitchPop" :title="$t('map.switchBasemap')">
          <span class="thumb small">
            <img v-for="(u, k) in current.thumbs" :key="k" :src="u" alt="">
          </span>
          <span class="btn-caption">{{ $t(current.labelKey) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { OMEvent } from "./js/OMapEvent";

// 缩略图直接取当前底图的一张瓦片（z5，阿尔卑斯—意大利北部），与地图实际样式一致
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/";
const TILE = "/MapServer/tile/5/11/16";

export default {
  data() {
    return {
      isPopOpen: false,
      lwValue: 1,
      radioValue: 1,
      OMEvent: {},
      // id 与原 radio 值一致：1 影像，2 地形，3 浅灰
      basemaps: [
        { id: 1, key: "imagery", name: "Esri World Imagery", labelKey: "map.basemaps.imagery", ref: true,
          thumbs: [ESRI + "World_Imagery" + TILE, ESRI + "Reference/World_Boundaries_and_Places" + TILE] },
        { id: 2, key: "terrain", name: "Esri World Topo", labelKey: "map.basemaps.terrain", ref: false,
          thumbs: [ESRI + "World_Topo_Map" + TILE] },
        { id: 3, key: "gray", name: "Esri Light Gray", labelKey: "map.basemaps.gray", ref: true,
          thumbs: [ESRI + "Canvas/World_Light_Gray_Base" + TILE, ESRI + "Canvas/World_Light_Gray_Reference" + TILE] },
      ],
    };
  },
  computed: {
    current() {
      return this.basemaps.find((b) => b.id === this.radioValue);
    },
    // 地形图注记已烧在底图里，单独的注记层不存在，开关无效
    hasRefLayer() {
      return this.current.ref;
    },
  },
  mounted() {
    this.omEvent = new OMEvent(this);
    // 每个页面的地图都以影像底图初始化；重置全局记录，否则上个页面选过的底图在这里点了不生效
    OMEvent.prototype.currentBaseMapType = "imagery";
  },
  methods: {
    showSwitchPop() {
      this.isPopOpen = !this.isPopOpen;
    },
    lwSwitchChange() {
      this.omEvent.emit("luwuvisible", this.lwValue == 1);
    },
    select(id) {
      this.radioValue = id;
      const b = this.current;
      this.omEvent.switchBaseLayer(b.key, b.name);
      // 新底图的注记层沿用当前开关状态
      if (b.ref) this.omEvent.emit("luwuvisible", this.lwValue == 1);
      this.isPopOpen = false;
    },
  },
};
</script>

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
  right: 0;
  top: 0;
}
.switch-button {
  width: 40px;
  height: 40px;
  background-color: #fff;
  border-radius: 5px;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
}
.switch-button .btn-caption {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  font-size: 9px;
  line-height: 13px;
  text-align: center;
  color: #fff;
  background: rgba(31, 96, 167, 0.9);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.swtich-panel {
  position: absolute;
  right: 48px;
  bottom: 0;
  padding: 10px 12px 12px;
  background: #fff;
  border-radius: 6px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.18);
}
.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 10px;
}
.panel-title {
  font-size: 13px;
  font-weight: 600;
  color: #303030;
  white-space: nowrap;
}
.label-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #303030;
  white-space: nowrap;
}
.label-toggle .off {
  color: #aaa;
}
.cards {
  display: flex;
  gap: 10px;
}
.card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  outline: none;
}
.thumb {
  position: relative;
  display: block;
  width: 64px;
  height: 64px;
  border-radius: 4px;
  overflow: hidden;
  border: 2px solid #e3e3e3;
  box-sizing: border-box;
  background: #eef1f5;
}
.thumb.small {
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 0;
}
.thumb img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.card:hover .thumb,
.card:focus-visible .thumb {
  border-color: #8fb3db;
}
.card.active .thumb {
  border-color: #1f60a7;
}
.tick {
  position: absolute;
  right: 2px;
  top: 2px;
  width: 16px;
  height: 16px;
  line-height: 16px;
  text-align: center;
  font-size: 11px;
  color: #fff;
  background: #1f60a7;
  border-radius: 50%;
}
.card-label {
  font-size: 12px;
  color: #555;
  white-space: nowrap;
}
.card.active .card-label {
  color: #1f60a7;
  font-weight: 600;
}
</style>
