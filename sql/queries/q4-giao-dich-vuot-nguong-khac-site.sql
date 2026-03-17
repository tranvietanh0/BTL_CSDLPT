-- Chay tren site HN sau khi apply sql/fdw/hn-fdw.sql
-- Expected rows:
-- GTXN_20260317003 | 15000000 | DN -> HCM
-- GTXN_20260317002 | 12000000 | HN -> HCM

WITH all_giao_dich AS (
  SELECT global_txn_id, so_tai_khoan_nguon, so_tai_khoan_dich, so_tien, site_nguon, site_dich, loai_giao_dich FROM public.giao_dich
  UNION ALL
  SELECT global_txn_id, so_tai_khoan_nguon, so_tai_khoan_dich, so_tien, site_nguon, site_dich, loai_giao_dich FROM remote_dn.giao_dich
  UNION ALL
  SELECT global_txn_id, so_tai_khoan_nguon, so_tai_khoan_dich, so_tien, site_nguon, site_dich, loai_giao_dich FROM remote_hcm.giao_dich
)
SELECT
  global_txn_id,
  so_tai_khoan_nguon,
  so_tai_khoan_dich,
  so_tien::BIGINT AS so_tien,
  site_nguon,
  site_dich
FROM all_giao_dich
WHERE loai_giao_dich = 'TRANSFER'
  AND site_nguon <> site_dich
  AND so_tien >= 10000000
ORDER BY so_tien DESC, global_txn_id;
