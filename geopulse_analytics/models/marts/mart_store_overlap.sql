-- Measure visitors shared between pairs of stores.

with visitor_store as (

    select distinct
        visitor_id,
        store_id
    from {{ ref('stg_gps_events') }}
    where visitor_id is not null
      and store_id is not null
      and is_valid_timestamp = true
      and is_valid_latitude = true
      and is_valid_longitude = true

),

store_totals as (

    select
        store_id,
        count(distinct visitor_id) as total_visitors
    from visitor_store
    group by store_id

),

shared_visitors as (

    select
        a.store_id as store_a,
        b.store_id as store_b,
        count(distinct a.visitor_id) as shared_visitor_count
    from visitor_store a
    inner join visitor_store b
        on a.visitor_id = b.visitor_id
       and a.store_id < b.store_id
    group by
        a.store_id,
        b.store_id

)

select
    s.store_a,
    s.store_b,
    s.shared_visitor_count,
    ta.total_visitors as visitors_store_a,
    tb.total_visitors as visitors_store_b,

    100.0 * s.shared_visitor_count
        / nullif(ta.total_visitors, 0) as overlap_pct_store_a,

    100.0 * s.shared_visitor_count
        / nullif(tb.total_visitors, 0) as overlap_pct_store_b,

    1.0 * s.shared_visitor_count
        / nullif(
            ta.total_visitors + tb.total_visitors
                - s.shared_visitor_count,
            0
        ) as jaccard_overlap

from shared_visitors s
inner join store_totals ta
    on s.store_a = ta.store_id
inner join store_totals tb
    on s.store_b = tb.store_id
