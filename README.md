# Urban Active Fault DB — Demo

Public demo version of my earlier project, the **Xinjiang Urban Active Fault Detection &
Seismic Hazard Assessment DB** (Vue 2, OpenLayers, Element UI). The front end is the same
system; what changed for the demo is the data and services:

- the client's data, backend and commercial basemaps were replaced with open European data
  (EFSM20, EMSC, NOAFaults, QAFI) and keyless Esri basemaps, so it runs fully in the browser;
- the interface was made switchable between English, German and Chinese.

On top of the original modules, the demo adds one analysis that neither data source offers on
its own: it overlays the fault database with the earthquake catalogue.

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

**Limitations.** This is a demonstration based on public data and no substitute for a
professional site-specific seismic hazard assessment.
- Fault traces are regional-scale; EFSM20 lines are the upper edge of the modelled fault plane.
- The Europe-wide catalogue covers M ≥ 4.5 since 1998 only, which is short compared with fault
  recurrence intervals.
- Counting earthquakes near a fault does not mean they happened on it. For example, the top-ranked
  Icelandic fault owes most of its count to the 2014 Bárðarbunga–Holuhraun volcanic eruption.

## Basemaps

- Esri World Imagery, World Topo Map and Light Gray Canvas (keyless tile services, attribution shown on the map)

## Data

Four European case studies plus a Europe-wide overview. All layers are open data,
fetched and processed by two scripts (raw files go to `data-raw/`, which is not committed):

```bash
python scripts/fetch_data.py   # download raw data
python scripts/build_data.py   # clip to study areas, write public/data/*.geojson
```

| Layer | Source | License |
|---|---|---|
| Crustal faults – Europe, Vienna Basin, Central Italy | [EFSM20](https://doi.org/10.13127/efsm20), European Fault-Source Model 2020 (EFEHR/INGV) | CC BY 4.0 |
| Active faults – Gulf of Corinth | [NOAFaults v7.0](https://zenodo.org/records/16728922) (National Observatory of Athens) | CC BY 4.0 |
| Quaternary faults – Murcia / Lorca | [QAFI v4](https://info.igme.es/qafi/) (IGME) | see source |
| Earthquakes | [EMSC](https://www.seismicportal.eu/fdsn-wsevent.html) FDSN event service | see source |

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
