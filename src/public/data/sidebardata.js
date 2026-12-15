/**
 * 欧洲活动断层案例研究 —— 图层目录数据
 * 包含：项目树结构（名称用 i18n key，见 src/i18n/locales）、空间数据
 *
 * 数据来源均为开放数据（下载后放入 public/data/，由 SPATIAL_DATA 引用）：
 *  - EFSM20 欧洲断层源模型（INGV，CC BY 4.0）
 *  - EMSC 地震目录
 *  - ITHACA 意大利能动断层目录（ISPRA，CC BY 4.0）
 *  - NOAFaults 希腊活动断层库（Zenodo）
 *  - QAFI 伊比利亚第四纪活动断层库（IGME）
 *  - 维也纳盆地探槽：Hintersberger et al. 2018, NHESS（CC BY 4.0）
 */

// theme：按专题浏览时的分组（faults 断层 / sites 探测点位 / zones 区域 / quakes 地震）
export const THEMES = ['faults', 'sites', 'zones', 'quakes'];

// 项目树：project 节点下挂 layer 节点；view 为点击项目时的定位范围
export const PROJECTS_TREE = [
  {
    id: 'eu_overview',
    labelKey: 'catalog.projects.europe',
    type: 'project',
    view: { center: [15.0, 47.0], zoom: 4 },
    children: [
      { id: 'eu_faults', labelKey: 'catalog.layers.efsm20Faults', theme: 'faults', type: 'layer', dataType: 'line', color: '#e8590c' },
      { id: 'eu_quakes', labelKey: 'catalog.layers.emscQuakes', theme: 'quakes', type: 'layer', dataType: 'point', color: '#7048e8' }
    ]
  },
  {
    id: 'at_vienna',
    labelKey: 'catalog.projects.vienna',
    type: 'project',
    view: { center: [16.6, 48.15], zoom: 9 },
    children: [
      { id: 'vienna_faults', labelKey: 'catalog.layers.activeFaults', theme: 'faults', type: 'layer', dataType: 'line', color: '#e03131' },
      { id: 'vienna_trenches', labelKey: 'catalog.layers.trenchSites', theme: 'sites', type: 'layer', dataType: 'point', color: '#f08c00' },
      { id: 'vienna_quakes', labelKey: 'catalog.layers.earthquakes', theme: 'quakes', type: 'layer', dataType: 'point', color: '#7048e8' }
    ]
  },
  {
    id: 'it_central',
    labelKey: 'catalog.projects.centralItaly',
    type: 'project',
    view: { center: [13.2, 42.75], zoom: 9 },
    children: [
      { id: 'italy_faults', labelKey: 'catalog.layers.capableFaults', theme: 'faults', type: 'layer', dataType: 'line', color: '#e03131' },
      { id: 'italy_fac', labelKey: 'catalog.layers.facZones', theme: 'zones', type: 'layer', dataType: 'polygon', color: '#f08c00' },
      { id: 'italy_quakes', labelKey: 'catalog.layers.sequence2016', theme: 'quakes', type: 'layer', dataType: 'point', color: '#7048e8' }
    ]
  },
  {
    id: 'gr_corinth',
    labelKey: 'catalog.projects.corinth',
    type: 'project',
    view: { center: [22.4, 38.2], zoom: 9 },
    children: [
      { id: 'corinth_faults', labelKey: 'catalog.layers.activeFaults', theme: 'faults', type: 'layer', dataType: 'line', color: '#e03131' },
      { id: 'corinth_quakes', labelKey: 'catalog.layers.earthquakes', theme: 'quakes', type: 'layer', dataType: 'point', color: '#7048e8' }
    ]
  },
  {
    id: 'es_murcia',
    labelKey: 'catalog.projects.murcia',
    type: 'project',
    view: { center: [-1.7, 37.75], zoom: 9 },
    children: [
      { id: 'murcia_faults', labelKey: 'catalog.layers.quaternaryFaults', theme: 'faults', type: 'layer', dataType: 'line', color: '#e03131' },
      { id: 'murcia_quakes', labelKey: 'catalog.layers.earthquakes', theme: 'quakes', type: 'layer', dataType: 'point', color: '#7048e8' }
    ]
  }
];

// 图层 id -> GeoJSON（数据下载完成后填入）
export const SPATIAL_DATA = {};
