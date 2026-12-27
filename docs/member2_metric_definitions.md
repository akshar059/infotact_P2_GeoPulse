\# GeoPulse – Analytics Metric Definitions



\## 1. Purpose

This document defines the key metrics planned for the GeoPulse data analytics module.



\## 2. Planned Metrics



\### Visitors Per Store

Measures the number of unique visitors detected at each store during a selected period.



\### Hourly Footfall

Tracks visitor activity at stores across different hours of the day.



\### Peak Visiting Hours

Identifies time slots with the highest visitor activity at individual stores.



\### Store-to-Store Movement

Analyses visitor movement between different stores using anonymized visitor identifiers.



\### Store Cannibalization

Helps identify whether nearby stores share overlapping visitors and whether visitor activity at one store may affect another store.



\## 3. Data Requirements

The analysis requires anonymized visitor IDs, store IDs, timestamps, and location-related data wherever applicable.



\## 4. Implementation Plan

\- Prepare raw data using dbt staging models.

\- Apply data cleaning and validation.

\- Create analytical models using DuckDB.

\- Calculate store-level and hourly metrics.

\- Generate insights from the processed data.



\## 5. Current Status



The analytics model definitions have been created using dbt and DuckDB.



Implemented model files:



\- `mart\_unique\_visitors.sql`

\- `mart\_hourly\_footfall.sql`

\- `mart\_peak\_hours.sql`

\- `mart\_store\_movement.sql`

\- `mart\_store\_overlap.sql`



These models define unique visitors, hourly footfall, peak visiting hours, store-to-store movement, and visitor overlap between stores.



Actual analytics results and data-based validation are pending the availability of the project GPS dataset.
## 8. Analytics Model Validation

The GeoPulse analytics marts include schema-level and custom SQL validation checks.

### Unique Visitors
- Store identifiers should be unique and non-null.
- Unique visitor counts should not be null.

### Hourly Footfall
- Store identifiers and event hours should not be null.
- Hourly visitor counts should not be null.

### Store Movement
- Source and destination stores should be available.
- Movement counts should not be null.

### Store Overlap
- Store pairs should follow a consistent ordering.
- Shared visitor counts should be positive.
- Overlap percentages should remain between 0 and 100.
- Jaccard overlap should remain between 0 and 1.

These checks define expected data quality rules. Actual validation against GPS records requires the source dataset.

