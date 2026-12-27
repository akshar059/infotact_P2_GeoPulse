# GeoPulse: Hyper-Local Retail Mobility Analytics

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![Apache Sedona](https://img.shields.io/badge/Apache%20Sedona-PySpark%20Spatial-E25A1C)](https://sedona.apache.org/)
[![Snowflake](https://img.shields.io/badge/Snowflake-GEOGRAPHY%20SQL-29B5E8?logo=snowflake&logoColor=white)](https://www.snowflake.com/)
[![dbt Core](https://img.shields.io/badge/dbt%20Core-DuckDB%20Marts-FF694B?logo=dbt&logoColor=white)](https://www.getdbt.com/)
[![React 18](https://img.shields.io/badge/React-18%20%2B%20Vite-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Kepler.gl](https://img.shields.io/badge/Kepler.gl-3D%20H3%20Maps-1D91C0)](https://kepler.gl/)
[![Infotact Solutions](https://img.shields.io/badge/Infotact%20Solutions-ITS%2FDA%2F2014-1F7A8C)](#)

**GeoPulse** is an end-to-end geospatial retail intelligence and mobility analytics platform built during the **Infotact Solutions Data Analytics Internship** (**Ref. No.: `ITS/DA/2014`**). The platform generates and audits **100,000 synthetic GPS pings** across **1,200 devices** in **Bengaluru**, executes **500-meter retail catchment spatial joins** (`EPSG:32643` UTM Zone 43N / `WGS84`), transforms visit trajectories into tested **dbt + DuckDB** analytical marts, and surfaces **H3 Resolution-9** spatial grids and cross-store flows in an interactive **React 18 + Kepler.gl** 3D dashboard.

---

## Executive KPI Snapshot

| Telemetry & Validation | Spatial Catchment Capture | Temporal & Network Intelligence | Dashboard & Spatial Indexing |
| :--- | :--- | :--- | :--- |
| **`100,000`** raw GPS pings (`13` cols) | **`31,881`** catchment visit rows | **`08:00 IST`** peak capture hour (`2,532` pings) | **`4,117`** active H3 Res-9 cells |
| **`98,116`** cleaned pings (`98.12%` retained) | **`31,571`** unique in-catchment pings (`32.18%`) | **`27,713`** store-to-store transitions (`132` pairs) | **`12`** Bengaluru retail stores mapped |
| **`1,884`** anomalies & duplicates removed | **`310`** multi-catchment overlap rows | **`0.713`** mean pairwise visitor Jaccard (`0.946` max) | **`0.13 s`** spatial join runtime (`99.94%` agreement) |

---

## Team Contributors & Integrated Branches

All three engineering, analytics, and visualization branches are merged into **`main`**:

| Member | Branch | Role | Core Contributions |
| :--- | :--- | :--- | :--- |
| **Akshar Patel** (`@akshar059`) | `akshar` | **Member 1 — Data Engineering** | Synthetic 100k GPS telemetry generator (`13` columns), `EPSG:32643` 500m store catchment buffers, 5-stage validation funnel (`98.12%` retained), R-Tree & Apache Sedona spatial joins, Snowflake DDL (`01`–`05` SQL scripts) & loader. |
| **Prachi Bhilare** | `prachi` | **Member 2 — Data Analytics** | `geopulse_analytics/` dbt Core + DuckDB project: `stg_gps_events` view, 6 analytical & quality marts (`mart_unique_visitors`, `mart_hourly_footfall`, `mart_peak_hours`, `mart_store_movement`, `mart_store_overlap`, `mart_gps_data_quality`), schema & custom SQL integrity tests. |
| **Sagar Janathe** (`@sagarjanathe-dev`) | `sagar` | **Member 3 — Visualization & Dashboard** | React 18 + Vite + Redux Toolkit + Kepler.gl 3D dashboard (`src/components/`, `src/utils/`, `public/data/h3_grid_summary.json`): 4,117 H3 Res-9 hex cells, arc movement layers, 24h timeline playback, KPI cards, and sidebar filters. |

---

## Official Project Deliverables

| Deliverable Document | Audience / Purpose | File |
| :--- | :--- | :--- |
| **Technical Project Documentation** | Architecture, data dictionary, pipeline specs & schema | [GeoPulse_Project_Documentation.pdf](deliverables/GeoPulse_Project_Documentation.pdf) |
| **Executive Project Report** | End-to-end engineering, analytics & business findings | [GeoPulse_Project_Report.pdf](deliverables/GeoPulse_Project_Report.pdf) |
| **Model Evaluation Results** | Spatial accuracy, DBSCAN, Isolation Forest & dbt mart audit | [GeoPulse_Model_Evaluation_Results.pdf](deliverables/GeoPulse_Model_Evaluation_Results.pdf) |
| **Final Demonstration Guide** | Step-by-step live walkthrough & presenter checklist | [GeoPulse_Final_Demonstration_Guide.pdf](deliverables/GeoPulse_Final_Demonstration_Guide.pdf) |
| **Executive Presentation Deck** | Slide deck summarizing architecture, KPIs & insights | [GeoPulse_Project_Presentation.pdf](deliverables/GeoPulse_Project_Presentation.pdf) |

---

## System Architecture & Data Lineage

### 1. End-to-End Platform Architecture

```mermaid
flowchart LR
    subgraph M1["Member 1: Data Engineering (Python / Sedona / Snowflake)"]
        GEN["generate_synthetic_gps.py\n(100,000 Pings, 13 Cols)"] --> VAL["data_validation.py\n(98,116 Clean Pings / 98.12%)"]
        CAT["create_catchments.py\n(12 Stores, 500m UTM Buffers)"] --> JOIN["spatial_join_processor.py &\nsedona_spatial_join.py\n(98,426 Evaluated Rows)"]
        VAL --> JOIN
        JOIN --> SF["Snowflake Cloud Warehouse\n(sql/snowflake/01..05_*.sql)"]
    end

    subgraph M2["Member 2: Data Analytics (dbt Core + DuckDB)"]
        JOIN --> STG["stg_gps_events\n(Deduplicated Base View)"]
        STG --> M_UV["mart_unique_visitors"]
        STG --> M_HF["mart_hourly_footfall"]
        M_HF --> M_PH["mart_peak_hours"]
        STG --> M_SM["mart_store_movement"]
        STG --> M_SO["mart_store_overlap"]
        STG --> M_DQ["mart_gps_data_quality"]
    end

    subgraph M3["Member 3: Visualization (React 18 + Kepler.gl)"]
        JOIN --> H3["public/data/h3_grid_summary.json\n(4,117 H3 Res-9 Cells)"]
        H3 --> UI["Kepler.gl 3D Spatial Viewer\n(H3 Hexbins, Catchments, Arcs & 24h Playback)"]
    end
```

### 2. Snowflake Spatial Warehouse & Analytics Lineage

```mermaid
erDiagram
    RAW_GPS_PINGS {
        string ping_id PK
        string device_id
        float latitude
        float longitude
        timestamp event_timestamp
        float horizontal_accuracy_m
        float speed_kmh
        string activity_type
        string h3_res9
        geography point_geog
    }
    DIM_RETAIL_STORES {
        string store_id PK
        string store_name
        string category
        float store_latitude
        float store_longitude
        geography catchment_500m_geog
    }
    FCT_SPATIAL_JOIN_EVENTS {
        string ping_id FK
        string store_id FK
        boolean in_catchment
        float distance_to_store_m
        string activity_type
        string h3_res9
    }
    DIM_RETAIL_STORES ||--o{ FCT_SPATIAL_JOIN_EVENTS : "ST_DWITHIN(500m)"
    RAW_GPS_PINGS ||--|{ FCT_SPATIAL_JOIN_EVENTS : "cleaned 98,116 -> 98,426 rows"
```

---

## Output Visualizations & Verified Analytics

All charts below are generated directly from the verified repository artifacts (`data/processed/` and `geopulse_analytics` DuckDB marts) using `matplotlib`, `seaborn`, and `duckdb`.

### 1. Telemetry Quality & 5-Stage Validation Funnel

The data validation module (`src/data_validation.py`) audits raw GPS telemetry against coordinate bounds, accuracy ceilings (`horizontal_accuracy_m <= 50 m`), speed feasibility (`speed_kmh <= 120 km/h`), and composite `(device_id, timestamp)` deduplication.

![GeoPulse Validation Funnel and Telemetry Thresholds](reports/figures/01_validation_funnel.png)

- **Key Takeaways (`data/processed/validation_audit_report.json`):**
  - `100,000` raw pings had **`0` null coordinates** and **`0` Bengaluru out-of-bounds points**.
  - Removed **`1,514` low-accuracy pings** (`> 50 m`), **`262` velocity anomalies** (`> 120 km/h`), and **`108` duplicate pings**, retaining **`98,116` clean pings (`98.12%`)**.

---

### 2. Bengaluru Spatial Density & 500m Store Catchments

Store polygons are buffered cleanly in metric UTM projection (`EPSG:32643`, 500m radius) before spatial intersection against `98,116` cleaned GPS points (`src/create_catchments.py`, `src/spatial_join_processor.py`).

![Bengaluru Mobility Density and 12 Store 500m Catchments](reports/figures/02_spatial_catchment_map.png)

- **Key Takeaways (`data/processed/store_catchment_kpi_summary.json`):**
  - **`31,881` in-catchment visit rows** (`31,571` unique GPS pings, or **`32.18%`** of cleaned pings) matched across all **`1,200` devices**.
  - `310` pings fell inside two overlapping 500m buffers simultaneously (most prominently `STORE_004` Reliance Bellandur and `STORE_011` Total Retail Hub Sarjapur), explaining `98,426` evaluated rows vs. `98,116` cleaned rows.

---

### 3. Store Catchment Performance & Activity-Type Mix

Comparing device telemetry inside 500m retail geofences versus ambient road/corridor pings demonstrates clear behavioral separation between stationary shopping and vehicular transit.

![Store Ranking and Activity Mix](reports/figures/03_store_ranking_and_activity.png)

- **Key Takeaways:**
  - Inside 500m catchments, **`IN_STORE` (`43.7%`)** and **`STATIONARY` (`34.2%`)** together account for **`77.9%`** of pings, whereas **`VEHICULAR`** drops from **`39.8%`** outside catchments to just **`1.8%`** inside.
  - Top-traffic corridors (`STORE_001` Nexus Koramangala with `4,535` visits and `STORE_002` Decathlon Electronic City with `4,349` visits) capture nearly **7x** the traffic of `STORE_012` Phoenix Marketcity Whitefield (`648` visits).

---

### 4. Hourly & Daily Footfall Rhythm (`mart_hourly_footfall`, IST UTC+05:30)

Analyzing deduplicated in-catchment pings in local **India Standard Time (IST)** captures rush-hour and evening retail activity peaks across the November observation window.

![Hourly and Daily Footfall Profile](reports/figures/04_hourly_and_daily_footfall.png)

- **Key Takeaways (`mart_hourly_footfall` & `mart_peak_hours`):**
  - Unique in-catchment pings peak at **`08:00 IST` (`2,532` pings)** (`02:30 UTC` before timezone conversion), with elevated morning (`07:00–09:00`) and late-night/early-morning windows (`22:00–01:00`).
  - Full-day capture across `11–14 Nov` remains stable between **`6,250` and `6,429` daily unique pings** (`10 Nov` and `15 Nov` are partial boundary days with `1,534` and `4,676` pings).

---

### 5. Cross-Store Visitor Overlap & Sequential Movement Flows

Using DuckDB dbt marts (`mart_store_overlap` and `mart_store_movement`), GeoPulse quantifies shared audience affinity (Jaccard index) and consecutive device journeys across all 12 stores.

![Store Overlap Heatmap and Top Store Movements](reports/figures/05_store_overlap_and_movements.png)

- **Key Takeaways (`mart_store_overlap` & `mart_store_movement`):**
  - Across **all 66 unordered store pairs**, the **mean Jaccard visitor similarity is `0.713`**, peaking at **`0.946`** between `STORE_001` (Nexus Koramangala) and `STORE_002` (Decathlon EC), and dipping to **`0.36–0.41`** for geographically outlying `STORE_012` (Phoenix Whitefield).
  - Across **`132` directed store pairs**, **`27,713` sequential transitions** were recorded, led by bidirectional corridors between `STORE_001` and `STORE_002` (`620` outbound / `611` return trips).

---

## 12-Store 500m Catchment Benchmark

Measured directly from [`data/processed/store_catchment_kpi_summary.json`](data/processed/store_catchment_kpi_summary.json):

| Store ID | Store Name | Category | Total Visits | Unique Devices | Avg Dist (m) | Median Dist (m) | In-Store % | Pedestrian % |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `STORE_001` | Nexus Koramangala Mall | Mall & Entertainment | **4,535** | 1,166 | 293.99 | 296.91 | 43.77% | 20.49% |
| `STORE_002` | Decathlon Electronic City | Sports & Fitness | **4,349** | **1,169** | 294.20 | 301.84 | 44.08% | 20.30% |
| `STORE_004` | Reliance Digital Bellandur | Consumer Electronics | **3,324** | 1,111 | 302.78 | 311.03 | 44.13% | **21.36%** |
| `STORE_003` | Nature's Basket HSR Layout | Gourmet Grocery | **3,157** | 1,112 | **293.39** | 301.37 | 44.76% | 20.62% |
| `STORE_006` | Croma Electronic City Phase 1 | Consumer Electronics | **3,111** | 1,101 | 297.30 | 306.46 | **45.00%** | 18.26% |
| `STORE_005` | Zara Central Commercial St | Fashion & Apparel | **2,560** | 1,049 | 298.14 | 303.53 | 43.87% | 18.83% |
| `STORE_008` | Westside Koramangala 80ft Rd | Fashion & Apparel | **2,479** | 1,028 | 295.95 | 302.80 | 42.68% | 20.77% |
| `STORE_007` | Star Hypermarket Sarjapur | Hypermarket | **2,443** | 1,047 | 297.68 | 306.69 | 42.90% | 20.79% |
| `STORE_009` | Blue Tokai Roastery BTM | Cafe & QSR | **1,946** | 978 | 293.71 | **300.78** | 42.65% | 21.17% |
| `STORE_011` | Total Retail Hub Sarjapur | Superstore | **1,698** | 894 | 315.15 | 326.65 | 41.22% | 20.91% |
| `STORE_010` | Forum South Bengaluru Mall | Mall & Entertainment | **1,631** | 908 | 303.39 | 311.84 | 44.57% | 20.60% |
| `STORE_012` | Phoenix Marketcity Whitefield | Mall & Entertainment | **648** | 497 | 306.87 | 319.34 | 38.43% | 21.30% |

---

## Analytical & Model Evaluation Highlights

Full validation details are documented in [GeoPulse_Model_Evaluation_Results.pdf](deliverables/GeoPulse_Model_Evaluation_Results.pdf):

- **Spatial Join Benchmark:** Vectorized Shapely R-Tree spatial index (`EPSG:32643`) processes **98,116 points × 12 polygons in `0.13 s`**, achieving **`99.94%` classification agreement** against exact geodesic Haversine distance calculations.
- **DBSCAN Spatial Hotspot Clustering:** Evaluating `eps = 150 m`, `MinPts = 30` on cleaned coordinates recovers **`11` dense retail clusters** with a **Silhouette Score of `0.736`**, closely matching the 12 physical store anchors (merging adjacent Koramangala corridors).
- **Anomaly Detection Benchmark:** Comparing unsupervised **Isolation Forest** against the deterministic validation ground truth yields **`F1 = 0.732`**, while rule-based engineering checks provide deterministic `100%` auditability.
- **Methodological & Scope Notes:**
  1. **Multi-Catchment Counting:** `31,881` total visit rows across `12` stores include `310` pings falling inside two overlapping 500m catchments (`31,571` unique pings = `32.18%`).
  2. **Synthetic Mobility Scope:** Because GPS trajectories are generated via anchored multi-store simulation over `1,200` devices, device overlap and cross-store flow densities exceed typical organic Bengaluru footfall.
  3. **Dashboard Real-Time Estimates:** On-screen sidebar proximity indicators in the React app compute fast client-side approximations over sampled/aggregated points rather than querying the full DuckDB dbt marts directly.

---

## Unified Repository Structure

```text
infotact_P2_GeoPulse/
├── README.md                                  # Unified platform overview & verified benchmarks
├── deliverables/                              # 5 Official PDF Project Deliverables
│   ├── GeoPulse_Project_Documentation.pdf
│   ├── GeoPulse_Project_Report.pdf
│   ├── GeoPulse_Model_Evaluation_Results.pdf
│   ├── GeoPulse_Final_Demonstration_Guide.pdf
│   └── GeoPulse_Project_Presentation.pdf
├── reports/
│   └── figures/                               # 5 High-resolution verification charts for README
│       ├── 01_validation_funnel.png
│       ├── 02_spatial_catchment_map.png
│       ├── 03_store_ranking_and_activity.png
│       ├── 04_hourly_and_daily_footfall.png
│       └── 05_store_overlap_and_movements.png
├── data/
│   ├── raw/                                   # 100k synthetic raw GPS pings, 12 stores & GeoJSON buffers
│   │   ├── gps_mobility_raw_100k.csv.gz
│   │   ├── gps_mobility_raw_100k.parquet
│   │   ├── retail_stores.csv
│   │   └── retail_stores_catchment_500m.geojson
│   └── processed/                             # Validated dataset, spatial joins & JSON audit reports
│       ├── gps_mobility_cleaned_100k.csv.gz
│       ├── gps_mobility_cleaned_100k.parquet
│       ├── gps_mobility_spatial_joined_100k.csv.gz
│       ├── gps_mobility_spatial_joined_100k.parquet
│       ├── store_catchment_kpi_summary.json
│       └── validation_audit_report.json
├── sql/snowflake/                             # Snowflake DDL, COPY INTO, GEOGRAPHY spatial queries & marts
│   ├── 01_database_and_schemas.sql
│   ├── 02_raw_tables_ddl.sql
│   ├── 03_staging_and_copy.sql
│   ├── 04_spatial_catchment_queries.sql
│   └── 05_analytics_views_and_marts.sql
├── geopulse_analytics/                        # Member 2: dbt Core + DuckDB analytical project
│   ├── dbt_project.yml
│   ├── README.md
│   ├── models/staging/stg_gps_events.sql
│   └── models/marts/                          # 6 analytical & data-quality marts + schema.yml tests
│       ├── mart_unique_visitors.sql
│       ├── mart_hourly_footfall.sql
│       ├── mart_peak_hours.sql
│       ├── mart_store_movement.sql
│       ├── mart_store_overlap.sql
│       └── mart_gps_data_quality.sql
├── public/data/
│   └── h3_grid_summary.json                   # Pre-aggregated 4,117 H3 Res-9 cells for Kepler.gl
├── documentation/                             # Member 3 architecture & UI executive specs
│   ├── Visualization_plan.md
│   └── executive_summary.md
├── src/                                       # Member 1 Python scripts & Member 3 React + Kepler.gl app
│   ├── generate_synthetic_gps.py              # Synthetic 100k GPS dataset (13 cols)
│   ├── create_catchments.py                   # 500m UTM buffers (EPSG:32643)
│   ├── data_validation.py                     # 5-stage telemetry cleaning & audit
│   ├── spatial_join_processor.py              # Shapely R-Tree spatial join & KPI summary
│   ├── sedona_spatial_join.py                 # Apache Sedona / PySpark ST_Contains implementation
│   ├── snowflake_loader.py                    # Snowflake Cloud connector & ingestion loader
│   ├── components/
│   │   ├── dashboard/                         # AnalyticsWidgets.jsx, FilterSidebar.jsx, MetricsGrid.jsx
│   │   └── map/                               # SpatialMapViewer.jsx, HourlyTimelineControl.jsx
│   ├── utils/                                 # mapConfig.js, spatialDataLoader.js, spatialParser.js
│   ├── hooks/, store/, main.jsx, index.css
├── index.html
├── package.json
├── vite.config.js
└── requirements.txt
```

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Geospatial Data Engineering** | Python `3.10+`, GeoPandas, Shapely (STRtree / R-Tree), PyProj (`EPSG:4326` ↔ `EPSG:32643`), H3, Geohash2, Apache Sedona (PySpark), PyArrow / Parquet |
| **Cloud Warehouse & SQL** | Snowflake (`GEOGRAPHY`, `ST_POINT`, `ST_BUFFER`, `ST_DWITHIN`, `ST_DISTANCE`, Clustering Keys) |
| **Analytics Engineering** | dbt Core (`dbt-duckdb`), DuckDB SQL, Custom & Schema Data Integrity Tests |
| **Interactive 3D Dashboard** | React `18.3.1`, `@kepler.gl/components`, `@kepler.gl/reducers`, `@reduxjs/toolkit`, `styled-components`, Vite `8` |
| **Verification & Reporting** | Matplotlib, Seaborn, DuckDB CLI / Python API |

---

## Quick Start

### 1. Data Engineering Pipeline (Member 1 — Python & Snowflake)
```bash
pip install -r requirements.txt
python src/generate_synthetic_gps.py
python src/create_catchments.py
python src/data_validation.py
python src/spatial_join_processor.py
# Optional: Apache Sedona & Snowflake Cloud ingestion
python src/sedona_spatial_join.py
python src/snowflake_loader.py
```

### 2. Analytical Marts & Tests (Member 2 — dbt Core + DuckDB)
```bash
cd geopulse_analytics
dbt debug
dbt run
dbt test
```

### 3. Interactive 3D Kepler.gl Dashboard (Member 3 — React + Vite)
```bash
npm install
npm run dev
# Opens interactive dashboard at http://localhost:5173
```
