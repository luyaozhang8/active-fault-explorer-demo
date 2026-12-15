/**
 * 资料服务目录：真实公开的报告/论文与数据集（欧洲案例研究）
 * 标题、作者保留原文；type / project 为 i18n key（见 locales 中 dataCatalog.types / catalog.projects）
 * license 未能核实的写 'See source'
 */

// 文字报告：论文、摘要、技术指南
export const REPORTS = [
  {
    title: 'The European Fault-Source Model 2020 (EFSM20): geologic input data for the European Seismic Hazard Model 2020',
    authors: 'Basili et al.',
    year: 2024,
    institution: 'INGV',
    type: 'article',
    project: 'europe',
    license: 'CC BY 4.0',
    url: 'https://doi.org/10.5194/nhess-24-3945-2024'
  },
  {
    title: 'Markgrafneusiedl Fault (Vienna Basin) – paleoseismological trench study, NHESS 18, 531',
    authors: 'Hintersberger et al.',
    year: 2018,
    institution: 'University of Vienna',
    type: 'article',
    project: 'vienna',
    license: 'CC BY 4.0',
    url: 'https://nhess.copernicus.org/articles/18/531/2018/'
  },
  {
    title: 'Seyring Fault (Vienna Basin) – paleoseismological study, PANGEO Austria 2022',
    authors: 'Oppenauer et al.',
    year: 2022,
    institution: 'University of Vienna',
    type: 'abstract',
    project: 'vienna',
    license: 'See source',
    url: 'https://opac.geologie.ac.at/ais312/dokumente/Pangeo_Austria_2022_133.pdf'
  },
  {
    title: 'Linee guida per la gestione del territorio in aree interessate da Faglie Attive e Capaci (FAC), v1.0',
    authors: 'Commissione tecnica per la microzonazione sismica',
    year: '',
    institution: 'Protezione Civile',
    type: 'guidelines',
    project: 'centralItaly',
    license: 'See source',
    url: 'https://protezionecivile.regione.abruzzo.it/agenzia/files/Linee_Guida_Faglie_Attive_Capaci_2016.pdf'
  },
  {
    title: 'Linee Guida ITHACA – Catalogo delle faglie capaci',
    authors: 'ISPRA',
    year: 2025,
    institution: 'ISPRA',
    type: 'guidelines',
    project: 'centralItaly',
    license: 'See source',
    url: 'https://portalesgi.isprambiente.it/wp-content/uploads/2025/04/Linee_Guida_ITHACA.pdf'
  },
  {
    title: 'NOAfaults: a digital database for active faults in Greece',
    authors: 'Ganas, Oikonomou, Tsimi',
    year: 2013,
    institution: 'National Observatory of Athens',
    type: 'article',
    project: 'corinth',
    license: 'See source',
    url: 'https://ejournals.epublishing.ekt.gr/index.php/geosociety/article/view/11079'
  },
  {
    title: 'The Quaternary Active Faults Database of Iberia (QAFI v.2.0)',
    authors: 'García-Mayordomo et al.',
    year: 2012,
    institution: 'IGME',
    type: 'article',
    project: 'murcia',
    license: 'See source',
    url: 'https://doi.org/10.5209/rev_JIGE.2012.v38.n1.39219'
  }
];

// 成果数据：断层库、地震目录
export const DATASETS = [
  {
    title: 'European Fault-Source Model 2020 (EFSM20)',
    authors: 'Basili et al.',
    year: 2022,
    institution: 'INGV',
    type: 'faultModel',
    project: 'europe',
    license: 'CC BY 4.0',
    url: 'https://doi.org/10.13127/efsm20'
  },
  {
    title: 'EMSC earthquake catalogue (FDSN event service)',
    authors: 'EMSC',
    year: '',
    institution: 'EMSC-CSEM',
    type: 'earthquakeCatalog',
    project: 'europe',
    license: 'See source',
    url: 'https://www.seismicportal.eu/fdsn-wsevent.html'
  },
  {
    title: 'ITHACA – ITaly HAzards from CApable faulting',
    authors: 'ITHACA Working Group',
    year: 2019,
    institution: 'ISPRA',
    type: 'faultDatabase',
    project: 'centralItaly',
    license: 'CC BY 4.0',
    url: 'https://www.isprambiente.gov.it/en/projects/soil-and-territory/italy-hazards-from-capable-faulting'
  },
  {
    title: 'DISS – Database of Individual Seismogenic Sources, v3.3.1',
    authors: 'DISS Working Group',
    year: 2025,
    institution: 'INGV',
    type: 'faultDatabase',
    project: 'centralItaly',
    license: 'CC BY 4.0',
    url: 'https://diss.ingv.it/'
  },
  {
    title: 'NOAFaults – active faults of Greece, v7.0',
    authors: 'Ganas et al.',
    year: 2025,
    institution: 'National Observatory of Athens',
    type: 'faultDatabase',
    project: 'corinth',
    license: 'See source',
    url: 'https://zenodo.org/records/16728922'
  },
  {
    title: 'QAFI v.4 – Quaternary Active Faults Database of Iberia',
    authors: 'García-Mayordomo et al. (eds.)',
    year: 2022,
    institution: 'IGME',
    type: 'faultDatabase',
    project: 'murcia',
    license: 'See source',
    url: 'https://info.igme.es/qafi/'
  }
];
