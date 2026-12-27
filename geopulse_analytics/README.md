# GeoPulse Analytics

This dbt project is part of the Infotact GeoPulse project. It transforms GPS event data into analytics models for visitor behaviour, store performance, store movement, and visitor overlap.

## Role

Member 2 - Data Analytics

## Analytics Objectives

- Clean and standardize GPS event records.
- Identify unique visitors for each store.
- Calculate hourly visitor footfall.
- Identify peak visiting hours for each store.
- Analyse consecutive visitor movements between stores.
- Measure shared visitors and overlap between store pairs.
- Monitor GPS data quality.

## Technology Stack

- Python
- SQL
- dbt Core
- DuckDB
- Pandas

## Project Structure

- `models/staging/` - Source definitions and cleaned GPS event data.
- `models/marts/` - Analytics and data quality summary models.
- `analyses/` - Analytical SQL queries.
- `macros/` - Reusable SQL macros.
- `seeds/` - Static input data.
- `tests/` - Custom data quality tests.
- `snapshots/` - Historical data tracking.

## Expected Source Data

The dbt source is configured as `gps_data.gps_events`.

The staging model currently expects:

| Column | Purpose |
|---|---|
| `visitor_id` | Visitor identifier |
| `store_id` | Store identifier |
| `event_timestamp` | GPS event timestamp |
| `latitude` | Geographic latitude |
| `longitude` | Geographic longitude |

The actual source dataset must be provided and its column names and data types verified before execution. This schema is provisional.

## Analytics Models

| Model | Purpose |
|---|---|
| `mart_unique_visitors` | Distinct visitors per store |
| `mart_hourly_footfall` | Hourly unique visitors per store |
| `mart_peak_hours` | Highest-footfall hours, including ties |
| `mart_store_movement` | Consecutive visitor movements between stores |
| `mart_store_overlap` | Shared visitors and overlap metrics |
| `mart_gps_data_quality` | Invalid record counts and data quality percentages |

## Data Quality

The staging model creates three validation flags:

- `is_valid_timestamp`
- `is_valid_latitude`
- `is_valid_longitude`

Visitor analytics models use valid GPS records to reduce the impact of invalid timestamps and coordinates.

Store overlap metrics describe shared visitor behaviour. They do not independently establish causal store cannibalization.

## Setup and Execution

Run commands from the `geopulse_analytics` directory.

Configure the DuckDB profile required by the project, then run:

```bash
dbt debug
dbt parse
dbt compile
```

After the required source table is available, execute:

```bash
dbt run
dbt test
```

## Important Execution Note

The source table `gps_data.gps_events` must exist in the configured DuckDB environment before model execution.

`dbt parse` and `dbt compile` validate project configuration and SQL compilation. They do not prove that analytics results are correct on real GPS records.

Actual model execution and data-dependent test results require the source dataset.

## Current Status

The analytics models, staging quality flags, model documentation, and validation definitions are maintained in this project. Final validation against actual GPS data remains dependent on receiving and verifying the source dataset.