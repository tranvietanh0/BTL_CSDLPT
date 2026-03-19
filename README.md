# Bài tập lớn CSDL phân tán

## Mô tả

Đây là đồ án môn Cơ sở dữ liệu phân tán với đề tài **Hệ thống quản lý ngân hàng phân tán**.

Mục tiêu của dự án là mô phỏng một ngân hàng có 3 chi nhánh thật bằng Docker + PostgreSQL, hỗ trợ:
- phân mảnh và cấp phát dữ liệu,
- truy vấn phân tán qua `postgres_fdw`,
- giao dịch chuyển tiền liên chi nhánh,
- giao diện web để demo trên lớp.

## Trạng thái hiện tại

- Phase 01: đã hoàn thành phần scope và kiến trúc tổng thể.
- Phase 02: đã hoàn thành phần schema, seed data, FDW và 5 truy vấn phân tán.
- Phase 03: đã hoàn thành backend, frontend demo và flow chuyển tiền liên chi nhánh.
- Phase 04: `phase-04-bao-cao-va-ban-giao` đã được duyệt; tài liệu, runbook và checklist nộp bài đã hoàn tất, sẵn sàng bàn giao.

## Cấu trúc thư mục

```text
backend/   API, service, test
frontend/  Giao diện demo
sql/       Schema, seed, FDW, truy vấn
scripts/   Script reset, apply FDW, verify
docs/      Tài liệu kỹ thuật và tài liệu nộp bài
plans/     Kế hoạch triển khai theo phase
```

## Chạy nhanh bằng Docker

Lưu ý:
- Các lệnh trong tài liệu này dùng cho **môi trường demo cục bộ**.
- Tài khoản `postgres/postgres` chỉ dùng để trình diễn trên máy local, **không dùng cho môi trường thật**.
- Nếu chạy backend local thì vẫn phải có 3 DB containers đang chạy sẵn.
- Khi chạy `reset-db`, container app sẽ tự build frontend React trước khi khởi động để tránh lỗi thiếu `frontend/dist` trên máy mới.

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
- HN DB: `localhost:5433`
- ĐN DB: `localhost:5434`
- HCM DB: `localhost:5435`

Tài khoản mặc định của PostgreSQL:
- User: `postgres`
- Password: `postgres`

## Chạy backend local

```powershell
cd C:\Projects\MyProject\BTL_CSDLPT\backend
npm install
npm run check
npm run test:all
npm start
```

Điều kiện trước khi chạy local:
- đã chạy `scripts/reset-db.ps1` hoặc `scripts/reset-db.sh`,
- 3 PostgreSQL site vẫn đang sống,
- cổng `5433`, `5434`, `5435` không bị ứng dụng khác chiếm.

## API chính

- `GET /api/health`: trạng thái hệ thống và 3 site.
- `GET /api/branches`: danh sách chi nhánh.
- `GET /api/customers?site=hn|dn|hcm`: danh sách khách hàng theo site.
- `GET /api/accounts?site=hn|dn|hcm`: danh sách tài khoản theo site.
- `GET /api/transactions?site=hn|dn|hcm&accountNumber=...`: lịch sử giao dịch theo site/tài khoản.
- `GET /api/reports/q1` ... `GET /api/reports/q5`: 5 truy vấn phân tán.
- `POST /api/deposits`: gửi tiền.
- `POST /api/withdrawals`: rút tiền.
- `POST /api/local-transfers`: chuyển tiền cùng chi nhánh.
- `POST /api/transfers`: chuyển tiền liên chi nhánh.
- `GET /api/logs`: log giao dịch phân tán.

## Kiểm thử

```powershell
cd C:\Projects\MyProject\BTL_CSDLPT\backend
npm run check
npm run test
npm run test:db
npm run test:phase3
npm run test:all
```

## Dữ liệu demo gợi ý

### Chuyển tiền thành công

- Site nguồn: `HN`
- Tài khoản nguồn: `100000001`
- Site đích: `DN`
- Tài khoản đích: `200000001`
- Số tiền: `1500000`

### Chuyển tiền thất bại

- Site nguồn: `DN`
- Tài khoản nguồn: `200000002`
- Site đích: `HCM`
- Tài khoản đích: `300000002`
- Số tiền: `999999999`

## Tài liệu chính

- `docs/de-tai-1-ngan-hang-phan-tan-hoan-chinh.md` ← tài liệu tổng hợp chính, dùng để nộp/đọc/bảo vệ

## Xem thêm

- Các file còn lại trong `docs/` là tài liệu bổ trợ, nhưng nếu cần đọc một file duy nhất thì dùng `docs/de-tai-1-ngan-hang-phan-tan-hoan-chinh.md`.

## Ghi chú quan trọng

- Dự án **không** cố gắng làm microservices hay 2PC native hoàn chỉnh.
- Hướng tiếp cận được chọn là **thực dụng, đúng tinh thần môn học, dễ demo, dễ bảo vệ**.
- Giao dịch liên chi nhánh dùng **coordinator ở tầng ứng dụng** để mô phỏng quy trình phân tán một cách trung thực.
