# Phase 01 - Scope va kien truc tong the

## Context links
- `docs/tech-stack.md`
- `plans/he-thong-quan-ly-ngan-hang-phan-tan/research/260317-bao-cao-phan-manh-va-nhan-ban-du-lieu-ngan-hang.md`
- `plans/he-thong-quan-ly-ngan-hang-phan-tan/research/260317-giao-dich-phan-tan.md`
- `plans/distributed-banking-system/research/260317-tech-stack-he-thong-quan-ly-ngan-hang-phan-tan.md`

## Overview
- Date: `2026-03-17`
- Priority: `P0`
- Status: `Completed`
- Completed at: `2026-03-17 22:39:26+07:00`

## Key Insights
- Scope de dat diem cao nhat la `3 site that + phan manh ro rang + query lien site + 1 giao dich lien chi nhanh`.
- `ChiNhanh` nen nhan ban day du; `KhachHang`, `TaiKhoan`, `GiaoDich` nen phan manh ngang theo chi nhanh de de giai thich.
- `postgres_fdw` rat hop cho query phan tan, nhung 2PC native qua FDW khong phai lua chon an toan cho do an; app-level coordinator thuc dung hon.
- Web app phai toi gian de tap trung vao CSDL phan tan thay vi UI.

## Requirements
- Xac dinh luoc do toan cuc cho toi thieu 4 bang: `ChiNhanh`, `KhachHang`, `TaiKhoan`, `GiaoDich`.
- Chot 3 site `HN`, `DN`, `HCM` va quy tac site ownership.
- Chot danh sach nghiep vu demo: tao khach hang/tai khoan, tra cuu, query tong hop, chuyen tien lien chi nhanh, xem log giao dich.
- Chot danh sach deliverables: source, database scripts, dataset, bao cao, huong dan chay, demo script, GitHub.

## Architecture
- Kien truc tong the: `1 web app + 3 PostgreSQL containers`.
- App dong vai tro `coordinator`: dinh tuyen query, goi local/remote DB, dieu phoi giao dich lien chi nhanh.
- Moi site co du lieu home-site cua minh va bang `ChiNhanh` duoc replicate.
- Query phan tan dung `postgres_fdw` de union/join du lieu lien site o muc database; flow chuyen tien dung app-level coordinator + transaction log.
- Khong them service thu 5 neu khong can; neu can log/running admin thi dat chung trong backend de giam scope.

## Related code files
- `docker-compose.yml`
- `backend/package.json`
- `backend/src/app.js`
- `backend/src/config/sites.js`
- `frontend/index.html`
- `docs/architecture.md`
- `README.md`

## Implementation Steps
1. Ve luoc do toan cuc va dinh nghia khoa chinh/khoa ngoai muc logic.
2. Chot quy tac phan manh, cap phat va du lieu nao duoc nhan ban.
3. Chot 5 truy van phan tan va 1 giao dich lien chi nhanh se demo.
4. Chot cau truc repo toi thieu cho backend, frontend, sql, scripts, docs.
5. Chot tieu chi danh gia thanh cong va script demo bao ve.

## Todo list
- [x] Hoan thien global schema va ERD toi gian.
- [x] Chot scope nghiep vu khong vuot qua de bai.
- [x] Chot danh sach file/folder se tao.
- [x] Viet tai lieu kien truc ngan cho ca nhom bam theo.

## Success Criteria
- Co 1 so do tong the de giai thich trong 2-3 phut.
- Co mapping ro bang nao nam o site nao, bang nao replicate.
- Co danh sach query/giao dich demo khop checklist de bai.

## Risk Assessment
- Rui ro lon nhat la mo rong nghiep vu qua nhieu lam tre Phase 02 va 03.
- Rui ro thu hai la schema khong phuc vu du 5 query phan tan va 1 giao dich lien site.

## Security Considerations
- Khong dua auth phuc tap vao scope; chi can input validation, secret qua `.env`, va khong commit mat khau that.
- Global transaction id va audit log phai truy vet duoc de tranh thao tac mo ho khi demo.

## Approval
- Approved by user va dong phase vao: `2026-03-17 22:39:26+07:00`.

## Next steps
- Chuyen sang Phase 02 de dung schema SQL, FDW, seed data, va scripts khoi tao 3 site.
