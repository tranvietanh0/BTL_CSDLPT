-- Chay tren site HN sau khi apply sql/fdw/hn-fdw.sql
-- Expected rows:
-- CN_HCM | Chi nhanh Ho Chi Minh | 3 | 124000000
-- CN_HN  | Chi nhanh Ha Noi      | 2 | 75000000
-- CN_DN  | Chi nhanh Da Nang     | 2 | 53000000

WITH all_tai_khoan AS (
  SELECT so_tai_khoan, ma_chi_nhanh_mo, so_du FROM public.tai_khoan
  UNION ALL
  SELECT so_tai_khoan, ma_chi_nhanh_mo, so_du FROM remote_dn.tai_khoan
  UNION ALL
  SELECT so_tai_khoan, ma_chi_nhanh_mo, so_du FROM remote_hcm.tai_khoan
)
SELECT
  c.ma_chi_nhanh,
  c.ten_chi_nhanh,
  COUNT(*) AS so_tai_khoan,
  SUM(a.so_du)::BIGINT AS tong_so_du
FROM all_tai_khoan a
JOIN chi_nhanh c ON c.ma_chi_nhanh = a.ma_chi_nhanh_mo
GROUP BY c.ma_chi_nhanh, c.ten_chi_nhanh
ORDER BY tong_so_du DESC, c.ma_chi_nhanh;
