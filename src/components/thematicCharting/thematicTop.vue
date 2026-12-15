<template>
  <!-- 首页导航栏 -->
  <div>
    <div class="topNav">
      <div class="top_title">
        <img src="@/assets/logos/logo.png" alt="">
        <span>{{ $t('app.title') }}</span>
      </div>
      <div class="chek_title">
        <div class="guanli">
          <!-- 路由名为英文 ID，显示文字取自 charting.titles -->
          <div v-for="id in pages" :key="id" class="head_icon" @click="goAuthority(id)" :class="pageName==id? 'chengeit':''">
            <p>
              {{ $t(`charting.tabs.${id}`) }}
            </p>
          </div>
          <div class="head_icon" @click="goScenario()"><p>{{ $t('site.tabs.scenario') }}</p></div>
          <div @click="goHomepage()" class="head_icon_img">
            <img src="@/assets/img/系统导航.png" alt="">
            <span>{{ $t('header.home') }}</span>
          </div>
        </div>
        <!-- 语言切换 -->
        <LangSwitch class="lang"></LangSwitch>
        <div class="head_img">
          <img src="@/assets/logos/logo.png" alt="">
        </div>
      </div>
    </div>
    <!-- 三个标签共用制图组件：按路由名重建 -->
    <router-view :key="$route.name"></router-view>
  </div>
  
</template>

<script>
import LangSwitch from "@/components/LangSwitch.vue"
import { lastScenarioQuery } from "@/utils/scenario"

export default {
  components: { LangSwitch },
  data() {
    return {
      pageName: "activeFaultSurvey",
      pages: ["activeFaultSurvey", "lossAssessmentMaps", "riskScreeningMaps"],
    };
  },

  computed: {
  },
  watch: {
    $route() {
      this.activeIndex = this.$route.matched[1].name;
    }
  },
  created() {
    this.pageName = this.$route.matched[1].name;
  },
  methods: {
    goScenario() {
      this.$router.push({ path: '/scenario', query: lastScenarioQuery() || {} })
    },
    goAuthority(val){
      this.$router.push({ name: val})
      this.pageName = val
    },
    goHomepage(){
      this.$router.push('/');
    }
  },
  mounted() {
  },
};
</script>

<style scoped>
/* 窄屏时隐藏右上角重复的 logo，给导航项留出空间（德文最长） */
@media (max-width: 1440px) {
  .head_img {
    display: none !important;
  }
  .top_title > img {
    margin: 0 12px;
  }
}
.topNav{
  position: absolute;
  width: 100%;
  min-width: 1200px;
  height: 68px;
  background: #1F60A7;
  display: flex;
  justify-content: space-between;
  top: 0;
  left: 0;
  /* line-height: 68px; */
  color: white;
}
.top_title{
  height: 68px;
  line-height: 68px;
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  white-space: nowrap;
}
.top_title > span{
  font-size: 22px;
  font-weight: 500;
}
.top_title > img{
  width: 32px;
  height: 32px;
  margin: 0 18px;
}
.chek_title{
  height: 68px;
  display: flex;
  align-items: center;
  font-weight: 500;
  font-size: 16px;
  color: #FFFFFF;
}
.guanli{
  display: flex;
}
.guanli > div{
  /* 宽度随译文自适应 */
  padding: 0 16px;
  white-space: nowrap;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.head_icon > p{
  /* 宽度随译文自适应 */
  line-height: 68px;
  text-align: center;
}
.guanli > .head_icon::after{
  content: '|';
  font-size: 20px;
  color: rgba(255,255,255,0.1);
  line-height: 68px;
  position: relative;
  right: -3px;
}
.head_icon_img{
  width: auto !important;
}
.head_icon_img::after{
  content: '|';
  font-size: 20px;
  color: rgba(255,255,255,0.1);
  line-height: 68px;
  position: relative;
  right: -30px;
}
.head_icon_img > img{
  width: 20px;
  height: 20px;
  margin-right: 10px;
}
.guanli > div:hover{
  cursor: pointer;
  background: #195392;
}
.chengeit{
  background: #195392;
}
.head_img{
  width: 70px;
  height: 68px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.head_img > img{
  width: 36px;
  height: 36px;
  border-radius: 50%;
}
.head_img:hover{
  cursor: pointer;
}
/* 语言切换按钮间距 */
.lang{
  margin: 0 12px;
}
</style>
