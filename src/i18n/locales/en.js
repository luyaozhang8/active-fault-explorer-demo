export default {
  app: {
    title: 'Active Fault & Seismic Hazard Explorer',
    language: 'Language'
  },
  home: {
    modules: {
      faultHazard: 'Active Fault Detection & Seismic Hazard Assessment',
      lossAssessment: 'Earthquake Loss Pre-assessment',
      riskSurvey: 'Earthquake Disaster Risk Survey',
      thematicMapping: 'Thematic Mapping',
      emergencyOutput: 'Earthquake Information & Emergency Products',
      responseChecklist: '12-hour Post-earthquake Response Checklist',
      systemAdmin: 'System Administration'
    },
    footer: {
      demo: 'Portfolio demo',
      data: 'Open data & open basemaps',
      origin: 'Adapted from an urban active-fault information system'
    }
  },
  header: {
    projects: 'Projects',
    thematic: 'Thematic Maps',
    dataCatalog: 'Data Catalog',
    home: 'Home'
  },
  map: {
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    north: 'Reset north',
    fullscreen: 'Full screen',
    capture: 'Screenshot',
    draw: 'Drawing tools',
    measure: 'Measure',
    spatialQuery: 'Spatial query',
    switchBasemap: 'Switch basemap',
    labels: 'Labels',
    basemaps: {
      imagery: 'Imagery',
      terrain: 'Terrain',
      gray: 'Gray'
    },
    lon: 'Lon',
    lat: 'Lat',
    footer: 'Portfolio demo · open data',
    featureDetails: 'Feature details',
    viewReport: 'View report'
  },
  common: {
    search: 'Search',
    select: 'Please select',
    view: 'View',
    confirm: 'OK',
    prevPage: 'Previous',
    nextPage: 'Next',
    totalPages: '{n} pages'
  },
  catalog: {
    title: 'Layer Catalog',
    byProject: 'By project',
    byTheme: 'By theme',
    noData: 'Data for this layer will be added soon.',
    projects: {
      europe: 'Europe (overview)',
      vienna: 'Vienna Basin, Austria',
      centralItaly: 'Central Italy (2016 sequence)',
      corinth: 'Gulf of Corinth, Greece',
      murcia: 'Murcia / Lorca, Spain'
    },
    layers: {
      efsm20Faults: 'EFSM20 crustal faults',
      emscQuakes: 'EMSC earthquakes (M ≥ 4.5)',
      activeFaults: 'Active faults',
      trenchSites: 'Paleoseismic trench sites',
      earthquakes: 'Earthquakes',
      capableFaults: 'Capable faults (ITHACA)',
      facZones: 'Active & capable fault zones (FAC)',
      sequence2016: '2016 Amatrice–Norcia sequence',
      quaternaryFaults: 'Quaternary active faults (QAFI)'
    },
    themes: {
      faults: 'Faults',
      sites: 'Investigation sites',
      zones: 'Hazard zones',
      quakes: 'Earthquakes'
    }
  },
  fields: {},
  tools: {
    point: 'Point',
    line: 'Line',
    rectangle: 'Rectangle',
    circle: 'Circle',
    polygon: 'Polygon',
    undo: 'Undo last',
    clear: 'Clear',
    close: 'Close',
    distance: 'Distance',
    area: 'Area',
    pointBuffer: 'Point buffer',
    lineBuffer: 'Line buffer',
    polygonBuffer: 'Polygon buffer',
    styleTitle: 'Drawing style',
    icon: 'Icon',
    lineWidth: 'Line width',
    lineStyle: 'Line style',
    dashed: 'Dashed',
    solid: 'Solid',
    fillColor: 'Fill color',
    strokeColor: 'Stroke color',
    dragToModify: 'Drag to modify',
    tipClickStart: 'Click to start drawing',
    tipDoubleClickFinish: 'Double-click to finish',
    tipReleaseFinish: 'Release to finish',
    tipContinueLine: 'Click to continue, double-click to finish',
    tipClickFinish: 'Click to finish',
    tipContinuePolygon: 'Click to continue the polygon',
    tipClickStartMeasure: 'Click to start measuring',
    tipDoubleClickFinishMeasure: 'Double-click to finish measuring'
  },
  popup: {
    pin: 'Pin window',
    unpin: 'Unpin window',
    close: 'Close',
    viewImage: 'Click to view image',
    openLink: 'Click to open link'
  },
  search: {
    advanced: 'Advanced search',
    sensor: 'Sensor',
    enterSensor: 'Enter sensor',
    dataFormat: 'Data format',
    selectDataFormat: 'Select data format',
    bands: 'Band information',
    enterBands: 'Enter band information',
    projectId: 'Project ID',
    selectProjectId: 'Select project ID',
    institution: 'Institution',
    enterInstitution: 'Enter institution',
    projectName: 'Project name',
    selectProjectName: 'Select project name',
    acquisitionDate: 'Acquisition date',
    startDate: 'Start date',
    endDate: 'End date',
    to: 'to',
    reset: 'Reset',
    start: 'Search'
  },
  table: {
    index: 'No.',
    indexSheetId: 'Index sheet ID',
    imageName: 'Image name',
    processing: 'Processing',
    projectType: 'Project type',
    actions: 'Actions',
    addToList: 'Add to list',
    showLocation: 'Show location'
  },
  filters: {
    allProjectTypes: 'All project types',
    type1: 'Type 1',
    type2: 'Type 2',
    type3: 'Type 3',
    type4: 'Type 4'
  },
  thematic: {
    selectTheme: 'Select theme',
    batchList: 'Batch view list',
    searchPlaceholder: 'Search by project name, project ID, city or index sheet ID',
    totalRecords: '{n} {category} records in total',
    sample: 'Sample',
    sampleBands: 'Sample band info',
    sampleProcessing: 'Sample processing',
    sampleProject: 'Sample project 01',
    sampleInstitution: 'Sample institution',
    sampleProjectType: 'Urban active fault detection',
    categories: {
      remoteSensing: 'Remote sensing',
      seismoGeology: 'Seismogeological survey',
      microGeomorphology: 'Micro-geomorphology',
      trench: 'Trenches',
      drilling: 'Drilling',
      samples: 'Samples',
      geophysics: 'Geophysical survey',
      geochemistry: 'Geochemical survey',
      volcano: 'Volcanoes',
      rawData: 'Raw data'
    }
  },
  dataCatalog: {
    selectType: 'Select document type',
    reports: 'Reports & publications',
    datasets: 'Datasets',
    searchPlaceholder: 'Search by title, author, institution or region',
    allProjects: 'All case studies',
    allTypes: 'All types',
    reportName: 'Title',
    reportType: 'Type',
    datasetName: 'Dataset',
    datasetType: 'Type',
    authors: 'Authors',
    year: 'Year',
    project: 'Case study',
    license: 'License',
    seeSource: 'See source',
    openSource: 'Open source',
    total: '{n} {category} in total',
    types: {
      article: 'Journal article',
      abstract: 'Conference abstract',
      guidelines: 'Technical guidelines',
      faultModel: 'Fault-source model',
      faultDatabase: 'Fault database',
      earthquakeCatalog: 'Earthquake catalogue'
    }
  }
}
