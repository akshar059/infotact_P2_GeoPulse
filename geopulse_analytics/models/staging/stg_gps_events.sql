-- Standardize raw GPS event records for GeoPulse analytics.

with source_data as (

    select
        visitor_id,
        store_id,
        event_timestamp,
        latitude,
        longitude
    from {{ source('gps_data', 'gps_events') }}

),

cleaned_data as (

    select
        nullif(trim(cast(visitor_id as varchar)), '') as visitor_id,

        nullif(trim(cast(store_id as varchar)), '') as store_id,

        try_cast(event_timestamp as timestamp) as event_timestamp,

        try_cast(latitude as double) as latitude,

        try_cast(longitude as double) as longitude

    from source_data

),

quality_checked as (

    select
        visitor_id,
        store_id,
        event_timestamp,
        latitude,
        longitude,

        event_timestamp is not null as is_valid_timestamp,

        latitude is not null
            and latitude between -90 and 90 as is_valid_latitude,

        longitude is not null
            and longitude between -180 and 180 as is_valid_longitude

    from cleaned_data

)

select *
from quality_checked
