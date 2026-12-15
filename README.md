# Urban Active Fault DB — Demo

Public demo version of my earlier project, the **Xinjiang Urban Active Fault Detection &
Seismic Hazard Assessment DB** (Vue 2, OpenLayers, Element UI). The front end is the same
system; what changed for the demo is the data and services:

- the client's data, backend and commercial basemaps were replaced with open European data
  (EFSM20, EMSC, NOAFaults, QAFI) and keyless Esri basemaps, so it runs fully in the browser;
- the interface was made switchable between English, German and Chinese.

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

Earthquake selections: Europe M ≥ 4.5 since 1990; Vienna Basin M ≥ 2.0, Gulf of Corinth M ≥ 3.0,
Murcia M ≥ 2.5 (all since 1990); Central Italy: the 2016 Amatrice–Norcia sequence, M ≥ 3.0
(24 Aug 2016 – 1 Feb 2017).

Sample records in the hazard-assessment and emergency modules (scenario earthquakes, task
lists) are illustrative placeholders and are labelled as samples in the UI.

## Development

```bash
npm install      # install dependencies
npm run serve    # start dev server at http://localhost:8080
npm run build    # build static site into dist/
```
