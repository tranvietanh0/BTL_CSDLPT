INSERT INTO chi_nhanh (ma_chi_nhanh, ten_chi_nhanh, thanh_pho, khu_vuc, dia_chi, trang_thai) VALUES
  ('CN_HN', 'Chi nhanh Ha Noi', 'Ha Noi', 'Mien Bac', '12 Tran Hung Dao, Ha Noi', 'ACTIVE'),
  ('CN_DN', 'Chi nhanh Da Nang', 'Da Nang', 'Mien Trung', '25 Bach Dang, Da Nang', 'ACTIVE'),
  ('CN_HCM', 'Chi nhanh Ho Chi Minh', 'Ho Chi Minh', 'Mien Nam', '88 Nguyen Hue, Ho Chi Minh', 'ACTIVE');

INSERT INTO khach_hang (ma_khach_hang, ma_chi_nhanh_quan_ly, ho_ten, ngay_sinh, cccd, so_dien_thoai, email, dia_chi, ngay_tao, trang_thai) VALUES
  ('KH001', 'CN_HN', 'Nguyen Minh An', '1993-04-12', '011993000001', '0901000001', 'an.nguyen@example.com', 'Cau Giay, Ha Noi', '2026-01-05 09:00:00', 'ACTIVE'),
  ('KH002', 'CN_HN', 'Le Thu Binh', '1995-09-21', '011995000002', '0901000002', 'binh.le@example.com', 'Dong Da, Ha Noi', '2026-01-07 10:15:00', 'ACTIVE');

INSERT INTO tai_khoan (so_tai_khoan, ma_khach_hang, ma_chi_nhanh_mo, loai_tai_khoan, so_du, ngay_mo, trang_thai) VALUES
  ('100000001', 'KH001', 'CN_HN', 'SAVINGS', 50000000, '2026-01-05', 'ACTIVE'),
  ('100000002', 'KH002', 'CN_HN', 'PAYMENT', 25000000, '2026-01-07', 'ACTIVE');

INSERT INTO giao_dich (ma_giao_dich, global_txn_id, so_tai_khoan_nguon, so_tai_khoan_dich, loai_giao_dich, so_tien, site_khoi_tao, site_nguon, site_dich, thoi_gian_giao_dich, noi_dung, trang_thai) VALUES
  ('GD_HN_001', NULL, NULL, '100000001', 'DEPOSIT', 5000000, 'HN', 'HN', 'HN', '2026-03-01 08:30:00', 'Nap tien tai quay HN', 'COMPLETED'),
  ('GD_HN_002', 'GTXN_20260317001', '100000001', '200000001', 'TRANSFER', 7000000, 'HN', 'HN', 'DN', '2026-03-03 10:05:00', 'Chuyen tien HN sang DN', 'COMPLETED'),
  ('GD_HN_003', 'GTXN_20260317002', '100000002', '300000001', 'TRANSFER', 12000000, 'HN', 'HN', 'HCM', '2026-03-05 14:20:00', 'Chuyen tien HN sang HCM', 'COMPLETED'),
  ('GD_HN_004', NULL, '100000002', NULL, 'WITHDRAW', 2000000, 'HN', 'HN', 'HN', '2026-03-08 11:10:00', 'Rut tien mat tai HN', 'COMPLETED'),
  ('GD_HN_005', NULL, '100000001', '100000002', 'TRANSFER', 3500000, 'HN', 'HN', 'HN', '2026-03-10 16:45:00', 'Chuyen noi bo HN', 'COMPLETED'),
  ('GD_HN_006', 'GTXN_20260317004', '300000001', '100000001', 'TRANSFER_IN_AUDIT', 9000000, 'HN', 'HCM', 'HN', '2026-03-18 09:40:00', 'Audit giao dich lien site tu HCM', 'COMPLETED');

INSERT INTO nhat_ky_giao_dich_phan_tan (global_txn_id, loai_nghiep_vu, site_dieu_phoi, site_nguon, site_dich, trang_thai_toan_cuc, buoc_hien_tai, loi_cuoi, thoi_gian_tao, thoi_gian_cap_nhat) VALUES
  ('GTXN_20260317001', 'INTER_BRANCH_TRANSFER', 'HN', 'HN', 'DN', 'COMMITTED', 'DONE', NULL, '2026-03-03 10:04:40', '2026-03-03 10:05:05'),
  ('GTXN_20260317002', 'INTER_BRANCH_TRANSFER', 'HN', 'HN', 'HCM', 'COMMITTED', 'DONE', NULL, '2026-03-05 14:19:30', '2026-03-05 14:20:03');

ALTER TABLE khach_hang ADD CONSTRAINT ck_khach_hang_site_hn CHECK (ma_chi_nhanh_quan_ly = 'CN_HN');
ALTER TABLE tai_khoan ADD CONSTRAINT ck_tai_khoan_site_hn CHECK (ma_chi_nhanh_mo = 'CN_HN');
ALTER TABLE giao_dich ADD CONSTRAINT ck_giao_dich_site_hn CHECK (site_khoi_tao = 'HN');
ALTER TABLE nhat_ky_giao_dich_phan_tan ADD CONSTRAINT ck_nhat_ky_site_hn CHECK (site_dieu_phoi = 'HN');
