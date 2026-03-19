# Phase 02 - CSDL phan tan va du lieu mau

## Context links
- `docs/tech-stack.md`
- `plans/he-thong-quan-ly-ngan-hang-phan-tan/research/260317-bao-cao-phan-manh-va-nhan-ban-du-lieu-ngan-hang.md`
- `plans/distributed-banking-system/research/260317-tech-stack-he-thong-quan-ly-ngan-hang-phan-tan.md`

## Overview
- Date: `2026-03-17`
- Priority: `P0`
- Status: `Completed`
- Completed at: `2026-03-18 16:17:05+07:00`

## Key Insights
- Diem mon hoc nam o phan minh hoa fragmentation, allocation, replication va query lien site that.
- 3 PostgreSQL containers la du de dat tieu chi toi thieu 3 site; them site thu 4 chi lam tang do kho.
- Dataset phai du nho de de kiem soat, du lon de 5 query phan tan cho ket qua co y nghia.

## Requirements
- Tao `docker-compose.yml` chay duoc 3 DB site `hn`, `dn`, `hcm`.
- Tao scripts SQL init schema local cho tung site, scripts FDW, scripts seed data va script reset.
- Dinh nghia fragmentation:
  - `ChiNhanh`: replicate day du tai 3 site.
  - `KhachHang`: phan manh ngang theo `MaChiNhanhQuanLy`.
  - `TaiKhoan`: phan manh ngang theo `MaChiNhanhMo`.
  - `GiaoDich`: phan manh ngang theo site khoi tao giao dich.
- Co it nhat 5 truy van phan tan duoc viet san va co expected output.

## Architecture
- Moi site la 1 PostgreSQL instance, 1 database rieng, 1 schema nghiep vu giong nhau.
- Moi site tao `postgres_fdw` server toi 2 site con lai, import foreign tables can doc.
- Query tong hop dat trong `views` hoac `sql/queries/*.sql` de de demo va de nop.
- Seed data can bao gom ca local transfer va inter-site transfer de query co du lieu that.

## Related code files
- `docker-compose.yml`
- `.env.example`
- `sql/init/01-schema.sql`
- `sql/init/02-seed-hn.sql`
- `sql/init/03-seed-dn.sql`
- `sql/init/04-seed-hcm.sql`
- `sql/fdw/hn-fdw.sql`
- `sql/fdw/dn-fdw.sql`
- `sql/fdw/hcm-fdw.sql`
- `sql/queries/q1-tong-so-du-toan-he-thong.sql`
- `sql/queries/q2-khach-hang-giao-dich-khac-site.sql`
- `sql/queries/q3-top-tai-khoan-giao-dich-nhieu.sql`
- `sql/queries/q4-giao-dich-vuot-nguong-khac-site.sql`
- `sql/queries/q5-doi-soat-lien-site.sql`
- `scripts/reset-db.sh`

## Implementation Steps
1. Tao compose va bien moi truong cho 3 site.
2. Viet schema chung va seed data theo home-site ownership.
3. Cau hinh FDW ket noi cheo giua cac site.
4. Tao 5 query phan tan, kiem tra output bang dataset mau.
5. Viet tai lieu giai thich phan manh, cap phat, va replica cho bao cao.

## Todo list
- [x] Tao scripts init va seed cho 3 site.
- [x] Tao scripts FDW cho tung site.
- [x] Chot 5 query phan tan kem output mong doi.
- [x] Tao script reset/deploy de demo nhanh.
- [x] Soan bang mo ta fragmentation/allocation trong docs.

## Success Criteria
- `docker compose up` tao duoc 3 site on dinh.
- Co the chay 5 query phan tan va tra ve ket qua co nghia.
- Giai thich duoc ro bang nao local, bang nao remote, bang nao replicate.

## Risk Assessment
- FDW co the phat sinh loi ket noi/cap quyen; can script hoa toan bo thay vi thao tac tay.
- Dataset qua it se lam 5 query khong thuyet phuc; dataset qua nhieu se kho debug.

## Security Considerations
- Mat khau DB chi de trong `.env`, repo commit `.env.example`.
- User FDW chi cap quyen can thiet, tranh dung superuser cho luong demo thong thuong.
- Seed data dung du lieu gia lap, khong dung thong tin that.

## Next steps
- Phase nay da duoc user approve luc `2026-03-18 16:17:05+07:00`.
- Chuyen sang Phase 03 de boc 5 query va flow chuyen tien vao backend/frontend demo.
