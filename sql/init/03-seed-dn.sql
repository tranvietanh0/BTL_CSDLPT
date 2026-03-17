INSERT INTO chi_nhanh (ma_chi_nhanh, ten_chi_nhanh, thanh_pho, khu_vuc, dia_chi, trang_thai) VALUES
  ('CN_HN', 'Chi nhanh Ha Noi', 'Ha Noi', 'Mien Bac', '12 Tran Hung Dao, Ha Noi', 'ACTIVE'),
  ('CN_DN', 'Chi nhanh Da Nang', 'Da Nang', 'Mien Trung', '25 Bach Dang, Da Nang', 'ACTIVE'),
  ('CN_HCM', 'Chi nhanh Ho Chi Minh', 'Ho Chi Minh', 'Mien Nam', '88 Nguyen Hue, Ho Chi Minh', 'ACTIVE');

INSERT INTO khach_hang (ma_khach_hang, ma_chi_nhanh_quan_ly, ho_ten, ngay_sinh, cccd, so_dien_thoai, email, dia_chi, ngay_tao, trang_thai) VALUES
  ('KH003', 'CN_DN', 'Tran Gia Chi', '1991-02-14', '021991000003', '0902000003', 'chi.tran@example.com', 'Hai Chau, Da Nang', '2026-01-08 08:45:00', 'ACTIVE'),
  ('KH004', 'CN_DN', 'Pham Quoc Dung', '1988-11-02', '021988000004', '0902000004', 'dung.pham@example.com', 'Lien Chieu, Da Nang', '2026-01-09 13:20:00', 'ACTIVE');

INSERT INTO tai_khoan (so_tai_khoan, ma_khach_hang, ma_chi_nhanh_mo, loai_tai_khoan, so_du, ngay_mo, trang_thai) VALUES
  ('200000001', 'KH003', 'CN_DN', 'PAYMENT', 35000000, '2026-01-08', 'ACTIVE'),
  ('200000002', 'KH004', 'CN_DN', 'SAVINGS', 18000000, '2026-01-09', 'ACTIVE');

INSERT INTO giao_dich (ma_giao_dich, global_txn_id, so_tai_khoan_nguon, so_tai_khoan_dich, loai_giao_dich, so_tien, site_khoi_tao, site_nguon, site_dich, thoi_gian_giao_dich, noi_dung, trang_thai) VALUES
  ('GD_DN_001', NULL, NULL, '200000002', 'DEPOSIT', 3000000, 'DN', 'DN', 'DN', '2026-03-02 09:10:00', 'Nap tien tiet kiem DN', 'COMPLETED'),
  ('GD_DN_002', 'GTXN_20260317003', '200000001', '300000002', 'TRANSFER', 15000000, 'DN', 'DN', 'HCM', '2026-03-12 13:00:00', 'Chuyen tien DN sang HCM', 'COMPLETED'),
  ('GD_DN_003', NULL, '200000002', '200000001', 'TRANSFER', 1000000, 'DN', 'DN', 'DN', '2026-03-13 15:25:00', 'Chuyen noi bo DN', 'COMPLETED'),
  ('GD_DN_004', 'GTXN_20260317001', '100000001', '200000001', 'TRANSFER_IN_AUDIT', 7000000, 'DN', 'HN', 'DN', '2026-03-03 10:05:08', 'Audit giao dich lien site tu HN', 'COMPLETED'),
  ('GD_DN_005', NULL, '200000002', NULL, 'WITHDRAW', 1000000, 'DN', 'DN', 'DN', '2026-03-16 17:20:00', 'Rut tien mat DN', 'COMPLETED');

INSERT INTO nhat_ky_giao_dich_phan_tan (global_txn_id, loai_nghiep_vu, site_dieu_phoi, site_nguon, site_dich, trang_thai_toan_cuc, buoc_hien_tai, loi_cuoi, thoi_gian_tao, thoi_gian_cap_nhat) VALUES
  ('GTXN_20260317003', 'INTER_BRANCH_TRANSFER', 'DN', 'DN', 'HCM', 'COMMITTED', 'DONE', NULL, '2026-03-12 12:59:30', '2026-03-12 13:00:05');

ALTER TABLE khach_hang ADD CONSTRAINT ck_khach_hang_site_dn CHECK (ma_chi_nhanh_quan_ly = 'CN_DN');
ALTER TABLE tai_khoan ADD CONSTRAINT ck_tai_khoan_site_dn CHECK (ma_chi_nhanh_mo = 'CN_DN');
ALTER TABLE giao_dich ADD CONSTRAINT ck_giao_dich_site_dn CHECK (site_khoi_tao = 'DN');
ALTER TABLE nhat_ky_giao_dich_phan_tan ADD CONSTRAINT ck_nhat_ky_site_dn CHECK (site_dieu_phoi = 'DN');
