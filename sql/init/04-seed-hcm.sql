INSERT INTO chi_nhanh (ma_chi_nhanh, ten_chi_nhanh, thanh_pho, khu_vuc, dia_chi, trang_thai) VALUES
  ('CN_HN', 'Chi nhanh Ha Noi', 'Ha Noi', 'Mien Bac', '12 Tran Hung Dao, Ha Noi', 'ACTIVE'),
  ('CN_DN', 'Chi nhanh Da Nang', 'Da Nang', 'Mien Trung', '25 Bach Dang, Da Nang', 'ACTIVE'),
  ('CN_HCM', 'Chi nhanh Ho Chi Minh', 'Ho Chi Minh', 'Mien Nam', '88 Nguyen Hue, Ho Chi Minh', 'ACTIVE');

INSERT INTO khach_hang (ma_khach_hang, ma_chi_nhanh_quan_ly, ho_ten, ngay_sinh, cccd, so_dien_thoai, email, dia_chi, ngay_tao, trang_thai) VALUES
  ('KH005', 'CN_HCM', 'Vo Thanh Em', '1990-06-18', '031990000005', '0903000005', 'em.vo@example.com', 'Quan 1, Ho Chi Minh', '2026-01-11 09:50:00', 'ACTIVE'),
  ('KH006', 'CN_HCM', 'Hoang Gia Han', '1998-12-05', '031998000006', '0903000006', 'han.hoang@example.com', 'Thu Duc, Ho Chi Minh', '2026-01-12 14:10:00', 'ACTIVE');

INSERT INTO tai_khoan (so_tai_khoan, ma_khach_hang, ma_chi_nhanh_mo, loai_tai_khoan, so_du, ngay_mo, trang_thai) VALUES
  ('300000001', 'KH005', 'CN_HCM', 'PAYMENT', 70000000, '2026-01-11', 'ACTIVE'),
  ('300000002', 'KH006', 'CN_HCM', 'SAVINGS', 42000000, '2026-01-12', 'ACTIVE'),
  ('300000003', 'KH005', 'CN_HCM', 'SAVINGS', 12000000, '2026-01-15', 'ACTIVE');

INSERT INTO giao_dich (ma_giao_dich, global_txn_id, so_tai_khoan_nguon, so_tai_khoan_dich, loai_giao_dich, so_tien, site_khoi_tao, site_nguon, site_dich, thoi_gian_giao_dich, noi_dung, trang_thai) VALUES
  ('GD_HCM_001', NULL, NULL, '300000003', 'DEPOSIT', 8000000, 'HCM', 'HCM', 'HCM', '2026-03-04 08:20:00', 'Nap tien tiet kiem HCM', 'COMPLETED'),
  ('GD_HCM_002', 'GTXN_20260317002', '100000002', '300000001', 'TRANSFER_IN_AUDIT', 12000000, 'HCM', 'HN', 'HCM', '2026-03-05 14:20:06', 'Audit giao dich lien site tu HN', 'COMPLETED'),
  ('GD_HCM_003', 'GTXN_20260317003', '200000001', '300000002', 'TRANSFER_IN_AUDIT', 15000000, 'HCM', 'DN', 'HCM', '2026-03-12 13:00:07', 'Audit giao dich lien site tu DN', 'COMPLETED'),
  ('GD_HCM_004', 'GTXN_20260317004', '300000001', '100000001', 'TRANSFER', 9000000, 'HCM', 'HCM', 'HN', '2026-03-18 09:40:00', 'Chuyen tien HCM sang HN', 'COMPLETED'),
  ('GD_HCM_005', NULL, '300000002', '300000003', 'TRANSFER', 4000000, 'HCM', 'HCM', 'HCM', '2026-03-21 11:55:00', 'Chuyen noi bo HCM', 'COMPLETED');

INSERT INTO nhat_ky_giao_dich_phan_tan (global_txn_id, loai_nghiep_vu, site_dieu_phoi, site_nguon, site_dich, trang_thai_toan_cuc, buoc_hien_tai, loi_cuoi, thoi_gian_tao, thoi_gian_cap_nhat) VALUES
  ('GTXN_20260317004', 'INTER_BRANCH_TRANSFER', 'HCM', 'HCM', 'HN', 'COMMITTED', 'DONE', NULL, '2026-03-18 09:39:25', '2026-03-18 09:40:04');

ALTER TABLE khach_hang ADD CONSTRAINT ck_khach_hang_site_hcm CHECK (ma_chi_nhanh_quan_ly = 'CN_HCM');
ALTER TABLE tai_khoan ADD CONSTRAINT ck_tai_khoan_site_hcm CHECK (ma_chi_nhanh_mo = 'CN_HCM');
ALTER TABLE giao_dich ADD CONSTRAINT ck_giao_dich_site_hcm CHECK (site_khoi_tao = 'HCM');
ALTER TABLE nhat_ky_giao_dich_phan_tan ADD CONSTRAINT ck_nhat_ky_site_hcm CHECK (site_dieu_phoi = 'HCM');
