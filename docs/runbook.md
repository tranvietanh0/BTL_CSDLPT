# Runbook vận hành và demo

## Mục tiêu

Runbook này dùng để khởi động lại hệ thống, xử lý lỗi thường gặp và chuẩn bị demo nhanh trên máy giảng viên hoặc máy nhóm.

## Khởi động nhanh

Lưu ý:
- Chỉ dùng runbook này cho môi trường demo cục bộ.
- `postgres/postgres` là tài khoản demo local, không dùng lại cho môi trường thật.
- `-ExecutionPolicy Bypass` chỉ dùng để chạy script cục bộ trên máy cá nhân/phòng lab.

Điều kiện trước khi chạy backend local:
- 3 DB containers phải đang chạy.
- Các cổng `5433`, `5434`, `5435` phải còn trống và map đúng.
- Nên reset dữ liệu trước khi demo để tránh lệch số dư so với kịch bản.

### PowerShell

```powershell
cd C:\Projects\MyProject\BTL_CSDLPT
powershell -ExecutionPolicy Bypass -File .\scripts\reset-db.ps1
```

### Git Bash

```bash
cd C:/Projects/MyProject/BTL_CSDLPT
bash scripts/reset-db.sh
```

Sau khi chạy xong:
- Web app: `http://localhost:3000`
- PostgreSQL HN: `localhost:5433`
- PostgreSQL ĐN: `localhost:5434`
- PostgreSQL HCM: `localhost:5435`

## Kiểm tra hệ thống đang sống

```powershell
docker compose ps
docker compose logs --tail=50 app
```

## Kiểm tra dữ liệu và truy vấn

### Verify toàn bộ truy vấn phân tán

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\verify-phase-02.ps1
```

### Test toàn bộ backend

```powershell
cd C:\Projects\MyProject\BTL_CSDLPT\backend
npm install
npm run check
npm run test:all
```

## Lỗi thường gặp

### 1. `ECONNREFUSED`

Nguyên nhân thường là DB container chưa chạy hoặc app chưa được recreate sau khi đổi cấu hình.

Cách xử lý:

```powershell
cd C:\Projects\MyProject\BTL_CSDLPT
powershell -ExecutionPolicy Bypass -File .\scripts\reset-db.ps1
```

### 2. Không thấy data trong DBeaver

- Kết nối đúng host/port/database.
- Mở `Schemas > public > Tables`.
- Nếu cần thì refresh connection.
- Nếu vừa chạy test DB xong, hãy reset lại vì test có thể dừng và xóa volume.

### 3. Form chuyển tiền báo lỗi

Kiểm tra lại:
- Site nguồn và site đích khác nhau.
- Tài khoản nguồn/dích tồn tại ở đúng site.
- Số tiền là số dương.
- Tài khoản nguồn đủ số dư.

## Dữ liệu demo khuyến nghị

### Transfer thành công

- Nguồn: `HN` / `100000001`
- Đích: `DN` / `200000001`
- Số tiền: `1500000`

### Transfer thất bại

- Nguồn: `DN` / `200000002`
- Đích: `HCM` / `300000002`
- Số tiền: `999999999`

## Trước khi demo trên lớp

1. Reset dữ liệu sạch.
2. Mở sẵn web app.
3. Mở sẵn DBeaver ở cả 3 site.
4. Chạy thử một lần `npm run test:all`.
5. Tắt các cửa sổ terminal/log không cần thiết.
