# Lược đồ toàn cục

## Mục tiêu

Lược đồ toàn cục mô tả toàn bộ các thực thể chính của hệ thống ngân hàng phân tán trước khi ánh xạ chúng xuống từng site cụ thể.

## Các bảng chính

### 1. `chi_nhanh`

- `ma_chi_nhanh`
- `ten_chi_nhanh`
- `thanh_pho`
- `khu_vuc`
- `dia_chi`
- `trang_thai`

### 2. `khach_hang`

- `ma_khach_hang`
- `ma_chi_nhanh_quan_ly`
- `ho_ten`
- `ngay_sinh`
- `cccd`
- `so_dien_thoai`
- `email`
- `dia_chi`
- `ngay_tao`
- `trang_thai`

### 3. `tai_khoan`

- `so_tai_khoan`
- `ma_khach_hang`
- `ma_chi_nhanh_mo`
- `loai_tai_khoan`
- `so_du`
- `ngay_mo`
- `trang_thai`

### 4. `giao_dich`

- `ma_giao_dich`
- `global_txn_id`
- `so_tai_khoan_nguon`
- `so_tai_khoan_dich`
- `loai_giao_dich`
- `so_tien`
- `site_khoi_tao`
- `site_nguon`
- `site_dich`
- `thoi_gian_giao_dich`
- `noi_dung`
- `trang_thai`

### 5. `nhat_ky_giao_dich_phan_tan`

- `global_txn_id`
- `loai_nghiep_vu`
- `site_dieu_phoi`
- `site_nguon`
- `site_dich`
- `trang_thai_toan_cuc`
- `buoc_hien_tai`
- `loi_cuoi`
- `thoi_gian_tao`
- `thoi_gian_cap_nhat`

## Quan hệ logic

- `chi_nhanh` 1 - n `khach_hang`
- `chi_nhanh` 1 - n `tai_khoan`
- `khach_hang` 1 - n `tai_khoan`
- `tai_khoan` tham gia vào `giao_dich` với vai trò nguồn hoặc đích
- `nhat_ky_giao_dich_phan_tan` theo dõi transaction liên site

## Ánh xạ sang site

- `chi_nhanh`: nhân bản ở cả 3 site.
- `khach_hang`: phân mảnh theo chi nhánh quản lý.
- `tai_khoan`: phân mảnh theo chi nhánh mở tài khoản.
- `giao_dich`: phân mảnh theo site khởi tạo.
- `nhat_ky_giao_dich_phan_tan`: ghi tại source/coordinator site.

## Tài liệu SQL liên quan

- Schema: `sql/init/01-schema.sql`
- Seed HN: `sql/init/02-seed-hn.sql`
- Seed ĐN: `sql/init/03-seed-dn.sql`
- Seed HCM: `sql/init/04-seed-hcm.sql`
- FDW: `sql/fdw/*.sql`
- Truy vấn: `sql/queries/q1...q5.sql`
