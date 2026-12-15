<template>
  <div class="container">
    <!-- 插入高质量地质背景 -->
    <div class="background-wrapper"></div>
    <!-- 优化蒙层：使用深色渐变消除“雾感”，提升清晰度 -->
    <div class="background-overlay"></div>

    <div class="header">
      <div class="user">
        <!-- 语言切换 -->
        <LangSwitch></LangSwitch>
        <el-divider direction="vertical"></el-divider>
        <img class="touxiang" src="@/assets/img/地形图.jpg">
      </div>
    </div>

    <div class="body">
      <div class="title">
        <img src="@/assets/logos/logo.png">
        <span class="text">{{ $t('app.title') }}</span>
      </div>
      <div class="content">
        <!-- 主要功能：断层与地震数据的叠加分析 -->
        <div class="line">
          <div class="card" @click="$router.push('/siteCheck')">
            <div class="pic">
              <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></svg>
            </div>
            <span class="text">{{ $t('home.modules.siteCheck') }}</span>
            <span class="desc">{{ $t('home.desc.siteCheck') }}</span>
          </div>
          <div class="card" @click="$router.push({ path: '/siteCheck', query: { tab: 'activity' } })">
            <div class="pic">
              <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h4l3-8 4 16 3-8h4" /></svg>
            </div>
            <span class="text">{{ $t('home.modules.faultActivity') }}</span>
            <span class="desc">{{ $t('home.desc.faultActivity') }}</span>
          </div>
          <div class="card" @click="jumpTo(1)">
            <div class="pic">
              <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6zm6-3v15m6-15v15" />
              </svg>
            </div>
            <span class="text">{{ $t('home.modules.faultMap') }}</span>
            <span class="desc">{{ $t('home.desc.faultMap') }}</span>
          </div>
        </div>
        <!-- 原系统其他模块：仅界面预览（示例内容），弱化显示 -->
        <div class="legacy">
          <div class="legacy-title">{{ $t('home.legacy') }}</div>
          <div class="legacy-list">
            <div class="chip" @click="jumpTo(2)">{{ $t('home.modules.lossAssessment') }}</div>
            <div class="chip" @click="jumpTo(3)">{{ $t('home.modules.riskSurvey') }}</div>
            <div class="chip" @click="jumpTo(4)">{{ $t('home.modules.thematicMapping') }}</div>
            <div class="chip" @click="jumpTo(5)">{{ $t('home.modules.emergencyOutput') }}</div>
            <div class="chip" @click="jumpTo(6)">{{ $t('home.modules.responseChecklist') }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="footer">
      <span>{{ $t('home.footer.demo') }}</span>
      <el-divider direction="vertical"></el-divider>
      <span>{{ $t('home.footer.data') }}</span>
      <el-divider direction="vertical"></el-divider>
      <span>{{ $t('home.footer.origin') }}</span>
    </div>
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex"
import LangSwitch from "@/components/LangSwitch.vue"

export default {
  components: { LangSwitch },
  data() {
    return {}
  },
  computed: {
    ...mapGetters({
      page0: "page/page0"
    })
  },
  methods: {
    ...mapActions({
      changepage0: "page/changepage0"
    }),
    jumpTo(num) {
      switch (num) {
        case 1:
          this.$router.push('/projectBrowse');
          this.changepage0(1)
          break;
        case 2:
          this.$router.push('/assessResults');
          this.changepage0(0)
          break;
        case 3:
          this.$router.push('/riskSurvey');
          this.changepage0(0)
          break;
        case 4:
          this.$router.push({ path: '/thematicCharting' });
          break;
        case 5:
          this.$router.push('/outPut');
          break;
        case 6:
          this.$router.push({ path: '/emergencyService' });
          break;
      }
    }
  }
}
</script>

<style scoped>
/* 还原后的 Container 逻辑 */
.container {
  height: 100vh;
  width: 100vw;
  display: flex;
  flex-direction: column;
  overflow: hidden; /* 强制禁止滚动条 */
  position: relative;
}

/* 背景层 */
.background-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=2000') no-repeat center center;
  background-size: cover;
  z-index: -2;
}

.background-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  /* 深色深邃渐变，增加画面对比度 */
  background: linear-gradient(135deg, rgba(0, 15, 40, 0.75) 0%, rgba(0, 30, 60, 0.4) 100%);
  z-index: -1;
}

/* 还原 Header 尺寸 */
.header {
  height: 62px;
  flex-shrink: 0;
}

.header .el-divider {
  width: 2px;
  height: 21px;
  background: #4CAF50;
  margin: 1px 10px 0 0;
}

.header .user {
  display: flex;
  float: right;
  padding: 10px;
  align-items: center;
}

.touxiang {
  width: 36px;
  height: 36px;
  border-radius: 40px;
  margin-left: 10px;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

/* 还原 Body 布局 */
.body {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 0;
}

.title {
  display: flex;
  text-align: center;
  align-items: center;
  justify-content: center;
}

.title img {
  height: 72px;
  width: 72px;
}

.title .text {
  /* 宽度随标题自适应 */
  width: auto;
  max-width: 90vw;
  height: 75px;
  overflow-wrap: break-word;
  color: #ffffff;
  font-size: 54px;
  font-family: PingFangSC-Medium;
  font-weight: 500;
  text-align: left;
  white-space: nowrap;
  line-height: 75px;
  margin: 20px 0 20px 22px;
  text-shadow: 0 4px 12px rgba(0, 0, 0, 0.6);
}

.content {
  display: flex;
  flex-direction: column;
  margin-top: 10px;
}

.content .line {
  display: flex;
  margin: auto;
  margin-top: 24px;
}

/* 还原 Card 尺寸和原始背景 */
.content .line .card {
  display: flex;
  flex-direction: column;
  align-items: center;
  /* 卡片尺寸随屏幕宽度缩放，3 张卡片在 1280px 屏幕上也能放下 */
  width: clamp(260px, 24vw, 360px);
  height: clamp(230px, 17vw, 270px);
  background: url(https://lanhu.oss-cn-beijing.aliyuncs.com/SketchPng13fdec929bc8c404a654977d5f6cab5b514e16e67dca1d9d4ef6442374c23242) 100% no-repeat;
  background-size: 100% 100%;
  margin-left: clamp(20px, 3vw, 50px);
  cursor: pointer;
  transition: all 0.3s;
}

.content .line .card:hover {
  transform: translateY(-8px);
  filter: brightness(1.1);
}

.content .line .card:first-child {
  margin-left: 0;
}

/* 优化图标容器：白框效果 */
.content .line .card .pic {
  background-color: #ffffff;
  width: 88px;
  height: 88px;
  border-radius: 12px;
  margin: clamp(22px, 2.4vw, 36px) auto clamp(12px, 1.2vw, 18px);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 15px rgba(0,0,0,0.2);
}

.icon-svg {
  width: 44px;
  height: 44px;
  color: #195392; /* 深蓝色图标 */
}

.content .line .card .text {
  font-weight: 600;
  font-size: clamp(14px, 1.1vw, 17px);
  line-height: 1.3;
  color: #ffffff;
  text-align: center;
  padding: 0 10px;
  text-shadow: 0 2px 4px rgba(0,0,0,0.5);
}

/* 卡片说明文字 */
.content .line .card .desc {
  margin-top: 8px;
  padding: 0 22px;
  font-size: 13px;
  line-height: 1.45;
  color: rgba(255, 255, 255, 0.85);
  text-align: center;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
}

/* 原系统其他模块（界面预览）：弱化显示 */
.legacy {
  margin: 34px auto 0;
  text-align: center;
  max-width: 90vw;
}
.legacy-title {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.75);
  margin-bottom: 10px;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
}
.legacy-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.legacy .chip {
  padding: 6px 14px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.9);
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 16px;
  cursor: pointer;
  transition: background 0.2s;
}
.legacy .chip:hover {
  background: rgba(255, 255, 255, 0.22);
}

/* 页脚：靠左 */
.footer {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 0 28px;
  height: 72px;
  flex-shrink: 0;
  background: rgba(0, 0, 0, 0.3);
}

.footer span {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin-left: 28px;
}

.footer span:first-child {
  margin-left: 0;
}

.footer .el-divider {
  width: 2px;
  height: 16px;
  background: rgba(255, 255, 255, 0.2);
  margin-left: 27px;
}
</style>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
</style>