# Phase 04 - Bao cao, huong dan chay va dong goi nop bai

## Context links
- `docs/tech-stack.md`
- `plans/he-thong-quan-ly-ngan-hang-phan-tan/research/260317-bao-cao-phan-manh-va-nhan-ban-du-lieu-ngan-hang.md`
- `plans/he-thong-quan-ly-ngan-hang-phan-tan/research/260317-giao-dich-phan-tan.md`
- `plans/distributed-banking-system/research/260317-tech-stack-he-thong-quan-ly-ngan-hang-phan-tan.md`

## Overview
- Date: `2026-03-17`
- Priority: `P1`
- Status: `DONE`
- Completed at: `2026-03-19 12:13:04+07:00`

## Key Insights
- Do an sinh vien thuong mat diem o phan trinh bay va ban giao, khong phai vi thieu cong nghe.
- Bao cao can trung thuc ve trade-off: query phan tan dung FDW, giao dich lien site dung coordinator app-level vi tranh scope qua tay.
- README va script demo tot se giam rui ro live demo loi.

## Requirements
- Co README huong dan chay tu dau bang Docker Compose.
- Co bao cao tom tat hoac tai lieu docs gom: luoc do toan cuc, fragmentation/allocation, 5 query phan tan, 1 giao dich lien chi nhanh, danh gia ket qua, trade-offs.
- Co script demo 5-7 phut va checklist nop GitHub.
- Co du lieu mau, hinh minh hoa, va bang phan cong neu mon hoc yeu cau.

## Architecture
- Tai lieu hoa theo huong progressive disclosure:
  - `README.md`: cach chay nhanh.
  - `docs/architecture.md`: kien truc, site, data ownership.
  - `docs/demo-script.md`: thu tu demo.
  - `docs/report-outline.md`: khung bao cao de viet ban nop/slide.
- Bao cao can noi ro phan nao la local, phan nao la distributed, phan nao la mo phong co chu dich.

## Related code files
- `README.md`
- `docs/architecture.md`
- `docs/demo-script.md`
- `docs/report-outline.md`
- `docs/queries.md`
- `docs/runbook.md`

## Implementation Steps
1. Viet README chay nhanh va reset du lieu.
2. Tong hop tai lieu kien truc, fragmentation, allocation, query, transfer flow.
3. Tao demo script va checklist truoc khi quay/nop.
4. Don dep repo, bo file rac, kiem tra secrets, chot cau truc GitHub.
5. Soat lai toan bo checklist de bai truoc khi nop.

## Todo list
- [x] Viet README va runbook.
- [x] Viet tai lieu kien truc va queries.
- [x] Tao demo script 5-7 phut.
- [x] Tao checklist nop bai GitHub.
- [x] Soat secrets, file thua, log tam.

## Success Criteria
- Nguoi khac clone repo va chay duoc theo README.
- Bao cao va demo script cover du checklist de bai.
- Repo sach, de nop, de giang vien review.

## Risk Assessment
- Neu tai lieu viet muon, nhom de co code nhung khong biet trinh bay luoc do va trade-off.
- Neu khong chot demo script, live demo de sa vao thao tac loang va vuot thoi gian.

## Security Considerations
- Kiem tra repo khong commit `.env`, dump DB that, hay secret local.
- Neu quay demo, can an thong tin nhay cam trong terminal/env.

## Next steps
- Khong con phase mo; chuyen sang trang thai ban giao/nop bai va chi mo lai neu user yeu cau change sau nghiem thu.
