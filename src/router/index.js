import Vue from 'vue'
import VueRouter from 'vue-router'
import NavigationPage from '../views/NavigationPage.vue'
import SiteCheck from '../views/SiteCheck.vue'
import DataSources from '../views/DataSources.vue'
import Guide from '../views/Guide.vue'
import Scenario from '../views/Scenario.vue'
import ProjectBrowse from '../components/HazardAssessment/ProjectBrowse.vue'
import ThematicBrowse from '../components/HazardAssessment/ThematicBrowse.vue'
import DataServe from '../components/HazardAssessment/DataServe.vue'
// import HazardSysNavigation from '../components/HazardAssessment/SysNavigation.vue'
// import DamageSysNavigation from '../components/DamageAssessment/SysNavigation.vue'
import AssessResults from '../components/DamageAssessment/AssessResults.vue'
import BatchCompute from '../components/DamageAssessment/BatchCompute.vue'
import RiskSurvey from '../components/RiskSurvey/RiskSurvey.vue'
import OutPut from '../components/output/OutPut.vue'
import topNav from '../components/emergencyService/topNav.vue'
import emergencyService from '../components/emergencyService/emergencyService.vue'
import history from '../components/emergencyService/history.vue'
import quakeDetail from '../components/emergencyService/quakeDetail.vue'
import checklist from '../components/emergencyService/checklist.vue'
import thematicTop from '../components/thematicCharting/thematicTop.vue'
import mapsRecords from '../components/thematicCharting/mapsRecords.vue'
import ChartMaker from '../components/thematicCharting/ChartMaker.vue'
// import TriggerHistory from '../components/output/TriggerHistory.vue'

Vue.use(VueRouter)
const originalPush = VueRouter.prototype.push
    //修改原型对象中的push方法
VueRouter.prototype.push = function push(location) {
        return originalPush.call(this, location).catch(err => err)
    }
    //解决vue路由重复导航错误
    //获取原型对象上的push函数

const routes = [
    // 主导航页面
    {
      path: '/',
      name: 'NavigationPage',
      component: NavigationPage
    },
    // 场地查询 / 断层活动性（断层与地震目录叠加分析）
    {
      path: '/siteCheck',
      name: 'SiteCheck',
      component: SiteCheck
    },
    {
      // 使用说明（三种语言，可打印为 PDF）
      path: '/guide',
      name: 'Guide',
      component: Guide
    },
    {
      // 数据来源、方法与局限性
      path: '/dataSources',
      name: 'DataSources',
      component: DataSources
    },
    // 地震情景：真实地震或断层情景，预测烈度分区
    {
      path: '/scenario',
      name: 'Scenario',
      component: Scenario
    },
    // 城市活动断层探测与地震危险性评价
    {
      path: '/projectBrowse',
      name: 'ProjectBrowse',
      component: ProjectBrowse,
    },
    {
      path: '/thematicBrowse',
      name: 'ThematicBrowse',
      component: ThematicBrowse,
    },
    {
      path: '/dataServe',
      name: 'DataServe',
      component: DataServe,
    },
    // {
    //   path: '/sysNavigation',
    //   name: 'SysNavigation',
    //   component: HazardSysNavigation,
    // },
    // 地震灾害损失评估
    // {
    //   path: '/assessResults',
    //   name: 'DamageAssessment',
    //   redirect: '/assessResults',
    //   children:[
    //     {
    //       path: '/assessResults',
    //       component: AssessResults,
    //     },
    //     {
    //       path: '/batchCompute',
    //       component: BatchCompute,
    //     },
    //     {
    //       path: '/damageAssessment/sysNavigation',
    //       component: DamageSysNavigation
    //     },
    //   ]
    // }
    {
      path: '/assessResults',
      name: 'assessResults',
      component: AssessResults
    },
    {
      path: '/batchCompute',
      name: 'batchCompute',
      component: BatchCompute
    },
    // {
    //   path: '/damageNavigation',
    //   name: 'damageNavigation',
    //   component: DamageSysNavigation
    // },
    // 地震灾害风险普查
    {
      path: '/riskSurvey',
      name: 'riskSurvey',
      component: RiskSurvey
    },
    // 地震信息与应急产出
    {
      path: '/outPut',
      name: 'outPut',
      component: OutPut
    },
    {
      path: '/emergencyService',
      component: topNav,
      redirect: '/emergencyService/form',
      children: [{
        path: 'form',
        name: 'emergencyForm',
        component: emergencyService,
      },{
        path: 'mergencyhistory',
        name: 'mergencyhistory',
        component: history,
      },{
        path: 'quakeDetail',
        name: 'quakeDetail',
        component: quakeDetail,
      },{
        // 由情景生成的 12 小时行动清单
        path: 'checklist',
        name: 'checklist',
        component: checklist,
      }]
    },
    {
      path: '/thematicCharting',
      component: thematicTop,
      redirect: '/thematicCharting/activeFaultSurvey',
      children: [{
        path: 'activeFaultSurvey',
        name: 'activeFaultSurvey',
        component: ChartMaker,
        props: { routeId: 'activeFaultSurvey' },
      },{
        path: 'mapsRecords',
        name: 'mapsRecords',
        component: mapsRecords,
      },{
        path: 'lossAssessment',
        name: 'lossAssessmentMaps',
        component: ChartMaker,
        props: { routeId: 'lossAssessmentMaps' },
      },{
        path: 'riskScreening',
        name: 'riskScreeningMaps',
        component: ChartMaker,
        props: { routeId: 'riskScreeningMaps' },
      }]
    },
    // // 地震信息与应急产出
    // {
    //   path: '/triggerHistory',
    //   name: 'triggerHistory',
    //   component: TriggerHistory
    // },
  ]

const router = new VueRouter({
  mode: 'hash',
  base: process.env.BASE_URL,
  routes
})


export default router