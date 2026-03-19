# Tóm tắt codebase

## Mục tiêu

Tài liệu này tóm tắt ngắn gọn cấu trúc codebase hiện tại để cả nhóm dễ đọc, dễ demo và dễ nộp bài.

## Tổng quan thư mục

```text
backend/   API, điều phối truy vấn phân tán, chuyển tiền liên chi nhánh, test
frontend/  Giao diện demo web
sql/       Schema, seed data, FDW, 5 truy vấn phân tán
scripts/   Script reset dữ liệu, apply FDW, verify truy vấn
docs/      Tài liệu kỹ thuật, runbook, demo script, outline báo cáo
plans/     Kế hoạch triển khai theo phase
```

## Backend

- `backend/src/app.js`: khởi tạo Express, gắn các route API, trả health check.
- `backend/src/config/sites.js`: cấu hình 3 site `HN`, `DN`, `HCM`.
- `backend/src/db/site-clients.js`: tạo `pg.Pool`, ping site, đóng pool khi test xong.
- `backend/src/routes/accounts.js`: API lấy danh sách chi nhánh và tài khoản theo site.
- `backend/src/routes/reports.js`: API bọc 5 truy vấn phân tán.
- `backend/src/routes/transfers.js`: API chuyển tiền và đọc log giao dịch phân tán.
- `backend/src/services/distributed-query-service.js`: chạy file SQL truy vấn phân tán.
- `backend/src/services/transaction-log-service.js`: gom log liên site qua FDW.
- `backend/src/services/transfer-coordinator.js`: điều phối chuyển tiền liên chi nhánh theo trạng thái `INIT -> PREPARED -> COMMITTED/ABORTED`.

## Frontend

- `frontend/index.html`: bố cục dashboard, report, tài khoản, form chuyển tiền, log.
- `frontend/app.js`: gọi API, render bảng kết quả, submit transfer, hiển thị feedback.
- `frontend/styles.css`: token màu sắc, layout, responsive, focus state.

## SQL và dữ liệu

- `sql/init/01-schema.sql`: schema chung cho cả 3 site.
- `sql/init/02-seed-hn.sql`, `03-seed-dn.sql`, `04-seed-hcm.sql`: dữ liệu mẫu theo từng site.
- `sql/fdw/*.sql`: cấu hình `postgres_fdw` để mỗi site đọc được 2 site còn lại.
- `sql/queries/q1...q5.sql`: 5 truy vấn phân tán dùng để demo và bảo vệ.

## Test

- `backend/test/health.test.js`: kiểm tra health endpoint và metadata site.
- `backend/test/phase-02-db.test.js`: kiểm tra schema, FDW, truy vấn phân tán, check constraint phân mảnh.
- `backend/test/phase-03-api.test.js`: kiểm tra API report, API tài khoản, transfer thành công và transfer bị hủy.

## Điểm mạnh hiện tại

- Có đủ 3 site thật bằng Docker.
- Có phân mảnh ngang, bản sao bảng `chi_nhanh`, truy vấn phân tán và giao dịch liên chi nhánh.
- Có UI demo đủ rõ để trình bày trên lớp.
- Có test chạy lại được để tự kiểm chứng trước khi nộp.

## Hạn chế có chủ đích

- Không làm microservices.
- Không làm auth.
- Không claim 2PC native xuyên FDW.
- Tập trung vào giá trị học thuật của môn CSDL phân tán.
