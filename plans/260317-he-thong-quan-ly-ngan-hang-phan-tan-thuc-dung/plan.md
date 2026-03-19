# Plan do an he thong quan ly ngan hang phan tan

## Overview
- Muc tieu: lam dung de bai mon CSDL phan tan voi `3 site that` bang Docker + PostgreSQL + web app don gian, khong over-engineer.
- Pham vi chot: backend co API co ban, frontend demo toi gian, `docker-compose`, `scripts/init SQL`, du lieu mau, tai lieu bao cao, huong dan chay va repo GitHub nop bai.
- Nguyen tac: uu tien noi dung hoc thuat bat buoc (`phan manh`, `cap phat`, `truy van phan tan`, `1 giao dich phan tan`) hon UI va ky thuat phu.

## Phase Status / Progress
| Phase | Ten phase | Status | Progress | File |
|---|---|---:|---:|---|
| 01 | Scope + kien truc tong the | Completed | 100% | [phase-01-scope-kien-truc.md](./phase-01-scope-kien-truc.md) |
| 02 | CSDL phan tan + du lieu mau | Completed | 100% | [phase-02-csdl-phan-tan.md](./phase-02-csdl-phan-tan.md) |
| 03 | Backend, frontend, demo giao dich | Completed | 100% | [phase-03-ung-dung-va-demo.md](./phase-03-ung-dung-va-demo.md) |
| 04 | Bao cao, huong dan chay, dong goi nop bai | Completed | 100% | [phase-04-bao-cao-va-ban-giao.md](./phase-04-bao-cao-va-ban-giao.md) |

- Overall progress: `100%` (4/4 phase completed)
- Last status update: `2026-03-19 12:13:04+07:00` - Phase 04 duoc user approve, chuyen sang `Completed`; toan bo plan da hoan thanh.

## Checklist coverage
| Hang muc de bai | Cach dap ung |
|---|---|
| Luoc do toan cuc | ERD + global schema + mapping site trong Phase 01 |
| Phan manh / cap phat | Horizontal fragmentation theo chi nhanh, `ChiNhanh` replica trong Phase 02 |
| Toi thieu 3 site | 3 PostgreSQL containers `hn`, `dn`, `hcm` trong Phase 02 |
| Toi thieu 5 truy van phan tan | 5 query demo qua `postgres_fdw` trong Phase 02 + 03 |
| Toi thieu 1 giao dich/dong thoi phan tan | Chuyen tien lien chi nhanh + prepare/commit/rollback app-level trong Phase 03 |
| Bao cao ro rang | Bao cao ky thuat + slide/demo script trong Phase 04 |
| Demo chuong trinh | Web app demo nghiep vu toi gian trong Phase 03 |
| Ma nguon + du lieu mau + huong dan chay | Cau truc repo, seed SQL, README trong Phase 02 + 04 |
| Nop GitHub | Don dep repo, huong dan demo, checklist nop bai trong Phase 04 |

## Trade-offs chinh
- Khong lam microservices, message broker, auth phuc tap, observability, CI/CD vi khong tang diem mon hoc tuong xung voi do kho.
- Khong co giai phap 2PC native xuyen FDW; chon coordinator app-level co durable log de dung ban chat va de demo on dinh.
- Frontend chi can form + bang + trang log; diem nhan nam o phan tan du lieu va giao dich lien site.

## Thu tu thuc hien de xuat
1. Chot schema toan cuc va quy tac phan manh.
2. Dung 3 site PostgreSQL + FDW + seed data.
3. Viet 5 truy van phan tan va 1 flow chuyen tien lien chi nhanh.
4. Boc ra web app demo toi gian.
5. Hoan thien bao cao, script demo, README, repo nop bai.
