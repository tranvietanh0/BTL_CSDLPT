# Hướng dẫn thiết kế giao diện

## Định hướng thị giác

- Phong cách: fintech sạch, tin cậy, hiện đại.
- Cảm xúc: minh bạch, ổn định, có kiểm soát.
- Tránh giao diện tối mặc định và tránh tông tím chung chung.

## Typography

- Heading: `Libre Bodoni`
- Nội dung và UI: `Public Sans`

Tỷ lệ chữ:
- Tiêu đề hero: `56-76px`
- Tiêu đề section: `30-38px`
- Tiêu đề card: `22-26px`
- Nội dung thường: `16-18px`
- Meta label: `12-13px`, viết hoa, tracking rộng

## Bảng màu

- Nền chính: `#F5F7F4`
- Surface: `#FFFFFF` và `rgba(255,255,255,0.88)`
- Chữ chính: `#10231F`
- Chữ phụ: `#46615A`
- Màu nhấn chính: `#0F766E`
- Màu phụ: `#0F5F94`
- Accent: `#B88746`
- Border: `rgba(16,35,31,0.08)`

## Thành phần giao diện chính

### Dashboard
- Hiển thị số site khỏe, số report phân tán, mode transfer, bảng nhân bản.
- Dùng card lớn, số to, nhãn nhỏ.

### Bảng report
- Hiển thị rõ cột và dữ liệu.
- Có trạng thái rỗng khi chưa chọn query.
- Màu header nhẹ, dễ đọc trên máy chiếu.

### Form chuyển tiền
- Tách rõ site nguồn, tài khoản nguồn, site đích, tài khoản đích, số tiền.
- Vùng thông báo lỗi phải rõ ràng.
- Nút CTA màu teal để người xem nhận diện nhanh.

### Log giao dịch
- Dùng badge cho các trạng thái `INIT`, `PREPARED`, `COMMITTED`, `ABORTED`.
- Mỗi card log cần nhìn rõ nguồn, đích và bước hiện tại.

## Accessibility

- Đảm bảo tương phản chữ đủ cao.
- Có focus state rõ ràng cho nút, input, select.
- Không dùng màu làm dấu hiệu duy nhất.
- Tôn trọng `prefers-reduced-motion`.

## Ghi chú thực dụng

- Ưu tiên sự rõ ràng khi demo hơn hiệu ứng phức tạp.
- Không thêm chart hoặc animation nặng nếu không tăng giá trị học thuật.
- Nếu thêm icon, dùng SVG đồng bộ, không dùng emoji.
