# Khung báo cáo nộp bài

## 1. Giới thiệu đề tài

- Tên đề tài: Hệ thống quản lý ngân hàng phân tán.
- Mục tiêu: mô phỏng hệ thống ngân hàng có nhiều chi nhánh với dữ liệu phân tán trên 3 site.
- Phạm vi: truy vấn phân tán, phân mảnh/cấp phát, giao dịch liên chi nhánh, giao diện demo.

## 2. Phân tích yêu cầu

- Các yêu cầu bắt buộc của đề bài.
- Cách nhóm ánh xạ từng yêu cầu sang từng phase triển khai.

## 3. Lược đồ toàn cục

- Mô tả các bảng: `chi_nhanh`, `khach_hang`, `tai_khoan`, `giao_dich`, `nhat_ky_giao_dich_phan_tan`.
- Quan hệ giữa các bảng.
- Ý nghĩa nghiệp vụ từng bảng.

## 4. Phân mảnh và cấp phát dữ liệu

- Bảng nào được nhân bản.
- Bảng nào phân mảnh ngang.
- Mỗi mảnh đặt ở site nào.
- Vì sao chọn phương án này thay vì phương án phức tạp hơn.

## 5. Cài đặt 3 site

- Mô hình Docker Compose.
- Cấu hình 3 PostgreSQL site.
- Cấu hình `postgres_fdw`.
- Mô tả dữ liệu mẫu.

## 6. Truy vấn phân tán

- Liệt kê 5 truy vấn.
- Giải thích truy vấn lấy dữ liệu local/remote như thế nào.
- Đính kèm ảnh chụp kết quả hoặc bảng kết quả mẫu.

## 7. Giao dịch liên chi nhánh

- Mô tả bài toán chuyển tiền liên chi nhánh.
- State machine: `INIT -> PREPARED -> COMMITTED/ABORTED`.
- Cách khóa tài khoản, ghi log, rollback khi có lỗi.
- Nêu rõ đây là coordinator app-level, không phải 2PC native hoàn chỉnh.

## 8. Giao diện demo

- Dashboard.
- Report table.
- Danh sách tài khoản theo site.
- Form chuyển tiền.
- Log giao dịch phân tán.

## 9. Đánh giá kết quả

- Điểm đạt được so với yêu cầu đề bài.
- Ưu điểm.
- Hạn chế còn lại.
- Hướng mở rộng nếu có thêm thời gian.

## 10. Kết luận

- Tóm tắt đóng góp chính của nhóm.
- Khẳng định các yêu cầu bắt buộc đã hoàn thành.
