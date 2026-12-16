-- Calculate hourly unique visitors per store using valid GPS events.

with gps_events as (

    select
        visitor_id,
        store_id,
        event_timestamp
    from {{ ref('stg_gps_events') }}
    where visitor_id is not null
      and store_id is not null
      and is_valid_timestamp = true
      and is_valid_latitude = true
      and is_valid_longitude = true

),

hourly_footfall as (

    select
        store_id,
        date_trunc('hour', event_timestamp) as event_hour,
        count(distinct visitor_id) as hourly_unique_visitors
    from gps_events
    group by
        store_id,
        date_trunc('hour', event_timestamp)

)

select
    store_id,
    event_hour,
    hourly_unique_visitors
from hourly_footfall
