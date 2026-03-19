# Kịch bản demo 5-7 phút

## Mục tiêu

Trong 5-7 phút, nhóm cần chứng minh được:
- có 3 site thật,
- có dữ liệu phân tán,
- có 5 truy vấn phân tán,
- có giao dịch liên chi nhánh,
- có log để giải thích commit/abort.

## Bước 1: Chuẩn bị trước khi demo

```powershell
cd C:\Projects\MyProject\BTL_CSDLPT
powershell -ExecutionPolicy Bypass -File .\scripts\reset-db.ps1
```

Sau đó mở:
- `http://localhost:3000`
- DBeaver với `bank_hn`, `bank_dn`, `bank_hcm`

## Bước 2: Giới thiệu dashboard

- Chỉ vào phần `Site healthy` để nói hệ thống có 3 site đang hoạt động.
- Chỉ vào `Transfer mode` để giải thích đây là coordinator ở tầng ứng dụng.
- Chỉ vào `Replicated table` để nhấn mạnh bảng `chi_nhanh` được nhân bản.

## Bước 3: Chạy 5 truy vấn phân tán

Bấm lần lượt:
- `Q1 Tổng số dư`
- `Q2 Khách hàng liên site`
- `Q3 Top giao dịch`
- `Q4 Vượt ngưỡng`
- `Q5 Đối soát`

Ý cần nói:
- truy vấn chạy từ HN,
- nhưng dữ liệu được đọc từ HN + ĐN + HCM qua FDW,
- kết quả trả về ở một bảng thống nhất.

## Bước 4: Demo chuyển tiền thành công

Nhập trên form:
- Site nguồn: `HN`
- Tài khoản nguồn: `100000001`
- Site đích: `DN`
- Tài khoản đích: `200000001`
- Số tiền: `1500000`
- Nội dung: `Demo transfer`

Kỳ vọng:
- form báo `COMMITTED`,
- danh sách tài khoản thay đổi số dư,
- log xuất hiện `global_txn_id` mới.

## Bước 5: Demo chuyển tiền thất bại

Nhập:
- Site nguồn: `DN`
- Tài khoản nguồn: `200000002`
- Site đích: `HCM`
- Tài khoản đích: `300000002`
- Số tiền: `999999999`

Kỳ vọng:
- form báo `Số dư không đủ`,
- log cho thấy giao dịch bị hủy,
- số dư không bị cập nhật sai.

## Bước 6: Đối chiếu bằng DBeaver

- Mở `bank_hn`, `bank_dn`, `bank_hcm`.
- Xem bảng `tai_khoan` và `giao_dich`.
- Chỉ ra dữ liệu nằm ở các site khác nhau chứ không gom về một database duy nhất.

## Câu nói chốt khi bảo vệ

- `chi_nhanh` được nhân bản ở cả 3 site.
- `khach_hang`, `tai_khoan`, `giao_dich` được phân mảnh ngang.
- `postgres_fdw` được dùng để thực hiện truy vấn phân tán.
- Chuyển tiền liên chi nhánh được mô phỏng bằng coordinator app-level để giữ scope vừa đủ, trung thực và dễ demo.
