CREATE TABLE IF NOT EXISTS chi_nhanh (
  ma_chi_nhanh TEXT PRIMARY KEY,
  ten_chi_nhanh TEXT NOT NULL,
  thanh_pho TEXT NOT NULL,
  khu_vuc TEXT NOT NULL,
  dia_chi TEXT NOT NULL,
  trang_thai TEXT NOT NULL CHECK (trang_thai IN ('ACTIVE', 'INACTIVE'))
);

CREATE TABLE IF NOT EXISTS khach_hang (
  ma_khach_hang TEXT PRIMARY KEY,
  ma_chi_nhanh_quan_ly TEXT NOT NULL REFERENCES chi_nhanh(ma_chi_nhanh),
  ho_ten TEXT NOT NULL,
  ngay_sinh DATE NOT NULL,
  cccd TEXT NOT NULL UNIQUE,
  so_dien_thoai TEXT NOT NULL,
  email TEXT NOT NULL,
  dia_chi TEXT NOT NULL,
  ngay_tao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  trang_thai TEXT NOT NULL CHECK (trang_thai IN ('ACTIVE', 'LOCKED'))
);

CREATE TABLE IF NOT EXISTS tai_khoan (
  so_tai_khoan TEXT PRIMARY KEY,
  ma_khach_hang TEXT NOT NULL REFERENCES khach_hang(ma_khach_hang),
  ma_chi_nhanh_mo TEXT NOT NULL REFERENCES chi_nhanh(ma_chi_nhanh),
  loai_tai_khoan TEXT NOT NULL CHECK (loai_tai_khoan IN ('SAVINGS', 'PAYMENT')),
  so_du NUMERIC(18, 2) NOT NULL CHECK (so_du >= 0),
  ngay_mo DATE NOT NULL,
  trang_thai TEXT NOT NULL CHECK (trang_thai IN ('ACTIVE', 'DORMANT', 'LOCKED'))
);

CREATE TABLE IF NOT EXISTS giao_dich (
  ma_giao_dich TEXT PRIMARY KEY,
  global_txn_id TEXT,
  so_tai_khoan_nguon TEXT,
  so_tai_khoan_dich TEXT,
  loai_giao_dich TEXT NOT NULL CHECK (loai_giao_dich IN ('DEPOSIT', 'WITHDRAW', 'TRANSFER', 'TRANSFER_IN_AUDIT')),
  so_tien NUMERIC(18, 2) NOT NULL CHECK (so_tien > 0),
  site_khoi_tao TEXT NOT NULL,
  site_nguon TEXT NOT NULL,
  site_dich TEXT NOT NULL,
  thoi_gian_giao_dich TIMESTAMP NOT NULL,
  noi_dung TEXT NOT NULL,
  trang_thai TEXT NOT NULL CHECK (trang_thai IN ('COMPLETED', 'PENDING', 'ABORTED'))
);

CREATE TABLE IF NOT EXISTS nhat_ky_giao_dich_phan_tan (
  global_txn_id TEXT PRIMARY KEY,
  loai_nghiep_vu TEXT NOT NULL,
  site_dieu_phoi TEXT NOT NULL,
  site_nguon TEXT NOT NULL,
  site_dich TEXT NOT NULL,
  trang_thai_toan_cuc TEXT NOT NULL CHECK (trang_thai_toan_cuc IN ('INIT', 'PREPARED', 'COMMITTED', 'ABORTED')),
  buoc_hien_tai TEXT NOT NULL,
  loi_cuoi TEXT,
  thoi_gian_tao TIMESTAMP NOT NULL,
  thoi_gian_cap_nhat TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_khach_hang_branch ON khach_hang(ma_chi_nhanh_quan_ly);
CREATE INDEX IF NOT EXISTS idx_tai_khoan_branch ON tai_khoan(ma_chi_nhanh_mo);
CREATE INDEX IF NOT EXISTS idx_tai_khoan_customer ON tai_khoan(ma_khach_hang);
CREATE INDEX IF NOT EXISTS idx_giao_dich_global ON giao_dich(global_txn_id);
CREATE INDEX IF NOT EXISTS idx_giao_dich_timestamp ON giao_dich(thoi_gian_giao_dich);
CREATE INDEX IF NOT EXISTS idx_giao_dich_sites ON giao_dich(site_nguon, site_dich);
