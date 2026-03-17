# Fragmentation And Allocation

## Muc tieu

- Mo ta ro bang nao replicate, bang nao phan manh ngang.
- Giai thich vi sao phuong an nay hop voi de tai va de demo.

## Bang duoc replicate

| Bang | Cach dat du lieu | Ly do |
|---|---|---|
| `chi_nhanh` | Full replica tai `HN`, `DN`, `HCM` | Bang nho, join thuong xuyen, de hien thi report toan he thong |

## Bang phan manh ngang

| Bang | Tieu chi phan manh | Site ownership |
|---|---|---|
| `khach_hang` | `ma_chi_nhanh_quan_ly` | Khach hang Bac o `HN`, Trung o `DN`, Nam o `HCM` |
| `tai_khoan` | `ma_chi_nhanh_mo` | Tai khoan mo o chi nhanh nao thi nam tai site do |
| `giao_dich` | `site_khoi_tao` | Giao dich local nam tai site khoi tao; lien site co them audit row tai site dich |
| `nhat_ky_giao_dich_phan_tan` | `site_dieu_phoi` | Tam thoi seed mau theo site dieu phoi; Phase 03 se dua ve coordinator app |

## Rang buoc enforce tai moi site

- `HN` co `CHECK` cho `khach_hang.ma_chi_nhanh_quan_ly = 'CN_HN'`, `tai_khoan.ma_chi_nhanh_mo = 'CN_HN'`, `giao_dich.site_khoi_tao = 'HN'`.
- `DN` co `CHECK` tuong tu cho `CN_DN` va `DN`.
- `HCM` co `CHECK` tuong tu cho `CN_HCM` va `HCM`.
- Muc tieu: khong chi mo ta fragmentation bang docs/seed, ma con chan insert sai site ngay tu schema local.

## Co che FDW

- Moi site tao `postgres_fdw` toi 2 site con lai.
- HN import `remote_dn`, `remote_hcm`.
- DN import `remote_hn`, `remote_hcm`.
- HCM import `remote_hn`, `remote_dn`.

## Vi sao khong phan manh phuc tap hon

- De bai can 3 site + query phan tan + 1 giao dich lien chi nhanh, khong can microservice hay shard phu.
- Phan manh ngang theo chi nhanh de giai thich nhat, sat nghiep vu nhat.
- Them dọc hoac them site trung gian chi tang do kho, khong tang diem tuong xung.

## Dataset da seed

- `HN`: 2 khach hang, 2 tai khoan, 6 giao dich
- `DN`: 2 khach hang, 2 tai khoan, 5 giao dich
- `HCM`: 2 khach hang, 3 tai khoan, 5 giao dich
- Co ca local transfer, inter-site transfer, audit row, va distributed log mau.

## 5 query da chot

1. Tong so du theo chi nhanh toan he thong
2. Khach hang co giao dich lien site
3. Top tai khoan co tan suat giao dich cao nhat
4. Giao dich lien site vuot nguong
5. Doi soat giao dich lien site theo `global_txn_id`

## Expected output muc cao

- Tong so du toan he thong gom 3 chi nhanh: `HCM 124M`, `HN 75M`, `DN 53M`
- Co 4 `global_txn_id` lien site trong seed data
- Co 2 giao dich lien site vuot nguong `10M`
