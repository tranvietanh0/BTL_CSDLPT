# Design Guidelines

## Huong thi giac

- Phong cach: fintech sach, tin cay, hien dai, co chut editorial de tranh giao dien qua generic.
- Cam xuc: minh bach, on dinh, co kiem soat.
- Khong dung dark mode lam mac dinh, khong dung tong mau tim.

## Typography

- Heading: `Libre Bodoni`
- Body/UI: `Public Sans`
- Ty le co chu:
  - Hero title: `56-76px`
  - Section title: `30-38px`
  - Card title: `22-26px`
  - Body: `16-18px`
  - Meta label: `12-13px`, chu hoa, tracking rong

## Bang mau

- Nen chinh: `#F5F7F4`
- Surface: `#FFFFFF` va `rgba(255,255,255,0.88)`
- Text chinh: `#10231F`
- Text phu: `#46615A`
- Primary trust teal: `#0F766E`
- Secondary finance blue: `#0F5F94`
- Gold accent: `#B88746`
- Border: `rgba(16,35,31,0.08)`

## Layout

- Hero lon o dau trang, 2 cot: thong diep + metric.
- Grid 12 cot cho desktop, rut ve 1 cot tren mobile.
- Card tron `22-28px`, shadow mem, background ban trong suot nhe.
- Dung nhieu khoang trang, khong nhet bang bieu sat nhau.

## Thanh phan chinh cho phase sau

### Dashboard cards
- Hien site count, so du tong hop, giao dich lien chi nhanh, canh bao rollback.
- So dung trong card nen lon, label nho va uppercase.

### Query table
- Header sticky nhe neu can.
- Mau dong hover rat nhe, khong doi layout.
- Co empty state ro rang.

### Transfer form
- Tach 2 cot nguon/dich tren desktop, 1 cot tren mobile.
- O so tien to, ro, co helper text va vung hien error bang `role=alert`.
- Nut CTA mau teal, nut secondary mau blue nhat.

### Log timeline
- Hien cac trang thai `INIT`, `PREPARED`, `COMMITTED`, `ABORTED` theo chip/tag.
- Trang thai loi dung warm red, khong dung mau qua gay gat.

## Motion

- Fade/slide nhe khi load card: `180-240ms`
- Hover chi doi bong do va vi tri `-1px`, khong scale manh.
- Ton trong `prefers-reduced-motion`

## Accessibility

- Contrast toi thieu `4.5:1`
- Form error dung `role=alert`
- Alt text cho image co y nghia
- Focus state ro rang cho button, link, input
- Khong dung mau la dau hieu duy nhat cho trang thai

## Ghi chu implementation

- Uu tien CSS variables de giu nhat quan.
- Co the them chart sau, nhung phase dau chi can card, table, form, timeline.
- Neu them icon, dung SVG dong bo, khong dung emoji.
