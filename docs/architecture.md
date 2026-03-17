# Architecture

## Muc tieu kien truc

- Dap ung dung checklist de bai, khong them thanh phan phu.
- Co 3 site that bang Docker de minh hoa CSDL phan tan ro rang.
- Co web app dep hon muc demo co ban, nhung UI van phuc vu bai toan hoc thuat.

## Thanh phan he thong

### 1. Frontend
- Static web UI duoc backend serve.
- Phase 01 moi dung de xem tong quan site va huong kien truc UI.
- Phase 02-03 se them man hinh query phan tan, transfer va log giao dich.

### 2. Backend coordinator
- `Node.js + Express`
- Giu config 3 site va route API shell o Phase 01.
- Phase 02-03 se them tong hop report, ket noi site that va dieu phoi transfer lien chi nhanh.
- Phase 01 moi dung shell va health endpoint; query phan tan, seed data va transfer lien chi nhanh se vao Phase 02-03.

### 3. Database sites
- `PostgreSQL` cho `HN`, `DN`, `HCM`
- Moi site co schema giong nhau, chi chua fragment cua minh va bang `ChiNhanh` duoc replicate.
- `postgres_fdw` du kien duoc cau hinh o Phase 02 de doc du lieu remote phuc vu query phan tan.

## Luong du lieu cap cao

```text
Browser
  -> Express app / API
      -> HN Postgres
      -> DN Postgres
      -> HCM Postgres

Distributed query: API -> local site / FDW -> aggregate -> UI
Inter-branch transfer: API -> coordinator log -> prepare both sites -> commit or abort
```

Hai flow tren la muc tieu cua Phase 02-03; Phase 01 chi khoa scope va tao shell cho he thong.

## Data ownership

- `ChiNhanh`: replicate tai ca 3 site
- `KhachHang`: home-site theo chi nhanh quan ly
- `TaiKhoan`: home-site theo chi nhanh mo tai khoan
- `GiaoDich`: dat tai site khoi tao, co them metadata `SiteNguon`, `SiteDich`
- `NhatKyGiaoDichPhanTan`: dat cung app/coordinator database o phase sau de de phuc hoi va truy vet

## Scope nghiep vu da khoa

- Quan ly chi nhanh
- Quan ly khach hang
- Quan ly tai khoan
- Gui tien, rut tien
- Chuyen tien cung chi nhanh
- Chuyen tien khac chi nhanh
- Tra cuu so du
- Tra cuu lich su giao dich
- Thong ke toan he thong

## Repo skeleton sau Phase 01

```text
backend/
  src/
    app.js
    server.js
    config/sites.js
  test/
frontend/
  index.html
  app.js
  styles.css
docs/
  architecture.md
  design-guidelines.md
  global-schema.md
plans/
```

## Phase 01 artifacts

- `backend/src/config/sites.js`: site metadata cho Ha Noi, Da Nang, HCM, plus danh sach `replicatedTables` va `fragmentedTables` ma health API dong goi cho frontend.
- `backend/src/app.js`: express coordinator serve static frontend, expose `/api/health` tra ve phase `phase-01-scope-kien-truc`, docker flag va implementationFocus de document lai tien do.
- `frontend/app.js`: fetch `/api/health`, khai thac `sites` va table list de hien thi statistic, va bao gom fallback loi voi `role="alert"`.
- `frontend/styles.css`: tokens, gradients, typography tu design-guidelines, narrative motion/contrast, layout grid 12 cot va responsive.
- `docker-compose.yml`: image `node:24-alpine` cho coordinator, 3 `postgres:16-alpine` site tren port 5433/5434/5435 voi healthcheck `pg_isready`.

## Trade-off da chot

- Khong microservices: app duy nhat la du cho do an.
- Khong auth phuc tap: tranh loang muc tieu.
- UI dep co chu dich, nhung khong can dashboard enterprise day du.
- 2PC native xuyen FDW khong theo; coordinator app-level trung thuc va de demo hon.
