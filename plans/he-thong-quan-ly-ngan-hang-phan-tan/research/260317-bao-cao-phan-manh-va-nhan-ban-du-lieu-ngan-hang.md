# Bao cao nghien cuu: kien truc CSDL phan tan cho he thong quan ly ngan hang

- Thoi diem nghien cuu: 2026-03-17
- Pham vi: do an mon Co So Du Lieu Phan Tan, muc tieu hoc thuat, khong toi uu cho quy mo enterprise thuc chien.

## Muc tieu
- Thiet ke phan tan cho 4 bang: `ChiNhanh`, `KhachHang`, `TaiKhoan`, `GiaoDich`.
- Uu tien: de mo phong, de giai thich tinh dia phuong cua truy cap, va van the hien duoc giao dich phan tan.

## Kien truc khuyen nghi
- Chon **phan manh ngang theo chi nhanh** lam truc chinh cho `KhachHang`, `TaiKhoan`, `GiaoDich`.
- Giu `ChiNhanh` la du lieu nho, **nhan ban day du** tai moi site.
- Dung **3 site toi thieu**: `Site_Bac`, `Site_Trung`, `Site_Nam` hoac `CN_HN`, `CN_DN`, `CN_HCM`.
- Moi site quan ly du lieu nghiep vu phat sinh chu yeu tai chi nhanh cua minh; chi dong bo mot so bang tham chieu va tong hop can thiet.

## 1) De xuat phan manh du lieu theo bang

### `ChiNhanh`
- De xuat: **khong phan manh**, thay vao do **nhan ban day du** tai moi site.
- Ly do: bang nho, thay doi it, duoc join thuong xuyen, can san co de dinh tuyen va hien thi bao cao.
- Trade-off: ton them chi phi dong bo nho, doi lai truy van local nhanh va de mo phong.

### `KhachHang`
- De xuat: **phan manh ngang nguyen phat** theo `MaChiNhanhQuanLy` hoac `KhuVuc`.
- Moi khach hang co site "home" gan voi chi nhanh dang ky chinh.
- Neu can, tach doc nhe: thong tin nhay cam/it dung (`CCCD`, `DiaChiChiTiet`) de rieng, nhung voi do an thi khong bat buoc.
- Trade-off: de truy cap local cho nghiep vu tai quay, nhung khach hang giao dich lien chi nhanh se can truy van tu xa.

### `TaiKhoan`
- De xuat: **phan manh ngang dan xuat** theo `MaChiNhanhMo` hoac theo site cua `KhachHang` chu so huu.
- Nen co rang buoc: tai khoan va khach hang goc thuong o cung site de giam join phan tan.
- `SoDu` nen duoc cap nhat tai site so huu tai khoan; cac site khac chi doc qua lien ket/ban sao read-only neu can.
- Trade-off: cap nhat so du tap trung, nhung chuyen khoan khac site tro thanh giao dich phan tan thuc su.

### `GiaoDich`
- De xuat: **phan manh ngang theo site khoi tao giao dich**, dong thoi luu `TaiKhoanNguonSite` va `TaiKhoanDichSite`.
- Neu de tai muon nhan manh audit, co the phan manh theo thoi gian ben trong moi site (vi du theo thang), nhung chi nen noi trong bao cao, khong can lam phuc tap khi demo.
- Với chuyen khoan noi bo cung site: ghi 1 ban ghi local.
- Với chuyen khoan khac site: co 1 ban ghi giao dich tai site khoi tao, va co the co them ban ghi nhat ky doi ung tai site dich de phuc vu doi soat.
- Trade-off: tot cho lich su giao dich dia phuong, nhung bao cao toan he thong can hop nhat du lieu tu nhieu site.

## 2) Du lieu nen nhan ban
- **Nen nhan ban day du:** `ChiNhanh`, danh muc loai giao dich, bang tham so he thong, bang han muc/phi, bang ty gia neu co.
- **Nen nhan ban co chon loc / read-only cache:** thong tin tom tat `KhachHang` (ho ten, ma KH, site goc, trang thai), tom tat `TaiKhoan` (so tai khoan, site goc, trang thai) de ho tro tra cuu lien chi nhanh.
- **Khong nen nhan ban day du:** `GiaoDich` va `SoDuTaiKhoan` vi tan suat ghi cao, de xung dot va kho doi nhat.
- Nguyen tac: bang nho, it ghi, nhieu doc -> nhan ban; bang lon, ghi nhieu, nhay cam -> dat 1 ban chinh tai site so huu.

## 3) Cach mo phong it nhat 3 site
- Mo hinh logic: 3 CSDL/tablespace/schema rieng tuong ung 3 chi nhanh lon.
- Goi y bo cuc:
- `Site_1_HN`: du lieu chi nhanh mien Bac.
- `Site_2_DN`: du lieu chi nhanh mien Trung.
- `Site_3_HCM`: du lieu chi nhanh mien Nam.
- Moi site co day du schema, nhung chi chua **fragment cua minh** + bang nhan ban chung.
- Dung lien ket site-to-site de demo truy van tu xa va giao dich phan tan.
- Khi demo, nen co 3 tinh huong: tra cuu local, tong hop lien site, chuyen khoan khac site.
- Neu giang vien uu tien tinh de quan sat, co the them 1 "site dieu pho i" logic o client/app, nhung khong bat buoc tao CSDL thu 4.

## 4) Nam truy van phan tan kha thi va gia tri hoc thuat

### Q1. Tong so du theo chi nhanh toan he thong
- Muc tieu: hop nhat `TaiKhoan` tu 3 site, nhom theo `MaChiNhanhMo`.
- Gia tri hoc thuat: minh hoa **union cac manh ngang** va bai toan tong hop phan tan.

### Q2. Liet ke khach hang mo tai khoan o site A nhung phat sinh giao dich o site B
- Muc tieu: join `KhachHang`/`TaiKhoan` tai site goc voi `GiaoDich` o site khac.
- Gia tri hoc thuat: minh hoa **join lien site** va van de dat du lieu gan noi su dung.

### Q3. Tim 10 tai khoan co tan suat giao dich cao nhat toan he thong trong thang
- Muc tieu: moi site tinh cuc bo, sau do hop nhat ket qua de lay top chung.
- Gia tri hoc thuat: minh hoa **push-down aggregation** giup giam luu luong mang.

### Q4. Phat hien giao dich chuyen khoan khac site co tong tien vuot nguong
- Muc tieu: loc giao dich phan tan lien quan `TaiKhoanNguonSite != TaiKhoanDichSite`.
- Gia tri hoc thuat: minh hoa **phan loai giao dich local vs distributed**, phuc vu bai toan kiem soat rui ro.

### Q5. Doi soat so du sau giao dich chuyen khoan lien site
- Muc tieu: doi chieu bien dong tai site nguon, site dich, va nhat ky giao dich.
- Gia tri hoc thuat: minh hoa **nhat quan phan tan**, 2PC/co che bu tru, va cac truong hop in-doubt transaction.

## 5) Rui ro thiet ke thuong gap va cach tranh
- **Phan manh sai tieu chi**: chia theo ma KH thay vi theo chi nhanh su dung thuc te, lam tang truy van tu xa. -> Chon tieu chi gan voi tan suat truy cap nhat.
- **Dat `KhachHang` va `TaiKhoan` khac site**: join co ban cung thanh join phan tan. -> Co-gioi tri du lieu theo site so huu nghiep vu.
- **Nhan ban qua nhieu bang ghi nhieu**: kho dong bo, de lech so du. -> Chi nhan ban bang nho, it thay doi.
- **Bo qua giao dich phan tan**: demo chi doc lieu, thieu gia tri mon hoc. -> Bat buoc co it nhat 1 ca chuyen khoan khac site.
- **Khong co ma giao dich toan cuc**: kho doi soat, kho sua loi. -> Dinh danh duy nhat giao dich tren toan he thong.
- **Khong mo ta chien luoc xu ly loi**: mat mang la demo vo. -> Neu giao dich khac site that bai, phai neu ro rollback, retry, hoac danh dau cho doi soat.
- **Bao cao toan he thong query truc tiep du lieu thuan**: cham va ton mang. -> Tong hop cuc bo truoc, chi chuyen ket qua trung gian.

## Kien nghi kien truc cuoi cung
- Phuong an can bang nhat cho do an: `ChiNhanh` nhan ban day du; `KhachHang`, `TaiKhoan`, `GiaoDich` phan manh ngang theo chi nhanh/site; mot vai bang tom tat co the nhan ban read-only.
- Day la phuong an de giai thich nhat vi no dong thoi the hien duoc: tinh trong suot phan tan, join lien site, tong hop phan tan, va giao dich 2 pha cho chuyen khoan khac site.
- Trade-off chinh: truy van local nhanh va mo hinh ro rang, nhung bao cao toan he thong va giao dich lien site phuc tap hon; do la danh doi hop ly ve mat hoc thuat.

## Ket luan ngan
- Neu muc tieu la de tai hoc phan, khong nen theo kien truc da-master phuc tap.
- Nen uu tien mot mo hinh **home-site ownership + selective replication**: de demo, de bao ve tinh nhat quan, va du do "chat" hoc thuat.

## Tai lieu tham khao chinh
- Oracle Database 23c - Distributed Database Concepts: https://docs.oracle.com/en/database/oracle/oracle-database/23/admin/distributed-database-concepts.html
- Oracle Database 23c - Managing Distributed Transactions: https://docs.oracle.com/en/database/oracle/oracle-database/23/admin/managing-distributed-transactions.html
- Microsoft Learn - SQL Server Replication: https://learn.microsoft.com/en-us/sql/relational-databases/replication/sql-server-replication?view=sql-server-ver16
- GeeksforGeeks - Fragmentation in Distributed DBMS (2025): https://www.geeksforgeeks.org/fragmentation-in-distributed-dbms/
