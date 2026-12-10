# GeoPulse Member 2 - Analytics Workflow Design

## 1. Purpose

This document describes the data processing workflow used by Member 2 to prepare GPS data for store-level and visitor-level analytics.

## 2. Analytics Workflow

Raw GPS Data -> Staging Models -> Intermediate Transformations -> Analytics Marts -> Business Insights

### Raw Data Layer

The raw layer is expected to contain GPS event records with visitor identifiers, store identifiers, timestamps, latitude, and longitude.

### Staging Layer

The staging model prepares source records for analysis.

Implemented transformations include:
- Standardizing column names.
- Cleaning visitor and store identifiers.
- Converting timestamps and coordinates into appropriate data types.
- Handling invalid or missing values.

### Analytics Marts

The marts layer contains analytical models:

- mart_unique_visitors: Unique visitors by store.
- mart_hourly_footfall: Hourly visitor activity.
- mart_peak_hours: Peak visitor hours by store.
- mart_store_movement: Movement between stores.
- mart_store_overlap: Visitor overlap between stores.

## 3. Technology Stack

- dbt: Organizes SQL transformations and data tests.
- DuckDB: Supports local analytical development.
- SQL: Implements data cleaning and analytical calculations.

## 4. Data Validation

Validation includes:
- Duplicate GPS event detection.
- Latitude and longitude range checks.
- Missing and invalid field checks.
- Store movement consistency checks.

## 5. dbt Model Configuration

- Staging models are materialized as views.
- Analytics mart models are materialized as tables.

## 6. Implementation Status

The dbt project structure, staging transformations, analytics mart SQL models, and validation tests have been created.

The project compiles successfully.

Actual data execution and validation of analytical results are pending because the required GPS source dataset is not yet available in the local development environment.

## 7. Expected Business Insights

After the source dataset becomes available, the analytics can help identify:
- Store-wise visitor activity.
- Busy hours and peak periods.
- Visitor movement between stores.
- Visitor overlap between stores.
- Potential store cannibalization patterns.