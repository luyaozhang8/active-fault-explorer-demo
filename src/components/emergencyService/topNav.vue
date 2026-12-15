<template>
  <div>
    <div class="topNav">
      <div class="top_title">
        <img src="@/assets/logos/logo.png" alt="">
        <span>{{ $t('app.title') }}</span>
      </div>
      <div class="chek_title">
        <div class="guanli">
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
    <router-view></router-view>
  </div>
  
</template>

<script>
import LangSwitch from "@/components/LangSwitch.vue"
import { lastScenarioQuery } from "@/utils/scenario"

export default {
  components: { LangSwitch },
  data() {
    return {
      pageName: "dataManagement",
    };
  },

  computed: {
  },
  created() {
  },
  methods: {
    goHomepage(){
      this.$router.push('/');
    },
    goScenario() {
      this.$router.push({ path: '/scenario', query: lastScenarioQuery() || {} })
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
  font-size: 18px;
  color: #FFFFFF;
}
.guanli{
  display: flex;
}
.head_icon > p{
  margin: 0;
}
.guanli > div{
  /* width: 180px; */
  width: 120px;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.head_icon_img::after{
  content: '|';
  font-size: 20px;
  color: rgba(255,255,255,0.1);
  line-height: 68px;
  position: relative;
  right: -10px;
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
