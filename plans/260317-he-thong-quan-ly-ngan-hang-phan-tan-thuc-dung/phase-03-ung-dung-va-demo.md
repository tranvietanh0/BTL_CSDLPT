# Phase 03 - Ung dung demo va giao dich lien chi nhanh

## Context links
- `docs/tech-stack.md`
- `plans/he-thong-quan-ly-ngan-hang-phan-tan/research/260317-giao-dich-phan-tan.md`
- `plans/distributed-banking-system/research/260317-tech-stack-he-thong-quan-ly-ngan-hang-phan-tan.md`

## Overview
- Date: `2026-03-17`
- Priority: `P0`
- Status: `Completed`
- Completed at: `2026-03-18 18:34:35+07:00`

## Key Insights
- Web app chi can lam vai tro demo: nhap lieu nhanh, xem ket qua query, xem log giao dich.
- Giao dich lien chi nhanh nen co state machine `INIT -> PREPARED -> COMMITTED/ABORTED` de dung chat de bai.
- Khong dung auth, websocket, queue, caching vi khong can cho muc tieu bao ve do an.

## Requirements
- Backend co API toi thieu cho: danh sach chi nhanh, danh sach tai khoan, 5 truy van phan tan, chuyen tien lien chi nhanh, xem log giao dich.
- Frontend co cac man hinh/trang: dashboard tong quan, query phan tan, form chuyen tien, bang log giao dich.
- Co it nhat 1 kich ban giao dich thanh cong va 1 kich ban abort/rollback.
- Co demo dong thoi co ban: 2 yeu cau chuyen tien tranh chap cung tai khoan va cach xu ly lock/retry.

## Architecture
- `Node.js + Express` la 1 backend duy nhat, giu config 3 site va connection pools rieng.
- Chuyen tien lien chi nhanh dung app-level coordinator:
  - tao `global_txn_id`
  - validate + lock 2 tai khoan theo thu tu co dinh
  - ghi transaction log va pending records
  - neu moi site deu `PREPARED` thi moi `COMMIT`
  - neu co loi/timeout thi `ABORT` + rollback
- Frontend co the la server-rendered hoac static HTML/JS goi API; uu tien don gian, de quay demo.

## Related code files
- `backend/src/server.js`
- `backend/src/routes/accounts.js`
- `backend/src/routes/reports.js`
- `backend/src/routes/transfers.js`
- `backend/src/services/distributed-query-service.js`
- `backend/src/services/transfer-coordinator.js`
- `backend/src/services/transaction-log-service.js`
- `backend/src/db/site-clients.js`
- `frontend/index.html`
- `frontend/app.js`
- `frontend/styles.css`

## Implementation Steps
1. Tao backend skeleton, config DB va health check 3 site.
2. Boc 5 query phan tan thanh API de frontend goi.
3. Implement flow chuyen tien lien chi nhanh voi log va rollback ro rang.
4. Tao frontend demo toi gian cho query, transfer, log.
5. Viet script demo 3 tinh huong: thanh cong, abort, doi soat/log sau loi.

## Todo list
- [x] Tao API cho 5 query phan tan.
- [x] Tao API chuyen tien lien chi nhanh.
- [x] Tao bang/log giao dich toan cuc.
- [x] Tao man hinh demo toi gian.
- [x] Tao kich ban demo deadlock/lock order/retry o muc co ban.

## Success Criteria
- Co 1 demo end-to-end chay tu giao dien.
- 5 query hien duoc ket qua toan he thong.
- Chuyen tien lien chi nhanh co log day du, rollback duoc khi co loi.
- Giai thich duoc vi sao day la giao dich phan tan thuc dung, khong over-claim 2PC native.

## Risk Assessment
- Rui ro lon nhat la co gang lam giao dien dep hoac nghiep vu qua nhieu, lam loang noi dung mon hoc.
- Rui ro thu hai la implement transfer theo kieu 2 transaction roi noi tiep, khong co prepare log, dan den demo yeu.

## Security Considerations
- Validate so tien, tai khoan nguon/dich, idempotency key neu co.
- Khong expose stack trace/secret len UI.
- Dung parameterized queries, tranh SQL injection o cac API tra cuu va transfer.

## Approval
- Approved by user va dong phase vao: `2026-03-18 18:34:35+07:00`.

## Next steps
- Chuyen sang Phase 04 de viet README, bao cao, slide/demo checklist va chot repo nop bai.
