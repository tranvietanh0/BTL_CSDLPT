-- Chay tren site HN sau khi apply sql/fdw/hn-fdw.sql
-- Expected top order by tong_tien_lien_site DESC: KH003, KH002, KH005, KH001

WITH all_khach_hang AS (
  SELECT ma_khach_hang, ma_chi_nhanh_quan_ly, ho_ten FROM public.khach_hang
  UNION ALL
  SELECT ma_khach_hang, ma_chi_nhanh_quan_ly, ho_ten FROM remote_dn.khach_hang
  UNION ALL
  SELECT ma_khach_hang, ma_chi_nhanh_quan_ly, ho_ten FROM remote_hcm.khach_hang
),
all_tai_khoan AS (
  SELECT so_tai_khoan, ma_khach_hang FROM public.tai_khoan
  UNION ALL
  SELECT so_tai_khoan, ma_khach_hang FROM remote_dn.tai_khoan
  UNION ALL
  SELECT so_tai_khoan, ma_khach_hang FROM remote_hcm.tai_khoan
),
all_giao_dich AS (
  SELECT global_txn_id, so_tai_khoan_nguon, so_tien, site_nguon, site_dich, loai_giao_dich FROM public.giao_dich
  UNION ALL
  SELECT global_txn_id, so_tai_khoan_nguon, so_tien, site_nguon, site_dich, loai_giao_dich FROM remote_dn.giao_dich
  UNION ALL
  SELECT global_txn_id, so_tai_khoan_nguon, so_tien, site_nguon, site_dich, loai_giao_dich FROM remote_hcm.giao_dich
)
SELECT
  k.ma_khach_hang,
  k.ho_ten,
  k.ma_chi_nhanh_quan_ly AS home_site,
  COUNT(*) AS so_giao_dich_lien_site,
  SUM(g.so_tien)::BIGINT AS tong_tien_lien_site
FROM all_giao_dich g
JOIN all_tai_khoan t ON t.so_tai_khoan = g.so_tai_khoan_nguon
JOIN all_khach_hang k ON k.ma_khach_hang = t.ma_khach_hang
WHERE g.loai_giao_dich = 'TRANSFER'
  AND g.site_nguon <> g.site_dich
GROUP BY k.ma_khach_hang, k.ho_ten, k.ma_chi_nhanh_quan_ly
ORDER BY tong_tien_lien_site DESC, k.ma_khach_hang;
