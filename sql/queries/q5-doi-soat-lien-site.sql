-- Chay tren site HN sau khi apply sql/fdw/hn-fdw.sql
-- Expected rows: 4 global_txn_id, moi row record_count = 2 va completed_count = 2

WITH all_entries AS (
  SELECT global_txn_id, site_khoi_tao, trang_thai FROM public.giao_dich WHERE global_txn_id IS NOT NULL
  UNION ALL
  SELECT global_txn_id, site_khoi_tao, trang_thai FROM remote_dn.giao_dich WHERE global_txn_id IS NOT NULL
  UNION ALL
  SELECT global_txn_id, site_khoi_tao, trang_thai FROM remote_hcm.giao_dich WHERE global_txn_id IS NOT NULL
),
grouped AS (
  SELECT
    global_txn_id,
    COUNT(*) AS record_count,
    SUM(CASE WHEN trang_thai = 'COMPLETED' THEN 1 ELSE 0 END) AS completed_count
  FROM all_entries
  GROUP BY global_txn_id
),
site_lists AS (
  SELECT
    global_txn_id,
    STRING_AGG(site_khoi_tao, ', ' ORDER BY site_khoi_tao) AS involved_sites
  FROM (
    SELECT DISTINCT global_txn_id, site_khoi_tao
    FROM all_entries
  ) site_distinct
  GROUP BY global_txn_id
)
SELECT
  g.global_txn_id,
  g.record_count,
  g.completed_count,
  s.involved_sites
FROM grouped g
JOIN site_lists s ON s.global_txn_id = g.global_txn_id
WHERE g.record_count >= 2
ORDER BY g.global_txn_id;
