<!-- 数据来源、方法与局限性说明（逐项列出数据、用途、许可和署名） -->
<template>
  <div class="ds-page">
    <AnalysisHeader active="sources"></AnalysisHeader>
    <main class="ds-body">
      <h1>{{ $t('sources.title') }}</h1>
      <p class="lead">{{ $t('sources.intro') }}</p>

      <h2>{{ $t('sources.dataTitle') }}</h2>
      <table class="tbl">
        <thead>
          <tr>
            <th>{{ $t('sources.col.data') }}</th>
            <th>{{ $t('sources.col.use') }}</th>
            <th>{{ $t('sources.col.licence') }}</th>
            <th>{{ $t('sources.col.credit') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id">
            <td><a :href="r.url" target="_blank" rel="noopener">{{ r.name }}</a></td>
            <td>{{ $t('sources.use.' + r.id) }}</td>
            <td>
              <a v-if="r.licenceUrl" :href="r.licenceUrl" target="_blank" rel="noopener">{{ r.licence || $t('sources.licence.' + r.id) }}</a>
              <span v-else>{{ r.licence || $t('sources.licence.' + r.id) }}</span>
            </td>
            <td class="credit">{{ r.credit }}</td>
          </tr>
        </tbody>
      </table>
      <p class="note">{{ $t('sources.processing') }}</p>

      <h2>{{ $t('sources.methodsTitle') }}</h2>
      <ul>
        <li v-for="k in methods" :key="k">{{ $t('sources.methods.' + k) }}</li>
      </ul>

      <h2>{{ $t('sources.limitsTitle') }}</h2>
      <ul>
        <li>{{ $t('scenario.limits.site') }}</li>
        <li>{{ $t('scenario.limits.trace') }}</li>
        <li>{{ $t('scenario.limits.magType') }}</li>
        <li v-for="k in limits" :key="k">{{ $t('sources.limits.' + k) }}</li>
      </ul>

      <div class="disclaimer">
        <b>{{ $t('scenario.disclaimerTitle') }}</b>
        <p>{{ $t('scenario.disclaimer') }}</p>
      </div>
    </main>
  </div>
</template>

<script>
import AnalysisHeader from '@/components/AnalysisHeader.vue'

const CC_BY = 'https://creativecommons.org/licenses/by/4.0/'

export default {
  name: 'DataSources',
  components: { AnalysisHeader },
  data() {
    return {
      // 许可均已核实：EMSC 使用条款；EFSM20、GHS-POP DataCite 元数据；JRC copyright.txt；NOAFaults Zenodo 元数据；GeoNames 下载说明；QAFI 依据 IGME
      rows: [
        {
          id: 'emsc', name: 'EMSC earthquake catalogue', url: 'https://www.seismicportal.eu/fdsn-wsevent.html',
          licence: 'CC BY 4.0', licenceUrl: 'https://seismicportal.eu/terms.html',
          credit: 'Credit: EMSC-CSEM, https://www.emsc-csem.org (SeismicPortal FDSN event service)'
        },
        {
          id: 'felt', name: 'EMSC felt reports (testimonies)', url: 'https://www.seismicportal.eu/testimonies-ws/',
          licence: 'CC BY 4.0', licenceUrl: 'https://seismicportal.eu/terms.html',
          credit: 'Credit: EMSC-CSEM, https://www.emsc-csem.org. Correction: Steed (2024), EMSC Felt Report Correction Procedure, doi:10.5281/zenodo.12570295'
        },
        {
          id: 'efsm20', name: 'EFSM20 — European Fault-Source Model 2020', url: 'https://doi.org/10.13127/efsm20',
          licence: 'CC BY 4.0', licenceUrl: CC_BY,
          credit: 'Basili R. et al. (2022). European Fault-Source Model 2020 (EFSM20): online data on fault geometry and activity parameters. INGV. doi:10.13127/efsm20'
        },
        {
          id: 'qafi', name: 'QAFI v4 — Quaternary Active Faults Database of Iberia', url: 'https://info.igme.es/QAFI',
          licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
          credit: 'IGME (2022). QAFI: Quaternary Active Faults Database of Iberia, https://info.igme.es/QAFI'
        },
        {
          id: 'noafaults', name: 'NOAFaults v7.0', url: 'https://doi.org/10.5281/zenodo.16728922',
          licence: 'CC BY 4.0', licenceUrl: CC_BY,
          credit: 'Ganas A. (2025). NOAFAULTS KMZ layer Version 7.0. National Observatory of Athens. Zenodo. doi:10.5281/zenodo.16728922'
        },
        {
          id: 'geonames', name: 'GeoNames cities1000', url: 'https://www.geonames.org',
          licence: 'CC BY 4.0', licenceUrl: CC_BY,
          credit: 'GeoNames, https://www.geonames.org'
        },
        {
          id: 'ghspop', name: 'GHS-POP R2023A (2020, 1 km)', url: 'https://human-settlement.emergency.copernicus.eu/',
          licence: 'CC BY 4.0', licenceUrl: CC_BY,
          credit: 'Schiavina M., Freire S., MacManus K. (2023). GHS-POP R2023A – GHS population grid multitemporal (1975–2030). European Commission, Joint Research Centre (JRC). doi:10.2905/2FF68A52-5B5B-4A22-8F40-C41DA8332CFE. Changes: clipped, aggregated to 5 km'
        },
        {
          id: 'allen', name: 'Allen, Wald & Worden (2012) IPE', url: 'https://doi.org/10.1007/s10950-012-9278-7',
          credit: 'Allen T.I., Wald D.J., Worden C.B. (2012). Intensity attenuation for active crustal regions. Journal of Seismology 16, 409–433. doi:10.1007/s10950-012-9278-7'
        },
        {
          id: 'shakemap', name: 'USGS ShakeMap intensity colours', url: 'https://earthquake.usgs.gov/data/shakemap/',
          credit: 'Colour scale and shaking descriptions after the USGS ShakeMap legend'
        },
        {
          id: 'esri', name: 'Esri World Light Gray Canvas', url: 'https://www.arcgis.com/home/item.html?id=ed712cb1db3e4bae9e85329040fb9a49',
          credit: 'Esri, HERE, Garmin, (c) OpenStreetMap contributors, and the GIS user community'
        }
      ],
      methods: ['ipe', 'distance', 'grid', 'exposure', 'checklist', 'activity', 'live'],
      limits: ['catalogue', 'traces', 'exposure', 'checklist']
    }
  }
}
</script>

<style scoped>
.ds-page {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  background: #f4f6f9;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
  color: #303133;
}
.ds-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px max(32px, calc((100% - 1100px) / 2)) 48px;
  box-sizing: border-box;
}
h1 {
  font-size: 26px;
  color: #081E49;
  margin: 0 0 8px;
}
h2 {
  font-size: 18px;
  color: #081E49;
  margin: 28px 0 10px;
  border-bottom: 2px solid #1F60A7;
  padding-bottom: 4px;
}
.lead {
  color: #606266;
  line-height: 1.6;
  max-width: 900px;
}
.tbl {
  width: 100%;
  border-collapse: collapse;
  background: #fff;
  font-size: 13px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}
.tbl th,
.tbl td {
  text-align: left;
  vertical-align: top;
  padding: 9px 12px;
  border-bottom: 1px solid #eef0f3;
  line-height: 1.5;
}
.tbl th {
  background: #f0f3f7;
  color: #606266;
  font-weight: 600;
}
.tbl td:first-child {
  font-weight: 600;
  width: 22%;
}
.tbl td:nth-child(3) {
  width: 16%;
}
.credit {
  color: #555;
  overflow-wrap: anywhere;
}
a {
  color: #1F60A7;
}
.note {
  font-size: 12px;
  color: #909399;
  line-height: 1.5;
}
ul {
  line-height: 1.7;
  padding-left: 20px;
  max-width: 1000px;
}
.disclaimer {
  margin-top: 28px;
  padding: 12px 16px;
  background: #fff8e6;
  border: 1px solid #f5dfa8;
  border-radius: 6px;
  color: #6b5a2b;
  line-height: 1.6;
}
.disclaimer p {
  margin: 4px 0 0;
}
</style>
