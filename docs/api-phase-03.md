# Tài liệu API Phase 03

## Mục tiêu

Tài liệu này tóm tắt các API đang dùng trong giai đoạn demo ứng dụng.

## 1. Health check

### `GET /api/health`

Trả về:
- tên project,
- phase hiện tại,
- danh sách 3 site,
- trạng thái kết nối từng site,
- danh sách bảng nhân bản và bảng phân mảnh,
- các điểm nổi bật của implementation.

## 2. Danh sách chi nhánh

### `GET /api/branches`

Trả về danh sách site gồm:
- `key`
- `name`
- `branchCode`
- `host`
- `port`
- `dbName`
- `region`

## 3. Tài khoản theo site

### `GET /api/accounts?site=hn|dn|hcm`

Trả về danh sách tài khoản tại site được chọn.

Thông tin chính gồm:
- số tài khoản,
- loại tài khoản,
- số dư,
- trạng thái,
- mã chi nhánh mở,
- mã khách hàng,
- họ tên khách hàng.

Nếu `site` không hợp lệ, API trả `400`.

## 4. Báo cáo truy vấn phân tán

### `GET /api/reports/q1`
Tổng số dư toàn hệ thống.

### `GET /api/reports/q2`
Khách hàng có giao dịch liên site.

### `GET /api/reports/q3`
Top tài khoản có tần suất giao dịch cao.

### `GET /api/reports/q4`
Giao dịch liên site vượt ngưỡng.

### `GET /api/reports/q5`
Đối soát giao dịch liên site theo `global_txn_id`.

## 5. Chuyển tiền liên chi nhánh

### `POST /api/transfers`

Ví dụ payload:

```json
{
  "sourceSite": "hn",
  "destinationSite": "dn",
  "sourceAccount": "100000001",
  "destinationAccount": "200000001",
  "amount": 1500000,
  "description": "Demo transfer"
}
```

### Luồng xử lý

1. Kiểm tra dữ liệu đầu vào.
2. Khóa tài khoản nguồn và đích.
3. Ghi log `INIT`.
4. Tạo transaction record `PENDING` ở 2 site.
5. Đưa log sang `PREPARED`.
6. Commit site đích.
7. Commit site nguồn.
8. Ghi log cuối cùng `COMMITTED`.

Nếu có lỗi trong quá trình kiểm tra hoặc rollback:
- API trả `400` với lỗi nghiệp vụ tương ứng,
- hoặc `500` nếu là lỗi hệ thống không mong muốn.

## 6. Log giao dịch phân tán

### `GET /api/logs`

API này gom dữ liệu từ `nhat_ky_giao_dich_phan_tan` ở các site qua FDW, rồi trả về danh sách log mới nhất để hiển thị trên UI.

Thông tin chính:
- `global_txn_id`
- `site_nguon`
- `site_dich`
- `trang_thai_toan_cuc`
- `buoc_hien_tai`
- `loi_cuoi`
- `thoi_gian_tao`
- `thoi_gian_cap_nhat`
