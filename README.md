# GeoPulse: Hyper-Local Retail Mobility Analytics

[![Python Version](https://img.shields.io/badge/Python-3.10%2B-blue.svg)](https://www.python.org/)
[![dbt Core](https://img.shields.io/badge/dbt-DuckDB-orange.svg)]()
[![React](https://img.shields.io/badge/React-18-61DAFB.svg)]()
[![Kepler.gl](https://img.shields.io/badge/Kepler.gl-3D_Map-1D91C0.svg)]()
[![Snowflake](https://img.shields.io/badge/Snowflake-Spatial_SQL-29B5E8.svg)]()
[![Organization](https://img.shields.io/badge/Infotact%20Solutions-ITS%2FDA%2F2014-green.svg)]()

**GeoPulse** is an end-to-end geospatial retail intelligence and mobility analytics platform developed during the Data Analytics Internship at **Infotact Solutions** (**Ref. No.: `ITS/DA/2014`**). It processes **100,000 synthetic GPS mobility pings** across **1,200 devices** and **12 Bengaluru retail stores**, performs 500-meter catchment spatial joins, builds tested SQL/dbt analytical marts, and visualizes footfall, H3 density grids, and cross-store movement flows in an interactive 3D Kepler.gl dashboard.

---

## 👥 Team Contributors & Integrated Branches

All three team member branches have been merged into **`main`**:

| Member | Branch | Role | Core Contributions |
| :--- | :--- | :--- | :--- |
| **Akshar Patel** (`@akshar059`) | `akshar` | **Member 1 — Data Engineering** | 100k GPS dataset generation (`13` columns), 500m UTM catchment polygons (`EPSG:32643`), 5-stage validation (`98.12%` retained), R-Tree & Apache Sedona spatial joins, Snowflake warehouse DDL & queries. |
| **Prachi Bhilare** | `prachi` | **Member 2 — Data Analytics** | dbt Core + DuckDB analytics project (`geopulse_analytics/`): `stg_gps_events`, 6 analytical & data-quality marts (`mart_unique_visitors`, `mart_hourly_footfall`, `mart_peak_hours`, `mart_store_movement`, `mart_store_overlap`, `mart_gps_data_quality`), custom coordinate & duplicate tests. |
| **Sagar Janathe** (`@sagarjanathe-dev`) | `sagar` | **Member 3 — Visualization & Dashboard** | React 18 + Vite + Redux + Kepler.gl 3D interactive dashboard (`index.html`, `src/components/`, `src/utils/`, `public/data/h3_grid_summary.json`), 4,117 H3 Res-9 cells, movement arcs, 24h timeline playback, KPI cards, and analytics widgets. |

---

## 📄 Project Deliverables & Documentation (`deliverables/`)

All official internship documentation, reports, model evaluations, demonstration guides, and presentation decks are included in [`deliverables/`](deliverables/):

| Deliverable | PDF Version | Editable Source (Word / PowerPoint) |
| :--- | :--- | :--- |
| **Project Documentation** | [`GeoPulse_Project_Documentation.pdf`](deliverables/GeoPulse_Project_Documentation.pdf) | [`GeoPulse_Project_Documentation.docx`](deliverables/GeoPulse_Project_Documentation.docx) |
| **Project Report** | [`GeoPulse_Project_Report.pdf`](deliverables/GeoPulse_Project_Report.pdf) | [`GeoPulse_Project_Report.docx`](deliverables/GeoPulse_Project_Report.docx) |
| **Model Evaluation Results** | [`GeoPulse_Model_Evaluation_Results.pdf`](deliverables/GeoPulse_Model_Evaluation_Results.pdf) | [`GeoPulse_Model_Evaluation_Results.docx`](deliverables/GeoPulse_Model_Evaluation_Results.docx) |
| **Final Demonstration Guide** | [`GeoPulse_Final_Demonstration_Guide.pdf`](deliverables/GeoPulse_Final_Demonstration_Guide.pdf) | [`GeoPulse_Final_Demonstration_Guide.docx`](deliverables/GeoPulse_Final_Demonstration_Guide.docx) |
| **Project Presentation** | [`GeoPulse_Project_Presentation.pdf`](deliverables/GeoPulse_Project_Presentation.pdf) | [`GeoPulse_Project_Presentation.pptx`](deliverables/GeoPulse_Project_Presentation.pptx) |

---

## 🏗️ End-to-End Architecture

```mermaid
flowchart LR
    A["1. Synthetic GPS Generator\n(100,000 pings x 13 cols)"] --> B["2. Cleaning & Validation\n(5 checks -> 98,116 rows)"]
    B --> C["3. Spatial Join (EPSG:32643)\n(R-Tree + Sedona, 500m buffers)"]
    C --> D["4. Snowflake Warehouse\n(5 SQL scripts, GEOGRAPHY)"]
    C --> E["5. dbt + DuckDB Marts\n(Staging, 6 Marts, Tests)"]
    C --> F["6. React + Kepler.gl HUD\n(3D H3 Grid, Arcs, Timeline)"]
```

---

## 📁 Unified Repository Structure

```text
infotact_P2_GeoPulse/
├── deliverables/                          # Official PDF, DOCX, and PPTX project deliverables
├── data/
│   ├── raw/                               # 100k raw pings (.csv.gz, .parquet), 12 retail stores, 500m GeoJSON
│   └── processed/                         # 98,116 cleaned pings, spatial join outputs, audit & KPI JSONs
├── src/
│   ├── generate_synthetic_gps.py          # [Member 1: Akshar Patel] 100k GPS mobility generator
│   ├── create_catchments.py               # [Member 1: Akshar Patel] 500m UTM store catchment buffers
│   ├── data_validation.py                 # [Member 1: Akshar Patel] 5-stage validation & audit report
│   ├── spatial_join_processor.py          # [Member 1: Akshar Patel] GeoPandas R-Tree spatial join
│   ├── sedona_spatial_join.py             # [Member 1: Akshar Patel] Distributed Apache Sedona PySpark job
│   ├── snowflake_loader.py                # [Member 1: Akshar Patel] Snowflake schema & CLI validator
│   ├── main.jsx                           # [Member 3: Sagar Janathe] React dashboard entry point
│   ├── store/index.js                     # [Member 3: Sagar Janathe] Redux + Kepler.gl state store
│   ├── hooks/useSpatialState.js           # [Member 3: Sagar Janathe] Spatial dataset & filter state hook
│   ├── utils/                             # [Member 3: Sagar Janathe] spatialParser, spatialDataLoader, mapConfig
│   └── components/                        # [Member 3: Sagar Janathe] SpatialMapViewer, MetricsGrid, AnalyticsWidgets, HourlyTimelineControl
├── sql/snowflake/                         # [Member 1: Akshar Patel] 01_database..05_analytics Snowflake SQL
├── geopulse_analytics/                    # [Member 2: Prachi Bhilare] dbt Core + DuckDB models, macros & tests
├── public/data/h3_grid_summary.json       # [Member 3: Sagar Janathe] 4,117 pre-aggregated H3 Res-9 cells
├── docs/                                  # Member 1 & Member 2 technical documentation & specs
├── documentation/                         # Member 3 visualization plan & executive summary
├── index.html & package.json              # React + Vite + Kepler.gl frontend configuration
└── README.md                              # Unified project overview & integration guide
```

---

## 📊 Key Verified Pipeline & Store Metrics

- **Raw Dataset:** `100,000` GPS pings across `13` columns (`ping_id`, `device_id`, `latitude`, `longitude`, `timestamp`, `horizontal_accuracy_m`, `altitude_m`, `speed_kmh`, `heading_deg`, `battery_pct`, `activity_type`, `h3_res9`, `geohash`) and `1,200` unique devices.
- **Validation Audit (`data/processed/validation_audit_report.json`):** Removed `1,514` low-accuracy pings (`>50m`), `262` velocity anomalies (`>120 km/h`), and `108` duplicate pings → **`98,116` clean rows retained (`98.12%`)**.
- **Spatial Join (`data/processed/store_catchment_kpi_summary.json`):** Evaluated `98,426` output rows (`310` pings sit in overlapping 500m catchments); captured **`31,881` in-catchment visit rows** (`31,571` unique pings / `32.18%` of cleaned pings) across all `1,200` devices.
- **Top Benchmark Stores by Captured Visits:**
  1. `STORE_001` — **Nexus Koramangala Mall:** `4,535` visits (`1,166` unique devices)
  2. `STORE_002` — **Decathlon Electronic City:** `4,349` visits (`1,169` unique devices)
  3. `STORE_004` — **Reliance Digital Bellandur:** `3,324` visits (`1,111` unique devices)
  4. `STORE_003` — **Nature's Basket HSR Layout:** `3,157` visits (`1,112` unique devices)
  5. `STORE_006` — **Croma Electronic City Phase 1:** `3,111` visits (`1,101` unique devices)

---

## 🚀 Quick Start (Running Each Module)

### 1. Data Engineering Pipeline (Member 1 — Python)
```bash
python src/generate_synthetic_gps.py
python src/create_catchments.py
python src/data_validation.py
python src/spatial_join_processor.py
python src/snowflake_loader.py
```

### 2. Analytics Models (Member 2 — dbt + DuckDB)
```bash
cd geopulse_analytics
dbt debug
dbt run
dbt test
```

### 3. Interactive 3D Dashboard (Member 3 — React + Kepler.gl)
```bash
npm install
npm run dev
# Opens at http://localhost:5173
```
