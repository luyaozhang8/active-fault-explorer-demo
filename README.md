# Urban Active Fault DB — Demo

Public demo version of my earlier project, the **Xinjiang Urban Active Fault Detection &
Seismic Hazard Assessment DB** (Vue 2, OpenLayers, Element UI). The front end is the same
system; what changed for the demo is the data and services:

- the client's data, backend and commercial basemaps were replaced with open European data
  (EFSM20, EMSC, NOAFaults, QAFI) and keyless Esri basemaps, so it runs fully in the browser;
- the interface was made switchable between English, German and Chinese.

On top of the original modules, the demo adds one analysis that neither data source offers on
its own: it overlays the fault database with the earthquake catalogue.

## User guide (`/guide`)

An end-user guide in English, German and Chinese: what each module does, which data is used, how to enter a real earthquake (catalogue, manual input; no upload or real-time feed yet) and how to read the results. Content lives in `src/data/guide.js`; the page prints cleanly to PDF.

## Analysis: site check & fault activity

- **Site check** (`/siteCheck`) – search an address (OpenStreetMap Nominatim), type `lat, lon`
  or click the map. The report gives the distance to the nearest mapped active fault, the faults
  within 25 km, and the M ≥ 4.5 earthquakes within 50 km (count, largest, most recent). Inside a
  case-study area it adds the denser local catalogue (M ≥ 2.0–3.0).
- **Fault activity** (`/siteCheck?tab=activity`) – every EFSM20 fault is ranked by the number of
  earthquakes whose epicentre lies within 10, 20 or 30 km of its trace, optionally limited to the
  map view. Selecting a fault shows its buffer on the map and a yearly time series.

Everything runs in the browser (`src/utils/faultAnalysis.js`): point-to-polyline distances in a
local equirectangular projection, a 0.5° grid index for the catalogue, and a jsts buffer for display.

## Earthquake scenario (`/scenario`)

A scenario starts from a real EMSC earthquake (click it on any map) or from an EFSM20 fault
("Simulate an earthquake on this fault"). Its state is in the URL, e.g.
`#/scenario?src=emsc&id=20161030_0000029` or `#/scenario?src=fault&fault=ITCF00Q&mw=6.66`.

Real-time earthquakes (`src/utils/emscLive.js`): with no scenario selected, the page lists recent
earthquakes in Europe and surroundings from the EMSC FDSN event service (last 7/30/90 days,
M ≥ 4.0/4.5/5.0) and subscribes to the EMSC WebSocket feed
(`wss://www.seismicportal.eu/standing_order/websocket`, CC BY 4.0) for new events, called
directly from the browser. A selected live event is encoded in the URL
(`src=emsc&id=…&lon=…&lat=…&depth=…&mag=…&mt=…&t=…`), so reloads and shared links do not depend
on the live service; "Refresh parameters" fetches the latest EMSC solution by `eventid`.

- Intensity: the Allen, Wald & Worden (2012) intensity prediction equation for active crustal
  regions (J. Seismol. 16, 409–433), valid for Mw 5.0–7.9 within 300 km. Real earthquakes use the
  hypocentral-distance version. Fault scenarios use the rupture-distance version, with the rupture
  approximated by the fault trace: R_rup ≈ √(distance to trace² + depth²).
- Fault defaults: Mw is the EFSM20 maximum magnitude (`mwmaxavg`). Depth is the midpoint of the
  fault plane's top and bottom depth (`mindepth`/`maxdepth`). The epicentre is the middle of the trace.
- Computation: a 2.5 km grid (~58,000 points) in a Web Worker, contoured with `@turf/isobands`
  into MMI V–IX+ bands. Colours and descriptions follow the USGS ShakeMap legend.
- Tests: `npm test` checks `src/utils/ipe.js` against all 84 reference values in OpenQuake's
  verification tables for this equation (`tests/gsim/data/a12ipe`). The code is an independent
  implementation, not taken from OpenQuake.

**Limitations.** This is a demonstration based on public data and no substitute for a
professional site-specific seismic hazard assessment.
- Fault traces are regional-scale; EFSM20 lines are the upper edge of the modelled fault plane.
- The Europe-wide catalogue covers M ≥ 4.5 since 1998 only, which is short compared with fault
  recurrence intervals.
- Counting earthquakes near a fault does not mean they happened on it. For example, the top-ranked
  Icelandic fault owes most of its count to the 2014 Bárðarbunga–Holuhraun volcanic eruption.

## Exposure & 12-hour checklist

- **Exposure** (on the scenario page): every GeoNames town within 300 km gets a predicted MMI ± 1σ
  (same equation and distance as the bands). The table counts towns and sums their population per
  intensity class; the list is sorted by predicted intensity, and clicking a row zooms to the town.
  Population basis: GeoNames town populations (`cities1000`, towns over 1,000 inhabitants or
  administrative seats), *not* a population grid; people outside those towns are not counted.
- **Emergency form** (`/emergencyService/form`): filled in automatically from a scenario
  (name, coordinates, magnitude, depth, origin time for real events, nearest town, IPE variant),
  or typed in by hand.
- **Checklist** (`/emergencyService/checklist`): actions in four windows (0–1, 1–3, 3–6, 6–12 h),
  each with its time in UTC and in local time (time zone of the nearest town's country).
  Rules live in `src/data/checklistRules.js` (e.g. towns ≥ VII → check critical facilities in those
  towns; population ≥ VI over 10,000 → assess shelter needs; mapped fault within 20 km → aftershocks,
  linked to the fault-activity view). Export as Markdown, or print / save as PDF.
- The wording is generic and illustrative; it is **not** any authority's official plan.
  The checklist is for demonstration and training only and must not be used for real emergency decisions.

## Thematic maps (`/thematicCharting`)

Three map products, each with a print layout (A4 landscape, 300 dpi) exported as PNG or PDF:

- **Urban active fault survey map**: site-check result: query point, 50 km radius, faults, earthquakes.
- **Earthquake impact pre-assessment map**: scenario intensity bands, epicentre, fault, affected towns.
- **Fault activity map**: EFSM20 faults coloured by the number of earthquakes within 10/20/30 km.

Map extent: current view, the content's extent, or a box drawn on the map. The layout has title, main
map with graticule labels, legend, scale bar, north arrow, coordinate reference system, data sources and
licences, disclaimer, map information (date, organisation, cartographer) and an optional overview map.
The main map is rendered off-screen with OpenLayers at 300 dpi (`rendercomplete`, layer canvases
composited); the PDF is written with jsPDF (loaded on demand). All settings are kept in the URL.

## Basemaps

- Esri World Imagery, World Topo Map and Light Gray Canvas (keyless tile services, attribution shown on the map)

## Data

Four European case studies plus a Europe-wide overview. All layers are open data,
fetched and processed by scripts (raw files go to `data-raw/`, which is not committed):

```bash
python scripts/fetch_data.py     # download raw data (GHS-POP is ~322 MB)
python scripts/build_data.py     # clip to study areas, write public/data/*.geojson
python scripts/build_towns.py    # GeoNames towns -> public/data/towns.json
python scripts/build_ghspop.py   # GHS-POP 1 km -> 5 km tiles in public/data/ghspop/
python scripts/build_felt.py     # EMSC felt reports -> public/data/felt_norcia.json
```

| Data | Used for | Licence | Attribution / citation |
|---|---|---|---|
| [EMSC](https://www.seismicportal.eu/fdsn-wsevent.html) earthquake catalogue (FDSN event service) | Earthquake points, real-earthquake scenarios, fault activity | CC BY 4.0 ([terms](https://seismicportal.eu/terms.html)) | Credit: EMSC-CSEM, https://www.emsc-csem.org |
| [GHS-POP R2023A](https://doi.org/10.2905/2FF68A52-5B5B-4A22-8F40-C41DA8332CFE), 2020, 1 km | Population per intensity class (aggregated to 5 km) | CC BY 4.0 (JRC copyright notice) | Schiavina M., Freire S., MacManus K. (2023), European Commission JRC; changes: clipped, aggregated to 5 km |
| [EMSC felt reports](https://www.seismicportal.eu/testimonies-ws/) (Norcia 2016) | Model vs observed | CC BY 4.0 ([terms](https://seismicportal.eu/terms.html)) | Credit: EMSC-CSEM; correction after Steed (2024), doi:10.5281/zenodo.12570295 |
| [EFSM20](https://doi.org/10.13127/efsm20), European Fault-Source Model 2020 | Faults (Europe, Vienna Basin, Central Italy), scenario magnitude and depth | CC BY 4.0 | Basili R. et al. (2022), INGV, doi:10.13127/efsm20 |
| [QAFI v4](https://info.igme.es/QAFI) | Quaternary faults, Murcia / Lorca | CC BY-SA 4.0 (processed data shared under the same licence) | IGME (2022). QAFI: Quaternary Active Faults Database of Iberia |
| [NOAFaults v7.0](https://doi.org/10.5281/zenodo.16728922) | Active faults, Gulf of Corinth | CC BY 4.0 | Ganas A. (2025), National Observatory of Athens, doi:10.5281/zenodo.16728922 |
| [GeoNames](https://www.geonames.org) `cities1000` | Towns and population (exposure) | CC BY 4.0 | GeoNames, https://www.geonames.org |
| Allen, Wald & Worden (2012) IPE | Predicted intensity (MMI) | Academic publication; equations implemented independently | J. Seismol. 16, 409–433, doi:10.1007/s10950-012-9278-7 |
| Esri World Light Gray Canvas | Basemap | Esri terms of use | Esri, HERE, Garmin, (c) OpenStreetMap contributors, and the GIS user community |

Licences were checked against the providers' own metadata (EMSC terms, DataCite record of EFSM20,
Zenodo record of NOAFaults, GeoNames download notes). The same list is shown in the app at `/dataSources`.

Earthquake selections: Europe M ≥ 4.5 (catalogue returns events from 1998); Vienna Basin M ≥ 2.0, Gulf of Corinth M ≥ 3.0,
Murcia M ≥ 2.5 (queried from 1990; earliest returned events are from 1998–99); Central Italy: the 2016 Amatrice–Norcia sequence, M ≥ 3.0
(24 Aug 2016 – 1 Feb 2017).

Sample records in the hazard-assessment and emergency modules (scenario earthquakes, task
lists) are illustrative placeholders and are labelled as samples in the UI.

## Development

```bash
npm install      # install dependencies
npm run serve    # start dev server at http://localhost:8080
npm run build    # build static site into dist/
```
