# Bao cao nghien cuu: Tech stack cho do an he thong quan ly ngan hang phan tan

- Thoi gian nghien cuu: 2026-03-17
- Muc tieu: de lam, de demo, dung tinh than mon CSDL phan tan, hoan thanh duoc trong thoi gian sinh vien
- Pham vi so sanh: (A) PostgreSQL + Docker + web app don gian, (B) MySQL + Docker + desktop/web app, (C) mo phong logic phan tan trong 1 backend + 1 DB

## Ket luan nhanh

De xuat chon **phuong an A: PostgreSQL + Docker + web app don gian**.

Ly do: day la diem can bang tot nhat giua 4 yeu to quan trong nhat voi do an sinh vien: de dung Docker de tao 3 site, de demo phan manh/phan tan du lieu, de lam truy van lien site, va chi phi thoi gian thap hon ro so voi MySQL + XA. Phuong an C de nhat nhung yeu hoc thuat nhat, de bi danh gia la "gia lap" hon la CSDL phan tan thuc su.

Neu giang vien **bat buoc** xem trong tam la giao dich phan tan dung nghia 2PC/XA giua nhieu site, khi do B co diem hoc thuat cho phan giao dich cao hon A. Tuy nhien, voi muc tieu tong the "de lam + de demo + kip deadline", A van la lua chon an toan va hop ly nhat.

## Nhan dinh tong quan tung phuong an

### (A) PostgreSQL + Docker + web app don gian
- Manh o phan demo 3 site: moi site la 1 container PostgreSQL, them 1 container app/web va co the them 1 container "coordinator" neu can.
- Phu hop de trinh bay cac khai niem mon hoc: phan manh ngang theo chi nhanh, sao chep bang danh muc, truy van lien site qua `postgres_fdw`.
- PostgreSQL co `postgres_fdw` de truy cap bang o site khac, join/scan tu xa kha trong suot, rat hop de demo truy van phan tan [1].
- PostgreSQL co co che `PREPARE TRANSACTION` cho 2PC, nhung tai lieu chinh thuc noi `postgres_fdw` **khong ho tro prepare remote transaction cho two-phase commit** [2][3]. Nghia la giao dich phan tan dung nghia se phai tu dieu phoi o tang app hoac giam scope.
- Web app don gian (VD: React/Vue nhe hoac server-rendered) de demo hon desktop, de chia vai tro va de quay video.

### (B) MySQL + Docker + desktop/web app
- MySQL co `FEDERATED` de truy cap bang remote ma khong can replication/cluster [4].
- MySQL ho tro XA transaction cho InnoDB, dung tinh than giao dich phan tan hon tren ly thuyet [5].
- Tuy nhien, chinh tai lieu MySQL liet ke kha nhieu han che/canh bao cho XA: phu thuoc InnoDB, can than replication/binlog, nhieu rang buoc van hanh [6].
- `FEDERATED` khong bat mac dinh, phai enable rieng; bo cong cu va cach demo thuong kem "muot" hon PostgreSQL FDW.
- Neu chon desktop app, workload UI/deploy/demo tang len; neu chon web app thi thuc te lai quay ve cau truc giong A nhung DB kho hon.

### (C) Mo phong logic phan tan trong 1 backend + 1 DB
- Nhanh nhat de xong, de debug, it loi ha tang.
- Co the demo 3 chi nhanh logic, co bo dieu phoi, co log su kien, co "site" ao trong code.
- Nhung yeu nhat ve tinh than mon hoc vi khong co nhieu DB/site that, khong co truy van tu xa that, khong co bai toan dong bo/nhat quan giua cac site that.
- Rat hop neu mon hoc uu tien phan mem ung dung hon la CSDL phan tan; nguoc lai se de bi hoi xoay vao tinh "phan tan that".

## So sanh theo tieu chi

| Tieu chi | A. PostgreSQL + Docker + web | B. MySQL + Docker + desktop/web | C. 1 backend + 1 DB |
|---|---|---|---|
| Do kho | Trung binh | Trung binh-cao | Thap |
| Do dung hoc thuat | Cao o phan phan manh + truy van phan tan; trung binh o 2PC that | Cao hon A o giao dich phan tan/XA; trung binh o do muot khi demo | Thap |
| Chi phi thoi gian | Hop ly nhat | Cao hon A | Thap nhat |
| Kha nang demo 3 site | Rat tot | Tot | Chi la gia lap |
| Truy van phan tan | Rat tot nho FDW | Co the lam, nhung kem trong suot hon | Khong dung nghia |
| Giao dich phan tan | Lam duoc o muc coordinator/app-level; yeu hon B neu doi 2PC that | Manh nhat trong 3 PA ve XA/2PC | Gia lap |
| Rui ro deadline | Thap-trung binh | Trung binh-cao | Thap |
| Diem thuyet phuc khi bao ve | Cao | Cao neu lam tron; neu loi se rat met | Trung binh-thap |

## Danh gia chi tiet theo muc tieu do an

### 1. De lam
- **Tot nhat: C**, nhung doi lai mat "chat phan tan".
- **Can bang nhat: A** vi Docker Compose + 3 Postgres + 1 web app la pattern quen thuoc, de chia cong viec nhom.
- **Kho nhat: B** vi can xu ly them XA/FEDERATED va de gap bai toan cau hinh, recovery, hanh vi ngoai y muon.

### 2. De demo
- **A** de demo nhat trong nhom co CSDL phan tan that: mo 3 DB/site, thuc hien truy van tong hop, chuyen tien lien chi nhanh, tat 1 site de minh hoa.
- **B** demo duoc nhung can kich ban ky hon; neu XA/FEDERATED loi thi buoi demo de "vo".
- **C** de demo nhanh nhung de bi hoi: "vi sao day la he phan tan?"

### 3. Dung tinh than mon CSDL phan tan
- **A** dat tot neu de tai nhan manh: phan manh du lieu, truy van lien site, dong bo mot phan du lieu danh muc, coordinator.
- **B** dat rat tot neu nhan manh them giao dich phan tan dung nghia XA/2PC.
- **C** khong dat tot bang hai PA con lai.

### 4. Co the hoan thien trong thoi gian sinh vien
- **A** thuc te nhat: pham vi vua suc, co san cong cu de lam nhanh, it phai "vat" voi phan ha tang.
- **B** de bi mo rong scope qua tay; nhom sinh vien hay mat nhieu thoi gian cho cau hinh thay vi cho noi dung do an.
- **C** xong nhanh nhat, nhung co nguy co diem hoc thuat khong cao.

## Khuyen nghi cuoi cung

Nen chon **A. PostgreSQL + Docker + web app don gian**.

Vi sao:
- Day la phuong an **can bang tot nhat** giua tinh hoc thuat va kha nang giao hang.
- `postgres_fdw` giup demo truy van phan tan, bang remote, join lien site, rat hop voi cach thuyet trinh mon hoc [1].
- Docker giup dong goi 3 site ro rang, de dung may nao cung demo duoc.
- Web app don gian giam tai UI, tap trung vao logic CSDL phan tan: mo tai khoan theo chi nhanh, xem tong so du lien chi nhanh, chuyen tien giua 2 site, xem log dong bo.
- Rui ro deadline thap hon B, nhung van "that" hon C rat nhieu.

## Cach dinh scope de A dat diem cao

- Giai bai toan thanh 3 muc: **phan manh du lieu**, **truy van phan tan**, **giao dich lien chi nhanh**.
- Uu tien bat buoc: 3 site that + du lieu phan manh theo chi nhanh + it nhat 2 truy van lien site + 1 demo su co site.
- Giao dich lien chi nhanh nen trinh bay trung thuc: A demo tot phan dieu phoi va nhat quan muc ung dung, nhung neu doi 2PC chinh thong xuyen suot qua FDW thi PostgreSQL co han che [3].
- Neu thay/co de bai nhan manh "XA/2PC dung nghia" hon moi thu khac, luc do moi can nghieng sang B.

## Xep hang de xuat

1. **A - Nen chon**: tot nhat cho do an sinh vien.
2. **B - Lua chon du phong**: chi nen chon khi giang vien rat coi trong XA/2PC that.
3. **C - Chi nen chon khi rat sat deadline**: nhanh nhung yeu tinh phan tan.

## Nguon tham khao chinh

[1] PostgreSQL `postgres_fdw`: https://www.postgresql.org/docs/current/postgres-fdw.html
[2] PostgreSQL two-phase transactions: https://www.postgresql.org/docs/current/two-phase.html
[3] PostgreSQL docs ghi ro `postgres_fdw` khong ho tro prepare remote transaction cho 2PC: https://www.postgresql.org/docs/current/postgres-fdw.html#POSTGRES-FDW-TRANSACTION-MANAGEMENT
[4] MySQL FEDERATED storage engine: https://dev.mysql.com/doc/refman/8.0/en/federated-storage-engine.html
[5] MySQL XA transactions: https://dev.mysql.com/doc/refman/8.0/en/xa.html
[6] MySQL XA restrictions: https://dev.mysql.com/doc/refman/8.0/en/xa-restrictions.html
