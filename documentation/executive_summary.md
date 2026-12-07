# 🌍 "GeoPulse": Hyper-Local Retail Mobility Analytics
**Project:** Geospatial Retail Footfall & Catchment Cannibalization Analytics  
**Dataset:** 100,000 GPS Mobility Pings & 12 Retail Store Catchments (Bengaluru, India)  
**Tech Stack:** React 18, Vite, Redux, Kepler.gl (`@kepler.gl/components`), Deck.gl, Uber H3 (`h3-js`)  
**Review Checkpoint:** Final Review — December 8, 2026  

---

## 🎯 1. Business Problem & Objective
Retail expansion across dense urban corridors often triggers **catchment cannibalization**, where closely spaced stores compete for the same shopper pool rather than capturing net-new demand. Traditional tabular reporting obscures spatial overlap, cross-store visitor migration, and hour-by-hour demand surges.

**GeoPulse** bridges this gap by combining **500-meter store catchment polygons**, **Uber H3 Resolution 9 hexagonal spatial indexing**, and **origin-destination flow arcs** inside an interactive 3D geospatial command center.

---

## 📊 2. Key Analytical Findings & KPIs

| Metric | Value | Strategic Interpretation |
| :--- | :--- | :--- |
| **Shared Visitor Overlap Rate** | **22.9%** | Nearly 1 in 4 visitors traverses multiple 500m store catchments, signaling significant intra-network overlap. |
| **Cannibalized Flow Volume** | **21,056 trips** | Quantifies cross-store visitor migration across overlapping trade areas. |
| **Active Store Catchments** | **12 Stores** | Full geospatial coverage across core Bengaluru retail clusters with 500m buffer zones. |
| **Peak Overlap Store Pair** | **45.0%** | Highest pairwise catchment overlap requires targeted assortment differentiation and promotional zoning. |
| **Primary Footfall Windows** | **08:00–10:00** & **17:00–20:00** | Sharp morning commute and evening post-work peaks dictate dynamic staffing and inventory replenishment schedules. |

---

## 🏗️ 3. Technical Architecture & Visualization Highlights
* **Spatial Data Pipeline (`spatialParser.js` & `spatialDataLoader.js`):** Ingests cleaned 100k GPS mobility datasets (`gps_mobility_spatial_joined_100k.*`), 500m GeoJSON catchment boundaries, and pre-aggregated H3 Resolution 9 hex summaries (`h3_grid_summary.json`).
* **Cartographic & Color Engineering (`mapConfig.js`):** Implements a cool **blue-to-emerald gradient** (`#081D58` → `#66C2A4`) across extruded H3 hexagons and movement arcs for high-contrast legibility over dark (`Midnight Commander`) and daylight (`Carto Voyager`) basemaps.
* **Interactive Executive HUD (`MetricsGrid.jsx`, `AnalyticsWidgets.jsx`, `HourlyTimelineControl.jsx`):**
  * Live KPI header strip and right-hand analytical widgets (**Peak Hours Footfall Profile** & **Store Footfall Ranking**).
  * 24-hour temporal playback with one-click presets (**All Day**, **Morning Peak**, **Evening Peak**).
  * Instant viewport toggles (**Night/Day Mode**, **3D/2D Camera Pitch**, **H3 Grid Filter**, **KPIs/Charts Hide-Show**, and **Camera Reset**).

---

## 💡 4. Actionable Business Recommendations
1. **Mitigate High-Overlap Cannibalization (45% Peak Pair):** Differentiate SKU assortments, loyalty offers, and local marketing campaigns between overlapping flagship and satellite stores to reduce internal self-competition.
2. **Peak-Hour Workforce & Inventory Alignment:** Shift store staffing and rapid replenishment slots to match the **08:00–10:00** and **17:00–20:00** footfall surges identified in the hourly profile.
3. **Data-Driven Site Expansion:** Use H3 Resolution 9 high-density zones outside existing 500m catchment polygons to prioritize whitespace locations with strong organic footfall and zero cannibalization risk.