-- Identify all peak visiting hours for each store, including ties.

with hourly_footfall as (

    select
        store_id,
        event_hour,
        hourly_unique_visitors
    from {{ ref('mart_hourly_footfall') }}

),

ranked_hours as (

    select
        store_id,
        event_hour,
        hourly_unique_visitors,
        rank() over (
            partition by store_id
            order by hourly_unique_visitors desc
        ) as hour_rank
    from hourly_footfall

)

select
    store_id,
    event_hour,
    hourly_unique_visitors
from ranked_hours
where hour_rank = 1
