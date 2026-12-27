# GeoPulse Member 2 - Analytics Workflow Design

## 1. Purpose

This document describes the GPS data processing workflow and analytics models developed for the GeoPulse project. The objective is to prepare standardized GPS event records and generate store-level and visitor-level insights.

## 2. Analytics Workflow

Raw GPS Data -> Staging Models -> Analytics Marts -> Business Insights

### Raw Data Layer

The expected raw source contains GPS event records with the following fields:

- Visitor identifier
- Store identifier
- Event timestamp
- Latitude
- Longitude

The configured dbt source is `gps_data.gps_events`. The actual source dataset and its schema must be verified before execution.

### Staging Layer

The staging model `stg_gps_events` prepares source records for analysis.

Implemented transformations include:

- Standardizing visitor and store identifiers.
- Trimming identifier values and handling empty strings.
- Converting timestamps and coordinates into appropriate data types.
- Creating validation flags for timestamps and geographic coordinates.
- Identifying invalid or missing values through quality flags.

The staging model creates these validation flags:

- `is_valid_timestamp`
- `is_valid_latitude`
- `is_valid_longitude`

### Analytics Marts

The marts layer contains six analytical models:

- `mart_unique_visitors`: Calculates distinct visitors for each store.
- `mart_hourly_footfall`: Calculates hourly unique visitors per store.
- `mart_peak_hours`: Identifies the highest-footfall hours, including tied hours.
- `mart_store_movement`: Analyses consecutive visitor movements between stores.
- `mart_store_overlap`: Measures shared visitors and overlap between store pairs.
- `mart_gps_data_quality`: Summarizes invalid records and data quality percentages.

Visitor analytics models filter invalid timestamps and coordinates before calculating metrics.

## 3. Technology Stack

- dbt Core: SQL transformation management and data testing.
- DuckDB: Local analytical database.
- SQL: Data cleaning and analytical calculations.
- Python: Supporting analytics development.
- Pandas: Data handling and analysis.

## 4. Data Validation

Validation definitions cover:

- Missing visitor and store identifiers.
- Invalid timestamps.
- Latitude values outside the valid geographic range.
- Longitude values outside the valid geographic range.
- Data quality summary metrics.
- Store movement consistency.
- Store overlap metric consistency.
- Required model columns and non-null constraints.

Actual data-dependent test results require the GPS source dataset.

## 5. dbt Model Configuration

- Staging models are materialized as views.
- Analytics mart models are materialized as tables.
- dbt source definitions identify the expected GPS input.
- Reusable SQL macros and custom data tests support validation.

## 6. Implementation Status

The following components have been developed:

- dbt project structure and source definitions.
- GPS staging transformations.
- Timestamp and coordinate validation flags.
- Six analytics mart models.
- Model schema documentation and validation tests.
- Analytics workflow and setup documentation.

The project successfully passes dbt parsing and SQL compilation checks.

Actual model execution and validation of analytical results remain pending because the required GPS source dataset is not yet available in the local development environment.

The documented source schema is provisional and must be checked against the actual dataset before execution.

## 7. Important Analytical Considerations

- Peak-hour ranking includes all hours tied for the maximum visitor count.
- Store overlap measures shared visitor behaviour; it does not independently prove causal store cannibalization.
- Store movement ordering may be ambiguous when multiple store events for the same visitor have identical timestamps. A stable event identifier or sequence field would help resolve such cases.
- Data quality percentages should be interpreted after the actual source records are available.

## 8. Expected Business Insights

After the required source dataset is connected and validated, these models can help identify:

- Store-wise unique visitor activity.
- Hourly footfall and peak visiting periods.
- Visitor movement patterns between stores.
- Shared visitors across store pairs.
- Potential store overlap and cannibalization patterns.
- GPS source data quality issues.