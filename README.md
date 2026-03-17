# BTL_CSDLPT

Do an mon Co So Du Lieu Phan Tan - de tai he thong quan ly ngan hang phan tan.

## Trang thai hien tai

- Phase 01 da co:
  - global schema
  - architecture foundation
  - UI shell dep hon muc demo co ban
  - backend skeleton voi health endpoint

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

## Docker skeleton

- Da co `docker-compose.yml` voi 3 PostgreSQL site `HN`, `DN`, `HCM` va 1 app service.
- Phase 01 moi tao khung ha tang; script init schema, seed data va FDW se vao Phase 02.

```bash
cd C:\Projects\MyProject\BTL_CSDLPT
docker compose up
```

- Ports du kien: `3000` cho app, `5433` `5434` `5435` cho 3 site Postgres.

## Tai lieu

- `docs/global-schema.md`
- `docs/architecture.md`
- `docs/design-guidelines.md`
- `docs/tech-stack.md`
