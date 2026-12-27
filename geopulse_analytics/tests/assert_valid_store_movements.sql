-- Check invalid store movement records.

select *
from {{ ref('mart_store_movement') }}

where from_store is null
   or to_store is null
   or from_store = to_store
   or movement_count <= 0
   or unique_visitors <= 0
   or unique_visitors > movement_count
