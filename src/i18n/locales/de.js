export default {
  app: {
    title: 'Explorer für aktive Störungen & Erdbebengefährdung',
    language: 'Sprache'
  },
  home: {
    modules: {
      faultHazard: 'Erkundung aktiver Störungen & Erdbebengefährdungsanalyse',
      lossAssessment: 'Vorabschätzung von Erdbebenschäden',
      riskSurvey: 'Erhebung des Erdbebenrisikos',
      thematicMapping: 'Thematische Kartierung',
      emergencyOutput: 'Erdbebeninformation & Notfallprodukte',
      responseChecklist: 'Checkliste für die ersten 12 Stunden nach einem Erdbeben',
      systemAdmin: 'Systemverwaltung'
    },
    footer: {
      demo: 'Portfolio-Demo',
      data: 'Offene Daten & offene Basiskarten',
      origin: 'Weiterentwickelt aus einem Informationssystem für aktive Störungen in Städten'
    }
  },
  header: {
    projects: 'Projekte',
    thematic: 'Themenkarten',
    dataCatalog: 'Datenkatalog',
    home: 'Startseite'
  },
  map: {
    zoomIn: 'Vergrößern',
    zoomOut: 'Verkleinern',
    north: 'Nach Norden ausrichten',
    fullscreen: 'Vollbild',
    capture: 'Bildschirmfoto',
    draw: 'Zeichenwerkzeuge',
    measure: 'Messen',
    spatialQuery: 'Räumliche Abfrage',
    switchBasemap: 'Basiskarte wechseln',
    labels: 'Beschriftung',
    basemaps: {
      imagery: 'Satellit',
      terrain: 'Gelände',
      gray: 'Hellgrau'
    },
    lon: 'Länge',
    lat: 'Breite',
    footer: 'Portfolio-Demo · offene Daten',
    featureDetails: 'Objektdetails',
    viewReport: 'Bericht anzeigen'
  },
  common: {
    search: 'Suchen',
    select: 'Bitte wählen',
    view: 'Anzeigen',
    confirm: 'OK',
    prevPage: 'Zurück',
    nextPage: 'Weiter',
    totalPages: '{n} Seiten'
  },
  catalog: {
    title: 'Ebenenkatalog',
    byProject: 'Nach Projekt',
    byTheme: 'Nach Thema',
    noData: 'Die Daten für diese Ebene werden in Kürze ergänzt.',
    projects: {
      europe: 'Europa (Übersicht)',
      vienna: 'Wiener Becken, Österreich',
      centralItaly: 'Mittelitalien (Sequenz 2016)',
      corinth: 'Golf von Korinth, Griechenland',
      murcia: 'Murcia / Lorca, Spanien'
    },
    layers: {
      efsm20Faults: 'EFSM20 Krustenstörungen',
      emscQuakes: 'EMSC-Erdbeben (M ≥ 4,5)',
      activeFaults: 'Aktive Störungen',
      trenchSites: 'Paläoseismologische Schürfe',
      earthquakes: 'Erdbeben',
      capableFaults: 'Oberflächenbrechende Störungen (ITHACA)',
      facZones: 'Zonen aktiver Störungen (FAC)',
      sequence2016: 'Erdbebensequenz Amatrice–Norcia 2016',
      quaternaryFaults: 'Quartäre aktive Störungen (QAFI)'
    },
    themes: {
      faults: 'Störungen',
      sites: 'Untersuchungsstandorte',
      zones: 'Gefährdungszonen',
      quakes: 'Erdbeben'
    }
  },
  fields: {},
  tools: {
    point: 'Punkt',
    line: 'Linie',
    rectangle: 'Rechteck',
    circle: 'Kreis',
    polygon: 'Polygon',
    undo: 'Letztes löschen',
    clear: 'Leeren',
    close: 'Schließen',
    distance: 'Strecke',
    area: 'Fläche',
    pointBuffer: 'Punktpuffer',
    lineBuffer: 'Linienpuffer',
    polygonBuffer: 'Flächenpuffer',
    styleTitle: 'Zeichenstil',
    icon: 'Symbol',
    lineWidth: 'Linienbreite',
    lineStyle: 'Linienstil',
    dashed: 'Gestrichelt',
    solid: 'Durchgezogen',
    fillColor: 'Füllfarbe',
    strokeColor: 'Randfarbe',
    dragToModify: 'Zum Ändern ziehen',
    tipClickStart: 'Klicken, um mit dem Zeichnen zu beginnen',
    tipDoubleClickFinish: 'Doppelklick zum Beenden',
    tipReleaseFinish: 'Loslassen zum Beenden',
    tipContinueLine: 'Klicken zum Fortsetzen, Doppelklick zum Beenden',
    tipClickFinish: 'Klicken zum Beenden',
    tipContinuePolygon: 'Klicken, um das Polygon fortzusetzen',
    tipClickStartMeasure: 'Klicken, um mit dem Messen zu beginnen',
    tipDoubleClickFinishMeasure: 'Doppelklick zum Beenden der Messung'
  },
  popup: {
    pin: 'Fenster anheften',
    unpin: 'Fenster lösen',
    close: 'Schließen',
    viewImage: 'Klicken, um das Bild anzuzeigen',
    openLink: 'Klicken, um den Link zu öffnen'
  },
  search: {
    advanced: 'Erweiterte Suche',
    sensor: 'Sensor',
    enterSensor: 'Sensor eingeben',
    dataFormat: 'Datenformat',
    selectDataFormat: 'Datenformat wählen',
    bands: 'Bandinformationen',
    enterBands: 'Bandinformationen eingeben',
    projectId: 'Projekt-ID',
    selectProjectId: 'Projekt-ID wählen',
    institution: 'Institution',
    enterInstitution: 'Institution eingeben',
    projectName: 'Projektname',
    selectProjectName: 'Projektname wählen',
    acquisitionDate: 'Aufnahmedatum',
    startDate: 'Startdatum',
    endDate: 'Enddatum',
    to: 'bis',
    reset: 'Zurücksetzen',
    start: 'Suchen'
  },
  table: {
    index: 'Nr.',
    indexSheetId: 'Blattschnitt-ID',
    imageName: 'Bildname',
    processing: 'Verarbeitung',
    projectType: 'Projekttyp',
    actions: 'Aktionen',
    addToList: 'Zur Liste',
    showLocation: 'Position zeigen'
  },
  filters: {
    allProjectTypes: 'Alle Projekttypen',
    type1: 'Typ 1',
    type2: 'Typ 2',
    type3: 'Typ 3',
    type4: 'Typ 4'
  },
  thematic: {
    selectTheme: 'Thema wählen',
    batchList: 'Sammelansicht',
    searchPlaceholder: 'Suche nach Projektname, Projekt-ID, Stadt oder Blattschnitt-ID',
    totalRecords: 'Insgesamt {n} Datensätze: {category}',
    sample: 'Beispiel',
    sampleBands: 'Beispiel-Bandinfo',
    sampleProcessing: 'Beispiel-Verarbeitung',
    sampleProject: 'Beispielprojekt 01',
    sampleInstitution: 'Beispielinstitution',
    sampleProjectType: 'Erkundung aktiver Störungen in Städten',
    categories: {
      remoteSensing: 'Fernerkundung',
      seismoGeology: 'Seismogeologische Kartierung',
      microGeomorphology: 'Mikrogeomorphologie',
      trench: 'Schürfe',
      drilling: 'Bohrungen',
      samples: 'Proben',
      geophysics: 'Geophysikalische Erkundung',
      geochemistry: 'Geochemische Erkundung',
      volcano: 'Vulkane',
      rawData: 'Rohdaten'
    }
  },
  dataCatalog: {
    selectType: 'Dokumenttyp wählen',
    reports: 'Berichte & Publikationen',
    datasets: 'Datensätze',
    searchPlaceholder: 'Suche nach Titel, Autor, Institution oder Region',
    allProjects: 'Alle Fallstudien',
    allTypes: 'Alle Typen',
    reportName: 'Titel',
    reportType: 'Typ',
    datasetName: 'Datensatz',
    datasetType: 'Typ',
    authors: 'Autoren',
    year: 'Jahr',
    project: 'Fallstudie',
    license: 'Lizenz',
    seeSource: 'Siehe Quelle',
    openSource: 'Quelle öffnen',
    total: 'Insgesamt {n}: {category}',
    types: {
      article: 'Fachartikel',
      abstract: 'Tagungsbeitrag',
      guidelines: 'Technische Richtlinie',
      faultModel: 'Störungsquellenmodell',
      faultDatabase: 'Störungsdatenbank',
      earthquakeCatalog: 'Erdbebenkatalog'
    }
  }
}
