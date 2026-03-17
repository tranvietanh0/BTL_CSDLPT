# Tech Stack De Xuat

## Lua chon da chot

- Kien truc: `3 site that bang Docker + PostgreSQL`
- Ung dung: `web app don gian`
- Huong trien khai: `phan tan that o tang CSDL`, `2PC mo phong o tang ung dung`

## Thanh phan chinh

### 1. Database
- `PostgreSQL 16+`
- `postgres_fdw` de truy van lien site
- 3 database instance tuong ung 3 chi nhanh: `hn`, `dn`, `hcm`

### 2. Ha tang mo phong
- `Docker`
- `Docker Compose`

### 3. Backend
- `Node.js`
- `Express.js`
- `pg` de ket noi PostgreSQL

### 4. Frontend
- `HTML/CSS/JavaScript` hoac giao dien server-rendered don gian
- Muc tieu: de demo, de thao tac, khong uu tien UI phuc tap

## Vi sao chon stack nay

- Dung sat yeu cau de bai: toi thieu 3 site, truy van phan tan, giao dich lien chi nhanh.
- PostgreSQL ho tro `postgres_fdw`, de minh hoa truy van du lieu nam o site khac.
- Docker giup dong goi moi truong chay, de nop va demo tren may khac.
- Web app don gian giu scope vua du, tap trung vao CSDL phan tan thay vi mat thoi gian vao UI.
- 2PC se duoc mo phong o tang ung dung de de kiem soat va de giai thich khi bao ve.

## Pham vi ky thuat du kien

- `ChiNhanh`: nhan ban tai moi site
- `KhachHang`, `TaiKhoan`, `GiaoDich`: phan manh ngang theo chi nhanh
- Co it nhat 1 giao dich chuyen tien lien chi nhanh co `prepare`, `commit`, `rollback`
- Co it nhat 5 truy van phan tan tren toan he thong
- Co kich ban loi site/network o muc demo

## Khong chon

- `MySQL + XA`: hoc thuat tot o phan XA, nhung tang do kho cau hinh va rui ro deadline.
- `1 backend + 1 DB`: nhanh hon, nhung khong du thuyet phuc neu can lam dung chat CSDL phan tan.
