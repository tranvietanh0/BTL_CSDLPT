# Global Schema

## Muc tieu

- Co 1 luoc do toan cuc de giai thich trong bao cao va tu do suy ra phan manh, cap phat, truy van phan tan.
- Giu schema vua du cho de tai, khong nhan them bang phu khong tang gia tri hoc thuat.

## Thuc the chinh

### 1. ChiNhanh
- `MaChiNhanh` PK
- `TenChiNhanh`
- `ThanhPho`
- `KhuVuc`
- `DiaChi`
- `TrangThai`

### 2. KhachHang
- `MaKhachHang` PK
- `MaChiNhanhQuanLy` FK -> `ChiNhanh.MaChiNhanh`
- `HoTen`
- `NgaySinh`
- `CCCD`
- `SoDienThoai`
- `Email`
- `DiaChi`
- `NgayTao`
- `TrangThai`

### 3. TaiKhoan
- `SoTaiKhoan` PK
- `MaKhachHang` FK -> `KhachHang.MaKhachHang`
- `MaChiNhanhMo` FK -> `ChiNhanh.MaChiNhanh`
- `LoaiTaiKhoan`
- `SoDu`
- `NgayMo`
- `TrangThai`

### 4. GiaoDich
- `MaGiaoDich` PK
- `SoTaiKhoanNguon` FK logic -> `TaiKhoan.SoTaiKhoan`
- `SoTaiKhoanDich` FK logic -> `TaiKhoan.SoTaiKhoan`, nullable voi gui/rut
- `LoaiGiaoDich`
- `SoTien`
- `SiteKhoiTao`
- `SiteNguon`
- `SiteDich`
- `ThoiGianGiaoDich`
- `NoiDung`
- `TrangThai`

### 5. NhatKyGiaoDichPhanTan
- `GlobalTxnId` PK
- `LoaiNghiepVu`
- `SiteDieuPhoi`
- `SiteNguon`
- `SiteDich`
- `TrangThaiToanCuc`
- `BuocHienTai`
- `LoiCuoi`
- `ThoiGianTao`
- `ThoiGianCapNhat`

## Quan he logic

- `ChiNhanh 1 - n KhachHang`
- `ChiNhanh 1 - n TaiKhoan`
- `KhachHang 1 - n TaiKhoan`
- `TaiKhoan 1 - n GiaoDich` voi vai tro nguon hoac dich
- `NhatKyGiaoDichPhanTan` theo doi transfer lien chi nhanh va phuc hoi

## ERD toi gian

```text
ChiNhanh
  |
  +--< KhachHang
  |      |
  |      +--< TaiKhoan >--< GiaoDich >-- TaiKhoan
  |
  +--< TaiKhoan

NhatKyGiaoDichPhanTan
  |
  +-- theo doi GiaoDich lien chi nhanh bang GlobalTxnId
```

## Phan manh va cap phat

### Bang replicate
- `ChiNhanh`: sao chep day du tren `HN`, `DN`, `HCM`

### Bang phan manh ngang
- `KhachHang`: theo `MaChiNhanhQuanLy`
- `TaiKhoan`: theo `MaChiNhanhMo`
- `GiaoDich`: theo `SiteKhoiTao`
- `NhatKyGiaoDichPhanTan`: dat cung app/coordinator database trong phase sau

## Mapping site ownership

| Site | Nhan phan manh chinh | Vai tro |
|---|---|---|
| `HN` | Khach hang/tai khoan/giao dich mien Bac | Home site Bac |
| `DN` | Khach hang/tai khoan/giao dich mien Trung | Home site Trung |
| `HCM` | Khach hang/tai khoan/giao dich mien Nam | Home site Nam |

## 5 truy van phan tan da chot

1. Tong so du theo chi nhanh toan he thong
2. Khach hang co giao dich phat sinh khac home-site
3. Top 10 tai khoan co tan suat giao dich cao nhat trong thang
4. Giao dich lien chi nhanh vuot nguong canh bao
5. Doi soat giao dich chuyen tien lien site theo `GlobalTxnId`

## 1 giao dich phan tan da chot

- Transfer lien chi nhanh: `INIT -> PREPARED -> COMMITTED/ABORTED`
- Khoa 2 tai khoan theo thu tu co dinh
- Co log de phuc hoi va giai thich rollback
- `NhatKyGiaoDichPhanTan` du kien dat cung app/coordinator database de tranh phan tan them metadata khong can thiet trong giai doan dau
