-- Track consecutive movements of visitors between stores.

with visitor_events as (

    select
        visitor_id,
        store_id,
        event_timestamp
    from {{ ref('stg_gps_events') }}
    where visitor_id is not null
      and store_id is not null
      and event_timestamp is not null

),

movement_events as (

    select
        visitor_id,
        store_id as from_store,
        lead(store_id) over (
            partition by visitor_id
            order by event_timestamp
        ) as to_store
    from visitor_events

),

store_movements as (

    select
        from_store,
        to_store,
        count(*) as movement_count,
        count(distinct visitor_id) as unique_visitors
    from movement_events
    where to_store is not null
      and from_store != to_store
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