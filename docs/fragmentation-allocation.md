# Phân mảnh và cấp phát dữ liệu

## Mục tiêu

- Chỉ ra rõ dữ liệu nào được nhân bản.
- Chỉ ra rõ dữ liệu nào được phân mảnh.
- Giải thích vì sao cách làm này phù hợp với đề tài ngân hàng phân tán.

## Bảng được nhân bản

| Bảng | Cách đặt dữ liệu | Lý do |
|---|---|---|
| `chi_nhanh` | Nhân bản đầy đủ ở `HN`, `ĐN`, `HCM` | Bảng nhỏ, hay dùng khi join và hiển thị toàn hệ thống |

## Bảng được phân mảnh ngang

| Bảng | Tiêu chí phân mảnh | Site sở hữu |
|---|---|---|
| `khach_hang` | `ma_chi_nhanh_quan_ly` | Khách hàng thuộc chi nhánh nào thì nằm ở site đó |
| `tai_khoan` | `ma_chi_nhanh_mo` | Tài khoản mở ở chi nhánh nào thì lưu ở site đó |
| `giao_dich` | `site_khoi_tao` | Giao dịch được ghi tại site khởi tạo |
| `nhat_ky_giao_dich_phan_tan` | `site_dieu_phoi` | Ghi tại source/coordinator site, sau đó đọc toàn hệ thống qua FDW |

## Ràng buộc enforce tại DB

- HN có `CHECK` để chỉ nhận dữ liệu thuộc `CN_HN` và `HN`.
- ĐN có `CHECK` để chỉ nhận dữ liệu thuộc `CN_DN` và `DN`.
- HCM có `CHECK` để chỉ nhận dữ liệu thuộc `CN_HCM` và `HCM`.

Nhờ đó, nhóm không chỉ mô tả phân mảnh trên giấy mà còn chặn được insert sai site ở mức schema.

## Cơ chế FDW

- HN import `remote_dn`, `remote_hcm`.
- ĐN import `remote_hn`, `remote_hcm`.
- HCM import `remote_hn`, `remote_dn`.

FDW cho phép mỗi site truy vấn dữ liệu remote mà vẫn giữ dữ liệu gốc ở site sở hữu.

## Dữ liệu mẫu hiện tại

- HN: 2 khách hàng, 2 tài khoản, 6 giao dịch.
- ĐN: 2 khách hàng, 2 tài khoản, 5 giao dịch.
- HCM: 2 khách hàng, 3 tài khoản, 5 giao dịch.

Dataset có cả:
- giao dịch nội bộ,
- giao dịch liên site,
- audit row,
- log giao dịch phân tán.

## Ý nghĩa học thuật

Phương án này đủ để chứng minh:
- phân mảnh ngang,
- cấp phát dữ liệu theo site,
- nhân bản bảng nhỏ,
- truy vấn phân tán,
- giao dịch đụng nhiều site.
