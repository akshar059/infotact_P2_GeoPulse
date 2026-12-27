-- Identify invalid store overlap metrics.

select *
from {{ ref('mart_store_overlap') }}

where store_a >= store_b
   or shared_visitor_count <= 0
   or overlap_pct_store_a < 0
   or overlap_pct_store_a > 100
   or overlap_pct_store_b < 0
   or overlap_pct_store_b > 100
   or jaccard_overlap < 0
   or jaccard_overlap > 1