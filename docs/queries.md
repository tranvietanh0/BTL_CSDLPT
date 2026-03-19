# Tài liệu 5 truy vấn phân tán

## Tổng quan

Các truy vấn đều chạy từ site `HN`, sau đó đọc thêm dữ liệu từ `ĐN` và `HCM` qua `postgres_fdw`.

## Q1. Tổng số dư toàn hệ thống

- File: `sql/queries/q1-tong-so-du-toan-he-thong.sql`
- Mục tiêu: tính tổng số dư theo từng chi nhánh trên toàn hệ thống.
- Ý nghĩa: minh họa phép gom nhóm trên dữ liệu nằm ở nhiều site.

## Q2. Khách hàng có giao dịch liên site

- File: `sql/queries/q2-khach-hang-giao-dich-khac-site.sql`
- Mục tiêu: tìm khách hàng có giao dịch chuyển tiền khác chi nhánh.
- Ý nghĩa: minh họa join giữa tài khoản, khách hàng và giao dịch phân tán.

## Q3. Top tài khoản giao dịch nhiều nhất

- File: `sql/queries/q3-top-tai-khoan-giao-dich-nhieu.sql`
- Mục tiêu: thống kê tài khoản có tần suất giao dịch cao nhất.
- Ý nghĩa: minh họa truy vấn tổng hợp nhiều site theo thời gian.

## Q4. Giao dịch liên site vượt ngưỡng

- File: `sql/queries/q4-giao-dich-vuot-nguong-khac-site.sql`
- Mục tiêu: tìm các giao dịch liên site có số tiền lớn hơn ngưỡng.
- Ý nghĩa: minh họa lọc và cảnh báo trên dữ liệu phân tán.

## Q5. Đối soát giao dịch liên site

- File: `sql/queries/q5-doi-soat-lien-site.sql`
- Mục tiêu: đối chiếu các bản ghi theo `global_txn_id` để xem giao dịch liên site đã đầy đủ hay chưa.
- Ý nghĩa: minh họa nhu cầu kiểm tra nhất quán trên hệ phân tán.

## Cách chạy nhanh

### PowerShell

```powershell
cd C:\Projects\MyProject\BTL_CSDLPT
powershell -ExecutionPolicy Bypass -File .\scripts\verify-phase-02.ps1
```

### Git Bash

```bash
cd C:/Projects/MyProject/BTL_CSDLPT
bash scripts/verify-phase-02.sh
```

## Kết quả kỳ vọng mức cao

- Q1: hiện đủ 3 chi nhánh.
- Q2: hiện các khách hàng có giao dịch liên site.
- Q3: hiện top tài khoản theo số lần xuất hiện.
- Q4: hiện các giao dịch lớn hơn ngưỡng.
- Q5: hiện đủ các `global_txn_id` liên site để đối soát.
