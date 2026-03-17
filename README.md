# BTL_CSDLPT

Do an mon Co So Du Lieu Phan Tan - de tai he thong quan ly ngan hang phan tan.

## Trang thai hien tai

- Phase 01 da co:
  - global schema
  - architecture foundation
  - UI shell dep hon muc demo co ban
  - backend skeleton voi health endpoint
- Phase 02 da them:
  - schema SQL cho 3 site
  - seed data phan tan
  - FDW scripts cho HN, DN, HCM
  - 5 truy van phan tan mau
  - script reset va verify DB

## Cau truc hien tai

```text
backend/
frontend/
docs/
plans/
```

## Chay nhanh

```bash
cd C:\Projects\MyProject\BTL_CSDLPT\backend
npm install
npm test
npm start
```

Mo `http://localhost:3000` de xem UI shell va `http://localhost:3000/api/health` de xem metadata phase 01.

## Khoi tao DB cho Phase 02

```bash
cd C:\Projects\MyProject\BTL_CSDLPT
bash scripts/reset-db.sh
bash scripts/verify-phase-02.sh
```

Windows PowerShell:

```powershell
cd C:\Projects\MyProject\BTL_CSDLPT
powershell -ExecutionPolicy Bypass -File .\scripts\reset-db.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\verify-phase-02.ps1
```

- `scripts/reset-db.sh`: reset volume, dung lai 3 site, apply FDW, start app
- `scripts/verify-phase-02.sh`: chay 5 truy van phan tan tren site HN
- Neu ban dang o PowerShell va khong co `bash`, dung ban `.ps1`

## Docker skeleton

- Da co `docker-compose.yml` voi 3 PostgreSQL site `HN`, `DN`, `HCM` va 1 app service.
- Phase 02 da them init schema, seed data va FDW scripts.
- Ban compose hien tai khoa gia tri local demo `postgres/postgres`, `bank_hn|dn|hcm`, port `3000/5433/5434/5435` de giam drift khi demo.

```bash
cd C:\Projects\MyProject\BTL_CSDLPT
docker compose up
```

- Ports du kien: `3000` cho app, `5433` `5434` `5435` cho 3 site Postgres.

## Tai lieu

- `docs/global-schema.md`
- `docs/fragmentation-allocation.md`
- `docs/architecture.md`
- `docs/design-guidelines.md`
- `docs/tech-stack.md`
