-- Track consecutive movements of visitors between stores.
-- Repeated GPS events at the same store are treated as one visit.

with visitor_events as (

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

store_visits as (

    select
        visitor_id,
        store_id,
        event_timestamp,
        lag(store_id) over (
            partition by visitor_id
            order by event_timestamp
        ) as previous_store
    from visitor_events

),

distinct_store_visits as (

    select
        visitor_id,
        store_id,
        event_timestamp
    from store_visits
    where previous_store is null
       or store_id != previous_store

),

movement_events as (

    select
        visitor_id,
        store_id as from_store,
        lead(store_id) over (
            partition by visitor_id
            order by event_timestamp
        ) as to_store
    from distinct_store_visits

),

store_movements as (

    select
        from_store,
        to_store,
        count(*) as movement_count,
        count(distinct visitor_id) as unique_visitors
    from movement_events
    where to_store is not null
    group by
        from_store,
        to_store

)

select
    from_store,
    to_store,
    movement_count,
    unique_visitors
from store_movements
