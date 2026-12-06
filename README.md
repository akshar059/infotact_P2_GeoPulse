# 🌍 GeoPulse: Geospatial Retail Footfall & Catchment Cannibalization Analytics

![React](https://img.shields.io/badge/React-18+-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-6.3+-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Kepler.gl](https://img.shields.io/badge/Kepler.gl-3.3.0--alpha.26-1D91C0?style=for-the-badge&logo=mapbox&logoColor=white)
![H3 Spatial Index](https://img.shields.io/badge/Uber_H3-Resolution_9-2CA25F?style=for-the-badge&logo=uber&logoColor=white)
![Redux](https://img.shields.io/badge/State-Redux_Toolkit-764ABC?style=for-the-badge&logo=redux&logoColor=white)
![Status](https://img.shields.io/badge/Project_Status-Active_Development-2CA25F?style=for-the-badge)

> **GeoPulse** is an end-to-end geospatial retail intelligence and mobility analytics dashboard built for Bengaluru retail networks. Leveraging 100k GPS mobility records, Uber H3 Resolution 9 hexagonal spatial indexing, and 500m store catchment buffers, the platform quantifies cross-store visitor overlap, detects cannibalized flow corridors, and delivers an interactive Kepler.gl 3D visualization suite paired with live executive KPIs and hourly footfall profiling.

---

## 📋 Table of Contents

- [Key Capabilities & Features](#-key-capabilities--features)
- [System Architecture](#-system-architecture)
- [Repository Structure](#-repository-structure)
- [Project Assets & File Inventory](#-project-assets--file-inventory)
- [Quick Start & Local Setup](#-quick-start--local-setup)
- [Interactive HUD Controls](#-interactive-hud-controls)

---

## ✨ Key Capabilities & Features

- **Multi-Layer 3D Geospatial Engine:** Renders Bengaluru retail store points, 500m store catchment polygons, Resolution 9 H3 spatial density grids, and origin-destination movement flow arcs with a high-contrast cool blue-to-emerald palette.
- **Cannibalization & Overlap KPIs:** Tracks **Shared Visitor Overlap (`22.9%`)**, **Cannibalized Flow Volume (`21,056`)**, **Active Store Catchments (`12 Stores`)**, and **Peak Overlap Pair (`45%`)** in real time.
- **Hourly Footfall & Store Rankings:** Displays a 24-hour **Peak Hours Footfall Profile** bar chart alongside a ranked **Store Footfall Ranking** leaderboard.
- **24-Hour Temporal Playback:** Includes interactive timeline presets (**All Day (24h)**, **Morning Peak (08:00–10:00)**, **Evening Peak (17:00–20:00)**) and playback speed controls.
- **Adaptive Basemap & HUD Toggles:** Supports instant switching between **Night / Dark Basemap (`Midnight Commander`)** and **Daylight (`Carto Voyager`)**, 2D/3D camera tilt, H3 layer filtering, and one-click view reset.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph DataLayer["1. Spatial & Mobility Data Layer"]
        RAW["data/raw/retail_stores.csv & gps_mobility_raw_100k.*"]
        PROC["data/processed/gps_mobility_spatial_joined_100k.* & KPI Summaries"]
        PARSER["src/utils/spatialParser.js\n(CSV/GeoJSON Parsing, H3 Res-9 Indexing, 500m Catchments)"]
        LOADER["src/utils/spatialDataLoader.js\n(Dataset Builder & Cannibalization Aggregations)"]
        RAW --> PROC --> PARSER --> LOADER
    end

    subgraph StateEngine["2. State & Map Configuration Engine"]
        CONFIG["src/utils/mapConfig.js\n(Kepler.gl Layer Schemas, Blue-Teal Palette, Basemap Styles)"]
        STORE["src/store/index.js & src/hooks/useSpatialState.js\n(Redux & @kepler.gl/reducers Actions)"]
        LOADER --> STORE
        CONFIG --> STORE
    end

    subgraph PresentationHUD["3. Interactive Viewer & HUD Overlay"]
        VIEWER["src/components/map/SpatialMapViewer.jsx\n(KeplerGl Canvas, Night/Day Mode, Quick Controls, Lifecycle Cleanup)"]
        KPIS["src/components/dashboard/MetricsGrid.jsx\n(Overlap Rate, Cannibalized Flow, Active Catchments, Peak Pair)"]
        WIDGETS["src/components/dashboard/AnalyticsWidgets.jsx\n(Peak Hours Footfall Profile & Store Footfall Ranking)"]
        TIMELINE["src/components/map/HourlyTimelineControl.jsx\n(All-Day, Morning Peak & Evening Peak Playback)"]
        STORE <--> VIEWER
        LOADER --> KPIS
        LOADER --> WIDGETS
        TIMELINE --> VIEWER
        VIEWER --> KPIS
        VIEWER --> WIDGETS
    end
```

## 📂 Repository Structure

```text
Infotact Month 2 Project/
├── data/
│   ├── processed/
│   │   ├── gps_mobility_cleaned_100k.csv
│   │   ├── gps_mobility_cleaned_100k.csv.gz
│   │   ├── gps_mobility_cleaned_100k.parquet
│   │   ├── gps_mobility_spatial_joined_100k.csv
│   │   ├── gps_mobility_spatial_joined_100k.csv.gz
│   │   ├── gps_mobility_spatial_joined_100k.parquet
│   │   ├── store_catchment_kpi_summary.json
│   │   └── validation_audit_report.json
│   └── raw/
│       ├── gps_mobility_raw_100k.csv
│       ├── gps_mobility_raw_100k.csv.gz
│       ├── gps_mobility_raw_100k.parquet
│       ├── retail_stores_catchment_500m.geojson
│       └── retail_stores.csv
├── documentation/
│   └── member3_visualization_plan.md
├── public/
│   └── data/
│       └── h3_grid_summary.json
├── src/
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── AnalyticsWidgets.jsx
│   │   │   ├── FilterSidebar.jsx
│   │   │   └── MetricsGrid.jsx
│   │   └── map/
│   │       ├── HourlyTimelineControl.jsx
│   │       └── SpatialMapViewer.jsx
│   ├── hooks/
│   │   └── useSpatialState.js
│   ├── store/
│   │   └── index.js
│   ├── utils/
│   │   ├── mapConfig.js
│   │   ├── spatialDataLoader.js
│   │   └── spatialParser.js
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── index.html
├── package.json
└── README.md
```

## 📦 Project Assets & File Inventory

| Asset / File Path | Category | Role & Description |
| :--- | :--- | :--- |
| `data/raw/retail_stores.csv` | Raw Dataset | Source dataset of Bengaluru retail store coordinates, names, and baseline footfall metrics. |
| `data/raw/retail_stores_catchment_500m.geojson` | Spatial Boundary | 500-meter radius catchment polygons generated around each retail store location. |
| `data/raw/gps_mobility_raw_100k.*` | Mobility Dataset | Raw 100k GPS mobility ping records stored in CSV, gzipped CSV, and Parquet formats. |
| `data/processed/*` | Processed Data & Audits | Cleaned and spatially joined 100k mobility datasets, catchment KPI summary JSON, and validation audit report. |
| `public/data/h3_grid_summary.json` | Public Spatial Asset | Pre-aggregated H3 Resolution 9 hex grid summary served directly to the frontend viewer. |
| `src/utils/spatialParser.js` | Spatial Utility | Parses raw/processed spatial inputs, H3 hexagons, catchment polygons, and flow arcs. |
| `src/utils/spatialDataLoader.js` | Data Pipeline | Coordinates dataset loading and computes store cannibalization KPIs, hourly profiles, and store rankings. |
| `src/utils/mapConfig.js` | Map Config | Configures Kepler.gl layers, cool blue-to-emerald `defaultColors` range, and dark/light basemap presets. |
| `src/hooks/useSpatialState.js` | Custom Hook | Encapsulates spatial state queries and viewer interaction helpers. |
| `src/store/index.js` | State Store | Initializes Redux store and Kepler.gl reducers for map state synchronization. |
| `src/components/map/SpatialMapViewer.jsx` | Core Viewer | Renders Kepler.gl canvas, Night/Day filter, 2D/3D & H3 toggles, camera reset, and abort/mount cleanup. |
| `src/components/map/HourlyTimelineControl.jsx` | Temporal Control | 24-hour footfall playback bar with `All Day`, `Morning Peak`, and `Evening Peak` window presets. |
| `src/components/dashboard/MetricsGrid.jsx` | Dashboard HUD | Executive KPI strip tracking Shared Visitor Overlap, Cannibalized Flow Volume, Active Catchments, and Peak Pair. |
| `src/components/dashboard/AnalyticsWidgets.jsx` | Dashboard HUD | Right-hand analytical overlay containing the Peak Hours Footfall Profile chart and Store Footfall Ranking table. |
| `src/components/dashboard/FilterSidebar.jsx` | Dashboard HUD | Interactive filtering sidebar component for slice-and-dice exploration. |
| `documentation/member3_visualization_plan.md` | Documentation | Daily milestone execution log tracking visualization, HUD polish, testing, and documentation updates. |

## 🚀 Quick Start & Local Setup

1. **Clone the repository and switch to your working branch:**
   ```bash
   git clone <repository-url>
   cd "Infotact Month 2 Project"
   git checkout sagar

2. **Install dependencies:**
   ```bash
   npm install

3. **Start the Vite development server:**
    ```bash
    npm run dev

4. **Open in browser:**
    ```bash
    Navigate to http://localhost:5173/ to explore the live GeoPulse dashboard

## 🎮 Interactive HUD Controls

| Control | Function |
| :--- | :--- |
| **Night: On / Off** | Toggles between the high-contrast `Midnight Commander` dark basemap and `Carto Voyager` light basemap. |
| **KPIs: On / Off** | Shows or hides the top 4-card cannibalization and catchment KPI strip. |
| **Charts: On / Off** | Shows or hides the right-hand **Peak Hours Footfall Profile** and **Store Footfall Ranking** panel. |
| **3D View / 2D View** | Switches camera pitch (`38°` vs `0°`) and map mode between 3D extruded H3/arcs and flat 2D view. |
| **H3 Grid: On / Off** | Dynamically filters and toggles visibility of the Resolution 9 H3 spatial grid layer. |
| **Reset View** | Restores default Bengaluru camera framing, clears active time-window selections, and resets bearing. |