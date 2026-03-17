-- Chay tren site HN sau khi apply sql/fdw/hn-fdw.sql
-- Expected first 3 rows:
-- 100000001 | 4
-- 100000002 | 3
-- 200000001 | 3

WITH all_giao_dich AS (
  SELECT so_tai_khoan_nguon, so_tai_khoan_dich, loai_giao_dich, thoi_gian_giao_dich FROM public.giao_dich
  UNION ALL
  SELECT so_tai_khoan_nguon, so_tai_khoan_dich, loai_giao_dich, thoi_gian_giao_dich FROM remote_dn.giao_dich
  UNION ALL
  SELECT so_tai_khoan_nguon, so_tai_khoan_dich, loai_giao_dich, thoi_gian_giao_dich FROM remote_hcm.giao_dich
),
normalized AS (
  SELECT so_tai_khoan_nguon AS so_tai_khoan FROM all_giao_dich
  WHERE so_tai_khoan_nguon IS NOT NULL
    AND loai_giao_dich <> 'TRANSFER_IN_AUDIT'
    AND DATE_TRUNC('month', thoi_gian_giao_dich) = DATE '2026-03-01'
  UNION ALL
  SELECT so_tai_khoan_dich AS so_tai_khoan FROM all_giao_dich
  WHERE so_tai_khoan_dich IS NOT NULL
    AND loai_giao_dich <> 'TRANSFER_IN_AUDIT'
    AND DATE_TRUNC('month', thoi_gian_giao_dich) = DATE '2026-03-01'
)
SELECT so_tai_khoan, COUNT(*) AS so_lan_xuat_hien
FROM normalized
GROUP BY so_tai_khoan
ORDER BY so_lan_xuat_hien DESC, so_tai_khoan
LIMIT 10;
