export default {
  app: {
    title: '活动断层与地震危险性浏览系统',
    language: '语言'
  },
  home: {
    modules: {
      faultHazard: '活动断层探测与地震危险性评价',
      lossAssessment: '地震灾害损失预评估',
      riskSurvey: '地震灾害风险普查',
      thematicMapping: '专题制图',
      emergencyOutput: '地震信息与应急产出',
      responseChecklist: '震后12小时应急服务响应清单',
      systemAdmin: '系统管理'
    },
    footer: {
      demo: '作品集演示',
      data: '开放数据与开放底图',
      origin: '基于城市活动断层信息系统改编'
    }
  },
  header: {
    projects: '项目浏览',
    thematic: '专题浏览',
    dataCatalog: '资料服务',
    home: '系统导航'
  },
  map: {
    zoomIn: '放大',
    zoomOut: '缩小',
    north: '指北针',
    fullscreen: '全屏',
    capture: '截图',
    draw: '标绘',
    measure: '测量工具',
    spatialQuery: '空间查询',
    switchBasemap: '切换底图',
    labels: '注记',
    basemaps: {
      imagery: '影像',
      terrain: '地形',
      gray: '浅灰'
    },
    lon: '经度',
    lat: '纬度',
    footer: '作品集演示 · 开放数据',
    featureDetails: '要素详情',
    viewReport: '查看报告'
  },
  common: {
    search: '搜索',
    select: '请选择',
    view: '查看',
    confirm: '确定',
    prevPage: '上一页',
    nextPage: '下一页',
    totalPages: '共{n}页'
  },
  catalog: {
    title: '图层目录',
    byProject: '按项目',
    byTheme: '按专题',
    noData: '该图层数据即将加入。',
    projects: {
      europe: '欧洲（总览）',
      vienna: '奥地利·维也纳盆地',
      centralItaly: '意大利中部（2016年地震序列）',
      corinth: '希腊·科林斯湾',
      murcia: '西班牙·穆尔西亚/洛尔卡'
    },
    layers: {
      efsm20Faults: 'EFSM20 地壳断层',
      emscQuakes: 'EMSC 地震（M ≥ 4.5）',
      activeFaults: '活动断层',
      trenchSites: '古地震探槽',
      earthquakes: '地震',
      capableFaults: '能动断层（ITHACA）',
      facZones: '活动与能动断层区（FAC）',
      sequence2016: '2016年阿马特里切—诺尔恰地震序列',
      quaternaryFaults: '第四纪活动断层（QAFI）'
    },
    themes: {
      faults: '断层',
      sites: '探测点位',
      zones: '危险区',
      quakes: '地震'
    }
  },
  fields: {},
  tools: {
    point: '标绘',
    line: '折线',
    rectangle: '矩形',
    circle: '圆',
    polygon: '多边形',
    undo: '删除上一个',
    clear: '清空',
    close: '关闭',
    distance: '距离',
    area: '面积',
    pointBuffer: '点缓冲区',
    lineBuffer: '线缓冲区',
    polygonBuffer: '面缓冲区',
    styleTitle: '标绘样式设置',
    icon: '图标',
    lineWidth: '线大小',
    lineStyle: '线样式',
    dashed: '虚',
    solid: '实',
    fillColor: '填充颜色',
    strokeColor: '描边颜色',
    dragToModify: '拖动修改',
    tipClickStart: '点击开始绘制',
    tipDoubleClickFinish: '双击结束绘制',
    tipReleaseFinish: '松开结束绘制',
    tipContinueLine: '单击继续绘制线，双击结束绘制',
    tipClickFinish: '单击结束绘制',
    tipContinuePolygon: '继续点击绘制多边形',
    tipClickStartMeasure: '点击开始测量',
    tipDoubleClickFinishMeasure: '双击结束测量'
  },
  popup: {
    pin: '固定窗口',
    unpin: '取消固定窗口',
    close: '关闭',
    viewImage: '点击浏览图片',
    openLink: '点击打开链接'
  },
  search: {
    advanced: '高级检索',
    sensor: '传感器',
    enterSensor: '请输入传感器',
    dataFormat: '数据格式',
    selectDataFormat: '请选择数据格式',
    bands: '波段信息',
    enterBands: '请输入波段信息',
    projectId: '项目编号',
    selectProjectId: '请选择项目编号',
    institution: '提交单位',
    enterInstitution: '请输入提交单位',
    projectName: '项目名称',
    selectProjectName: '请选择项目名称',
    acquisitionDate: '时相',
    startDate: '开始日期时间',
    endDate: '结束日期时间',
    to: '至',
    reset: '重置条件',
    start: '开始检索'
  },
  table: {
    index: '序号',
    indexSheetId: '索引面编号',
    imageName: '影像名称',
    processing: '处理过程',
    projectType: '项目类型',
    actions: '操作',
    addToList: '添加查看',
    showLocation: '查看位置'
  },
  filters: {
    allProjectTypes: '全部项目类型',
    type1: '类型一',
    type2: '类型二',
    type3: '类型三',
    type4: '类型四'
  },
  thematic: {
    selectTheme: '选择专题',
    batchList: '批量查看列表',
    searchPlaceholder: '输入项目名称、项目编号、城市、索引面编号查询',
    totalRecords: '共计 {n} 条{category}数据',
    sample: '示例',
    sampleBands: '波段信息示例',
    sampleProcessing: '处理过程示例',
    sampleProject: '示例项目01',
    sampleInstitution: '示例提交单位名称',
    sampleProjectType: '城市活动断层探测',
    categories: {
      remoteSensing: '遥感',
      seismoGeology: '地震地质调查',
      microGeomorphology: '微地貌',
      trench: '探槽',
      drilling: '钻探',
      samples: '样品',
      geophysics: '地球物理勘探',
      geochemistry: '地球化学勘探',
      volcano: '火山',
      rawData: '原始数据'
    }
  },
  dataCatalog: {
    selectType: '选择成果资料类型',
    reports: '报告与论文',
    datasets: '成果数据',
    searchPlaceholder: '输入标题、作者、单位或地区查询',
    allProjects: '全部研究区',
    allTypes: '全部类型',
    reportName: '标题',
    reportType: '类型',
    datasetName: '数据集名称',
    datasetType: '类型',
    authors: '作者',
    year: '年份',
    project: '研究区',
    license: '许可协议',
    seeSource: '见原文',
    openSource: '查看原文',
    total: '共计 {n} 条{category}',
    types: {
      article: '期刊论文',
      abstract: '会议摘要',
      guidelines: '技术指南',
      faultModel: '断层源模型',
      faultDatabase: '断层数据库',
      earthquakeCatalog: '地震目录'
    }
  }
}
