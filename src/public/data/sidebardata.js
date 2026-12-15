/**
 * 欧洲活动断层案例研究 —— 图层目录数据
 * 包含：项目树结构（名称用 i18n key，见 src/i18n/locales）、数据文件映射
 *
 * 数据为开放数据，由 scripts/fetch_data.py 下载、scripts/build_data.py 处理后放入 public/data/：
 *  - EFSM20 欧洲断层源模型（EFEHR/INGV，CC BY 4.0）
 *  - EMSC 地震目录
 *  - NOAFaults v7.0 希腊活动断层库（NOA，CC BY 4.0）
 *  - QAFI v4 伊比利亚第四纪活动断层库（IGME）
 */

// theme：按专题浏览时的分组（faults 断层 / quakes 地震）
export const THEMES = ['faults', 'quakes'];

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
      { id: 'vienna_faults', labelKey: 'catalog.layers.efsm20Faults', theme: 'faults', type: 'layer', dataType: 'line', color: '#e03131' },
      { id: 'vienna_quakes', labelKey: 'catalog.layers.earthquakes', theme: 'quakes', type: 'layer', dataType: 'point', color: '#7048e8' }
    ]
  },
  {
    id: 'it_central',
    labelKey: 'catalog.projects.centralItaly',
    type: 'project',
    view: { center: [13.2, 42.75], zoom: 9 },
    children: [
      { id: 'italy_faults', labelKey: 'catalog.layers.efsm20Faults', theme: 'faults', type: 'layer', dataType: 'line', color: '#e03131' },
      { id: 'italy_quakes', labelKey: 'catalog.layers.sequence2016', theme: 'quakes', type: 'layer', dataType: 'point', color: '#7048e8' }
    ]
  },
  {
    id: 'gr_corinth',
    labelKey: 'catalog.projects.corinth',
    type: 'project',
    view: { center: [22.4, 38.2], zoom: 9 },
    children: [
      { id: 'corinth_faults', labelKey: 'catalog.layers.noaFaults', theme: 'faults', type: 'layer', dataType: 'line', color: '#e03131' },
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

// 图层 id -> public/data 下的 GeoJSON 文件名
export const DATA_FILES = {
  eu_faults: 'eu_faults.geojson',
  eu_quakes: 'eu_quakes.geojson',
  vienna_faults: 'vienna_faults.geojson',
  vienna_quakes: 'vienna_quakes.geojson',
  italy_faults: 'italy_faults.geojson',
  italy_quakes: 'italy_quakes.geojson',
  corinth_faults: 'corinth_faults.geojson',
  corinth_quakes: 'corinth_quakes.geojson',
  murcia_faults: 'murcia_faults.geojson',
  murcia_quakes: 'murcia_quakes.geojson'
};

// 地图右下角的数据来源署名
const EFSM20 = 'Faults: <a href="https://doi.org/10.13127/efsm20" target="_blank">EFSM20</a> (CC BY 4.0)';
const EMSC = 'Earthquakes: <a href="https://www.emsc-csem.org" target="_blank">EMSC</a>';
export const DATA_ATTRIBUTION = {
  eu_faults: EFSM20, vienna_faults: EFSM20, italy_faults: EFSM20,
  corinth_faults: 'Faults: <a href="https://zenodo.org/records/16728922" target="_blank">NOAFaults v7.0</a> (CC BY 4.0)',
  murcia_faults: 'Faults: <a href="https://info.igme.es/qafi/" target="_blank">QAFI v4, IGME</a>',
  eu_quakes: EMSC, vienna_quakes: EMSC, italy_quakes: EMSC, corinth_quakes: EMSC, murcia_quakes: EMSC
};
