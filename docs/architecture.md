# Kiến trúc hệ thống

## Mục tiêu kiến trúc

- Bám đúng checklist của đề bài.
- Có 3 site thật để minh họa hệ CSDL phân tán.
- Có giao diện đủ đẹp để demo, nhưng không làm loãng trọng tâm học thuật.

## Thành phần chính

### 1. Frontend

- Web UI tĩnh được backend serve.
- Dùng để:
  - xem dashboard,
  - xem 5 truy vấn phân tán,
  - xem tài khoản theo site,
  - thực hiện chuyển tiền liên chi nhánh,
  - xem log giao dịch phân tán.

### 2. Backend coordinator

- Dùng `Node.js + Express`.
- Là đầu mối gọi truy vấn, điều phối chuyển tiền và trả dữ liệu cho frontend.
- Không tách microservice để tránh quá scope.

### 3. Database sites

- Có 3 PostgreSQL site:
  - `HN`
  - `ĐN`
  - `HCM`
- Mỗi site có schema giống nhau nhưng dữ liệu nghiệp vụ được phân mảnh theo site.
- `postgres_fdw` cho phép mỗi site đọc dữ liệu từ 2 site còn lại.

## Luồng dữ liệu mức cao

```text
Trình duyệt
  -> Express API
      -> HN PostgreSQL
      -> ĐN PostgreSQL
      -> HCM PostgreSQL
```

### Truy vấn phân tán

- Backend gọi query từ site HN.
- Site HN dùng FDW đọc dữ liệu remote từ ĐN và HCM.
- Kết quả được gom lại rồi trả về UI.

### Giao dịch liên chi nhánh

- Backend tạo `global_txn_id`.
- Khóa tài khoản nguồn và tài khoản đích.
- Ghi log `INIT`.
- Tạo record `PENDING` ở hai site.
- Chuyển sang `PREPARED`.
- Commit site đích, sau đó commit site nguồn.
- Cuối cùng ghi log `COMMITTED` hoặc `ABORTED`.

## Data ownership

- `chi_nhanh`: nhân bản ở cả 3 site.
- `khach_hang`: nằm ở site chi nhánh quản lý.
- `tai_khoan`: nằm ở site chi nhánh mở tài khoản.
- `giao_dich`: nằm ở site khởi tạo giao dịch.
- `nhat_ky_giao_dich_phan_tan`: hiện tại đặt ở source/coordinator site, sau đó gom qua FDW để hiển thị toàn hệ thống.

## Artifact chính theo codebase

- `backend/src/config/sites.js`: mô tả 3 site.
- `backend/src/db/site-clients.js`: tạo pool kết nối DB.
- `backend/src/services/distributed-query-service.js`: bọc 5 truy vấn phân tán.
- `backend/src/services/transaction-log-service.js`: gom log từ nhiều site.
- `backend/src/services/transfer-coordinator.js`: điều phối giao dịch liên chi nhánh.
- `frontend/app.js`: render dashboard, report, account explorer, transfer form, log.
- `docker-compose.yml`: dựng 3 PostgreSQL site và app.

## Trade-off đã chốt

- Không dùng auth.
- Không dùng queue, websocket, caching, CI/CD.
- Không over-claim là 2PC native hoàn chỉnh.
- Chọn giải pháp vừa đủ để đúng tinh thần môn học, dễ hiểu, dễ demo.
