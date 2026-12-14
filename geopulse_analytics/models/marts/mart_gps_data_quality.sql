-- Summarize GPS data quality across all staged events.

with quality_summary as (

    select
        count(*) as total_records,

        coalesce(sum(case
            when not is_valid_timestamp then 1
            else 0
        end), 0) as invalid_timestamp_records,

        coalesce(sum(case
            when not is_valid_latitude then 1
            else 0
        end), 0) as invalid_latitude_records,

        coalesce(sum(case
            when not is_valid_longitude then 1
            else 0
        end), 0) as invalid_longitude_records,

        coalesce(sum(case
            when not is_valid_latitude
              or not is_valid_longitude then 1
            else 0
        end), 0) as invalid_location_records

    from {{ ref('stg_gps_events') }}

)

select
    total_records,
    invalid_timestamp_records,
    invalid_latitude_records,
    invalid_longitude_records,
    invalid_location_records,

    round(
        100.0 * (total_records - invalid_timestamp_records)
        / nullif(total_records, 0),
        2
    ) as valid_timestamp_percentage,

    round(
        100.0 * (total_records - invalid_location_records)
        / nullif(total_records, 0),
        2
    ) as valid_location_percentage

from quality_summary

