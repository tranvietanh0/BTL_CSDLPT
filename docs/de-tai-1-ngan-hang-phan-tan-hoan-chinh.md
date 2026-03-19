# Bài tập lớn môn Cơ sở dữ liệu phân tán

## Đề tài

**Câu 1 - Đề tài 1: Hệ thống quản lý ngân hàng phân tán**

Tài liệu này là bản tổng hợp **duy nhất** để trình bày toàn bộ những gì nhóm đã làm, bám theo đúng yêu cầu đề bài trong file PDF, đồng thời giải thích rõ hệ thống hiện tại đáp ứng từng yêu cầu như thế nào.

---

## 1. Bối cảnh bài toán

Ngân hàng có nhiều chi nhánh ở các tỉnh thành khác nhau. Mỗi chi nhánh quản lý cục bộ thông tin khách hàng, tài khoản và giao dịch phát sinh tại chi nhánh mình. Tuy nhiên, toàn hệ thống vẫn phải hỗ trợ các nghiệp vụ liên chi nhánh như chuyển tiền, tra cứu tài khoản, thống kê toàn ngân hàng.

Nhóm chọn cách triển khai bằng:
- `3 PostgreSQL site thật` mô phỏng 3 chi nhánh,
- `Docker Compose` để dựng môi trường đồng nhất,
- `Node.js + Express` làm coordinator và API,
- `React + Vite` làm giao diện demo cục bộ.

---

## 2. Mục tiêu của đề bài và cách nhóm đáp ứng

Đề bài yêu cầu áp dụng các khái niệm:
- phân mảnh dữ liệu,
- cấp phát dữ liệu,
- truy vấn phân tán,
- giao dịch phân tán,
- kiểm soát đồng thời,
- commit phân tán,
- phục hồi khi có lỗi.

Nhóm đã đáp ứng như sau:

### 2.1. Phân mảnh dữ liệu

Các bảng nghiệp vụ chính được phân mảnh ngang theo chi nhánh hoặc site khởi tạo:
- `khach_hang`: phân mảnh theo `ma_chi_nhanh_quan_ly`
- `tai_khoan`: phân mảnh theo `ma_chi_nhanh_mo`
- `giao_dich`: phân mảnh theo `site_khoi_tao`
- `nhat_ky_giao_dich_phan_tan`: lưu tại source/coordinator site

Ngoài mô tả lý thuyết, nhóm còn thêm `CHECK constraint` ở mỗi site để ngăn insert sai phân mảnh.

### 2.2. Cấp phát dữ liệu

Ba site được cấp phát như sau:
- `HN`: dữ liệu chi nhánh Hà Nội / miền Bắc
- `DN`: dữ liệu chi nhánh Đà Nẵng / miền Trung
- `HCM`: dữ liệu chi nhánh Hồ Chí Minh / miền Nam

### 2.3. Nhân bản dữ liệu

Bảng `chi_nhanh` được nhân bản ở cả 3 site vì:
- kích thước nhỏ,
- thường xuyên dùng để join,
- thuận tiện khi hiển thị toàn hệ thống.

### 2.4. Truy vấn phân tán

Nhóm dùng `postgres_fdw` để site HN đọc dữ liệu từ ĐN và HCM, từ đó thực hiện 5 truy vấn phân tán bắt buộc.

### 2.5. Giao dịch phân tán

Nhóm mô phỏng giao dịch tiêu biểu là **chuyển tiền giữa hai tài khoản ở hai chi nhánh khác nhau**.

Flow chính:
1. `INIT`
2. khóa tài khoản nguồn và đích
3. tạo record `PENDING`
4. `PREPARED`
5. commit site đích
6. commit site nguồn
7. cập nhật log `COMMITTED`

Nếu có lỗi, hệ thống ghi `ABORTED` và rollback.

### 2.6. Kiểm soát đồng thời

Nhóm sử dụng `SELECT ... FOR UPDATE` để khóa bản ghi tài khoản khi thao tác gửi tiền, rút tiền, chuyển cùng chi nhánh và chuyển liên chi nhánh.

Nhóm cũng bổ sung test đồng thời cho thao tác rút tiền để chứng minh:
- khi 2 request cùng rút trên cùng một tài khoản,
- chỉ một request thành công,
- request còn lại thất bại vì không đủ số dư,
- dữ liệu không bị âm số dư.

### 2.7. Commit phân tán

Đề bài yêu cầu mô phỏng hoặc cài đặt `two-phase commit`.

Nhóm **không khẳng định** đang dùng 2PC native của DBMS. Thay vào đó, nhóm cài một `coordinator app-level` để mô phỏng tinh thần của commit hai pha:
- giai đoạn chuẩn bị (`PREPARED`),
- giai đoạn commit,
- ghi log để theo dõi và khôi phục.

Đây là trade-off có chủ đích để:
- đúng tinh thần môn học,
- giữ phạm vi vừa đủ,
- dễ demo và dễ bảo vệ.

### 2.8. Phục hồi khi có lỗi

Nhóm mô phỏng lỗi theo hướng thực dụng, đủ để giải thích khi bảo vệ nhưng không over-claim như một hệ HA/DR hoàn chỉnh:
- nếu tài khoản đích hoặc nguồn không hợp lệ -> reject ngay
- nếu không đủ số dư -> abort giao dịch
- nếu lỗi xảy ra sau khi site đích đã commit nhưng trước khi hoàn tất toàn cục -> có bước compensation ở site đích và ghi log `ABORTED`

Toàn bộ tiến trình được lưu qua bảng `nhat_ky_giao_dich_phan_tan` để giải thích khi bảo vệ.

---

## 3. Yêu cầu chức năng và cách nhóm triển khai

Đề bài yêu cầu tối thiểu:
- Quản lý chi nhánh ngân hàng
- Quản lý khách hàng
- Quản lý tài khoản ngân hàng
- Gửi tiền, rút tiền
- Chuyển tiền trong cùng chi nhánh
- Chuyển tiền khác chi nhánh
- Tra cứu số dư tài khoản
- Tra cứu lịch sử giao dịch
- Thống kê tổng số dư hoặc số lượng giao dịch theo chi nhánh và toàn hệ thống

Nhóm đã triển khai như sau:

### 3.1. Quản lý chi nhánh ngân hàng

- API: `GET /api/branches`
- UI: dashboard và các form chọn site
- Mức hỗ trợ hiện tại: xem danh sách chi nhánh và metadata để phục vụ quản lý/tra cứu trong phạm vi đồ án

### 3.2. Quản lý khách hàng

- API: `GET /api/customers?site=...`
- UI: trang `Khách hàng & tài khoản`
- Mức hỗ trợ hiện tại: xem danh sách khách hàng theo từng site để phục vụ nghiệp vụ phân tán

### 3.3. Quản lý tài khoản ngân hàng

- API: `GET /api/accounts?site=...`
- UI: trang `Khách hàng & tài khoản`
- Mức hỗ trợ hiện tại: xem danh sách tài khoản, số dư và trạng thái theo từng chi nhánh

### 3.4. Gửi tiền

- API: `POST /api/deposits`
- UI: trang `Nghiệp vụ giao dịch`, chế độ `Gửi tiền`
- Có lock bản ghi tài khoản trước khi cập nhật số dư

### 3.5. Rút tiền

- API: `POST /api/withdrawals`
- UI: trang `Nghiệp vụ giao dịch`, chế độ `Rút tiền`
- Có kiểm tra số dư và khóa bản ghi trước khi cập nhật

### 3.6. Chuyển tiền cùng chi nhánh

- API: `POST /api/local-transfers`
- UI: trang `Nghiệp vụ giao dịch`, chế độ `Chuyển cùng chi nhánh`
- Có khóa theo thứ tự cố định để tránh lỗi tranh chấp khi chạm 2 tài khoản cùng site

### 3.7. Chuyển tiền khác chi nhánh

- API: `POST /api/transfers`
- UI: trang `Nghiệp vụ giao dịch`, chế độ `Chuyển khác chi nhánh`
- Đây là giao dịch phân tán tiêu biểu của đồ án

### 3.8. Tra cứu số dư tài khoản

- UI: trang `Khách hàng & tài khoản`
- Dữ liệu lấy từ API tài khoản theo site, hiển thị trực tiếp số dư từng tài khoản

### 3.9. Tra cứu lịch sử giao dịch

- API: `GET /api/transactions?site=...&accountNumber=...`
- UI: trang `Nhật ký & lịch sử`
- Có thể lọc theo site và số tài khoản

### 3.10. Thống kê toàn hệ thống

- API: `GET /api/reports/q1..q5`
- UI: trang `Báo cáo`
- Dữ liệu được tổng hợp qua FDW

---

## 4. Lược đồ toàn cục

Các bảng chính:

### 4.1. `chi_nhanh`
- `ma_chi_nhanh`
- `ten_chi_nhanh`
- `thanh_pho`
- `khu_vuc`
- `dia_chi`
- `trang_thai`

### 4.2. `khach_hang`
- `ma_khach_hang`
- `ma_chi_nhanh_quan_ly`
- `ho_ten`
- `ngay_sinh`
- `cccd`
- `so_dien_thoai`
- `email`
- `dia_chi`
- `ngay_tao`
- `trang_thai`

### 4.3. `tai_khoan`
- `so_tai_khoan`
- `ma_khach_hang`
- `ma_chi_nhanh_mo`
- `loai_tai_khoan`
- `so_du`
- `ngay_mo`
- `trang_thai`

### 4.4. `giao_dich`
- `ma_giao_dich`
- `global_txn_id`
- `so_tai_khoan_nguon`
- `so_tai_khoan_dich`
- `loai_giao_dich`
- `so_tien`
- `site_khoi_tao`
- `site_nguon`
- `site_dich`
- `thoi_gian_giao_dich`
- `noi_dung`
- `trang_thai`

### 4.5. `nhat_ky_giao_dich_phan_tan`
- `global_txn_id`
- `loai_nghiep_vu`
- `site_dieu_phoi`
- `site_nguon`
- `site_dich`
- `trang_thai_toan_cuc`
- `buoc_hien_tai`
- `loi_cuoi`
- `thoi_gian_tao`
- `thoi_gian_cap_nhat`

---

## 5. Phân mảnh và cấp phát dữ liệu

### 5.1. Bảng nhân bản

| Bảng | Cách làm | Giải thích |
|---|---|---|
| `chi_nhanh` | replicate ở HN, ĐN, HCM | bảng nhỏ, hay join, ít thay đổi |

### 5.2. Bảng phân mảnh ngang

| Bảng | Tiêu chí | Site |
|---|---|---|
| `khach_hang` | `ma_chi_nhanh_quan_ly` | theo chi nhánh quản lý |
| `tai_khoan` | `ma_chi_nhanh_mo` | theo chi nhánh mở tài khoản |
| `giao_dich` | `site_khoi_tao` | theo nơi phát sinh giao dịch |
| `nhat_ky_giao_dich_phan_tan` | `site_dieu_phoi` | lưu tại source/coordinator site |

### 5.3. Vì sao chọn phân mảnh này

- sát nghiệp vụ ngân hàng nhiều chi nhánh,
- dễ giải thích,
- giảm join local không cần thiết,
- đủ để minh họa truy vấn và giao dịch phân tán,
- không over-engineer.

---

## 6. Ba site được triển khai như thế nào

Nhóm triển khai 3 site thật bằng Docker:
- `postgres-hn` -> `bank_hn`
- `postgres-dn` -> `bank_dn`
- `postgres-hcm` -> `bank_hcm`

Port local:
- `5433`
- `5434`
- `5435`

Mỗi site có:
- cùng schema,
- dữ liệu fragment riêng,
- bảng `chi_nhanh` giống nhau,
- cấu hình `postgres_fdw` để truy cập 2 site còn lại.

---

## 7. Năm truy vấn phân tán

### Q1. Tổng số dư toàn hệ thống
- file: `sql/queries/q1-tong-so-du-toan-he-thong.sql`
- mục tiêu: tính tổng số dư theo từng chi nhánh trên toàn hệ thống
- site dữ liệu: HN + ĐN + HCM

### Q2. Khách hàng có giao dịch liên site
- file: `sql/queries/q2-khach-hang-giao-dich-khac-site.sql`
- mục tiêu: tìm khách hàng có giao dịch khác home-site
- site dữ liệu: HN + ĐN + HCM

### Q3. Top tài khoản giao dịch nhiều nhất
- file: `sql/queries/q3-top-tai-khoan-giao-dich-nhieu.sql`
- mục tiêu: tìm tài khoản có tần suất giao dịch cao

### Q4. Giao dịch liên site vượt ngưỡng
- file: `sql/queries/q4-giao-dich-vuot-nguong-khac-site.sql`
- mục tiêu: tìm giao dịch liên chi nhánh từ 10 triệu VND trở lên

### Q5. Đối soát giao dịch liên site
- file: `sql/queries/q5-doi-soat-lien-site.sql`
- mục tiêu: đối chiếu theo `global_txn_id` để xem giao dịch liên site đã đủ record hay chưa

---

## 8. Giao dịch phân tán tiêu biểu

Đề yêu cầu mô phỏng ít nhất một giao dịch phân tán tiêu biểu.

Nhóm chọn:
- **chuyển tiền giữa hai tài khoản ở hai chi nhánh khác nhau**

### 8.1. Các bước thực hiện

1. nhận request từ frontend
2. xác định site nguồn và site đích
3. tạo `global_txn_id`
4. `BEGIN` ở cả hai site
5. khóa tài khoản nguồn và đích bằng `FOR UPDATE`
6. ghi log `INIT`
7. tạo record `PENDING` ở 2 site
8. ghi log `PREPARED`
9. trừ tiền ở site nguồn, cộng tiền ở site đích
10. commit site đích
11. commit site nguồn
12. cập nhật log `COMMITTED`

### 8.2. Đảm bảo toàn vẹn dữ liệu

- không cho chuyển nếu thiếu tài khoản
- không cho chuyển nếu tài khoản không `ACTIVE`
- không cho chuyển nếu số dư không đủ
- khóa bản ghi trước khi cập nhật

### 8.3. Mô phỏng commit hai pha

Nhóm mô phỏng tinh thần của 2PC qua các trạng thái:
- `INIT`
- `PREPARED`
- `COMMITTED`
- `ABORTED`

### 8.4. Tình huống lỗi và phục hồi

Nếu lỗi xảy ra:
- rollback ở site chưa commit,
- nếu site đích đã commit thì chạy compensation,
- ghi `ABORTED` vào log,
- dùng bảng log để giải thích trạng thái cuối.

---

## 9. Kiểm soát đồng thời

Đây là phần đề bài nhấn mạnh nhưng thường sinh viên bỏ sót.

Nhóm xử lý bằng:
- `SELECT ... FOR UPDATE` khi gửi tiền, rút tiền, chuyển tiền cùng chi nhánh, chuyển tiền khác chi nhánh
- khóa theo thứ tự cố định khi cần chạm 2 tài khoản cùng một site

### 9.1. Kịch bản minh họa đồng thời

Nhóm có test chạy 2 request rút tiền đồng thời trên cùng tài khoản:
- chỉ một request thành công,
- request còn lại thất bại,
- số dư cuối cùng không âm.

Ý nghĩa:
- chứng minh có kiểm soát đồng thời thực tế,
- tránh race condition,
- phù hợp đúng yêu cầu môn học.

---

## 10. Giao diện demo

Giao diện hiện tại có:
- Dashboard
- Khách hàng & tài khoản theo site
- Nghiệp vụ gửi tiền / rút tiền / chuyển cùng chi nhánh / chuyển khác chi nhánh
- Báo cáo 5 truy vấn phân tán
- Nhật ký giao dịch phân tán và lịch sử giao dịch theo tài khoản

Mức độ UI:
- đủ rõ để demo,
- không làm quá phức tạp,
- vẫn giữ trọng tâm vào dữ liệu phân tán.

---

## 11. Sản phẩm nộp

Theo đề bài, sản phẩm nộp gồm:
- Báo cáo đồ án
- Mã nguồn chương trình
- Cơ sở dữ liệu mẫu
- Tài liệu hướng dẫn chạy

Hiện nhóm đã có:
- mã nguồn backend/frontend trong repo,
- dữ liệu mẫu tại `sql/init/*`,
- script reset và verify tại `scripts/*`,
- hướng dẫn chạy trong `README.md`,
- tài liệu tổng hợp chính là file này.

---

## 12. Nội dung báo cáo tối thiểu và cách nhóm đáp ứng

### 12.1. Phân tích bài toán
- có trong phần mở đầu của tài liệu này

### 12.2. Lược đồ toàn cục
- có ở mục 4

### 12.3. Phân mảnh và cấp phát dữ liệu
- có ở mục 5

### 12.4. Thiết kế giao dịch phân tán
- có ở mục 8

### 12.5. Truy vấn phân tán
- có ở mục 7

### 12.6. Kiểm soát đồng thời và commit
- có ở mục 8 và mục 9

### 12.7. Kịch bản lỗi và phục hồi
- có ở mục 8.4

### 12.8. Đánh giá kết quả
- có ở mục 13

---

## 13. Đánh giá kết quả

### 13.1. Những gì đã đạt

- đúng mô hình CSDL phân tán,
- có 3 site thật,
- có phân mảnh và cấp phát dữ liệu,
- có nhân bản dữ liệu,
- có 5 truy vấn phân tán,
- có giao dịch liên chi nhánh,
- có kiểm soát đồng thời,
- có phân tích lỗi và phục hồi ở mức đủ để bảo vệ,
- có UI demo và test tự động.

### 13.2. Hạn chế

- chưa dùng 2PC native của DBMS,
- chưa tối ưu sâu hiệu năng truy vấn phân tán,
- chưa làm auth hoặc các tính năng ngoài phạm vi môn học.

### 13.3. Vì sao chấp nhận các hạn chế này

Vì mục tiêu của đồ án là:
- đúng bản chất CSDL phân tán,
- dễ demo,
- dễ giải thích,
- không over-engineer vượt quá thời gian của sinh viên.

---

## 14. Đối chiếu phần yêu cầu chung ở cuối file PDF

### Đồ án được xem là đạt khi có đủ

| Yêu cầu | Nhóm đã làm thế nào |
|---|---|
| Lược đồ toàn cục | Đã có mục 4 |
| Thiết kế phân mảnh và cấp phát dữ liệu | Đã có mục 5 |
| Tối thiểu 3 site | Đã có 3 PostgreSQL site thật |
| Tối thiểu 5 truy vấn phân tán | Đã có mục 7 |
| Tối thiểu 1 tình huống giao dịch hoặc đồng thời | Đã có giao dịch liên chi nhánh và test đồng thời |
| Báo cáo phân tích rõ ràng | Được tổng hợp trong chính tài liệu này |

### Hình thức báo cáo

Nhóm đã chuẩn bị để phù hợp với phần cuối đề bài:
- báo cáo viết: chính là tài liệu này + README
- demo chương trình: web app local + DBeaver
- thuyết trình và phản biện: có flow demo, có giải thích trade-off
- nộp qua GitHub: repo đã tổ chức sẵn để nộp

### Nội dung khuyến khích

Đề khuyến khích thêm:
- đánh giá hiệu năng,
- so sánh tập trung và phân tán,
- đề xuất cải tiến.

Nhóm có thể nói thêm khi bảo vệ:
- so với CSDL tập trung, bản phân tán giúp dữ liệu gần site hơn nhưng truy vấn/giao dịch phức tạp hơn,
- nếu có thêm thời gian có thể đo thời gian query local vs query FDW,
- có thể tách `nhat_ky_giao_dich_phan_tan` về coordinator store riêng,
- có thể bổ sung chiến lược retry/recovery mạnh hơn.

---

## 15. Hướng dẫn chạy ngắn gọn

### PowerShell

```powershell
cd C:\Projects\MyProject\BTL_CSDLPT
powershell -ExecutionPolicy Bypass -File .\scripts\reset-db.ps1
```

Sau đó mở:
- `http://localhost:3000`

### DBeaver

- HN: `localhost:5433`, DB `bank_hn`
- ĐN: `localhost:5434`, DB `bank_dn`
- HCM: `localhost:5435`, DB `bank_hcm`
- user/password: `postgres/postgres`

---

## 16. Kịch bản demo nhanh

1. Mở dashboard chứng minh có 3 site.
2. Chạy 5 truy vấn phân tán.
3. Xem khách hàng và tài khoản theo từng site.
4. Demo gửi tiền hoặc rút tiền local.
5. Demo chuyển tiền cùng chi nhánh.
6. Demo chuyển tiền khác chi nhánh.
7. Mở nhật ký giao dịch toàn cục.
8. Mở lịch sử giao dịch theo tài khoản.
9. Đối chiếu dữ liệu bằng DBeaver.

---

## 17. Kết luận

Đồ án hiện tại đã được hoàn thiện theo đúng **Câu 1 - Đề tài 1** của đề bài, đồng thời bám các yêu cầu chung ở cuối file PDF.

Điểm chính của hệ thống:
- có đúng bản chất CSDL phân tán,
- có dữ liệu phân mảnh và nhân bản,
- có truy vấn phân tán,
- có giao dịch liên chi nhánh,
- có kiểm soát đồng thời,
- có xử lý lỗi và phục hồi ở mức mô phỏng phù hợp,
- có mã nguồn, dữ liệu mẫu, hướng dẫn chạy và giao diện demo.

Nếu dùng đúng kịch bản demo, hệ thống đủ để:
- nộp GitHub,
- demo trên lớp,
- giải thích lại toàn bộ yêu cầu đề bài một cách mạch lạc.
