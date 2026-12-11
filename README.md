# GeoPulse – GPS Mobility Analytics

GeoPulse is a location-based analytics project that uses GPS mobility data to understand visitor behaviour, store footfall, and movement patterns.

## Project Objectives

- Analyse unique visitors across stores.
- Calculate hourly store footfall.
- Identify peak visiting hours.
- Analyse visitor movement between stores.
- Measure store overlap and cannibalization.
- Generate data-driven business insights.

## Technology Stack

- Python
- Pandas
- SQL
- dbt Core
- DuckDB
- Snowflake (planned integration)

## Project Structure

- `geopulse_analytics/` – dbt analytics project.
- `docs/` – Project and analytics documentation.
- `README.md` – Project overview.

## Analytics Module – Member 2

The Data Analytics module is responsible for:

1. GPS data cleaning and transformation.
2. Data quality validation.
3. Unique visitor analytics.
4. Hourly footfall analysis.
5. Peak-hour identification.
6. Store-to-store movement analysis.
7. Store overlap analysis.

## Data Requirements

The expected GPS fields are:

- DeviceID
- StoreID
- Timestamp
- Latitude
- Longitude

The actual dataset schema must be verified before finalizing source-column mappings.

## Important Note

The actual GPS dataset has not yet been located in the repository. Therefore, real-data analytics and data-dependent test results must not be treated as verified until the dataset is available.

## Analytics Setup

Refer to [`geopulse_analytics/README.md`](geopulse_analytics/README.md) for dbt setup and execution instructions.

## Project Status

The analytics models, staging transformations, and validation structure have been developed. Final integration and real-data verification remain dependent on the availability of the source GPS dataset.
