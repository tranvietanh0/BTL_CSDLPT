# Tech stack đã chọn

## Stack chính

- Database: `PostgreSQL 16`
- Phân tán truy vấn: `postgres_fdw`
- Hạ tầng mô phỏng: `Docker Compose`
- Backend: `Node.js + Express`
- Frontend: `HTML + CSS + JavaScript`
- Kiểm thử: `node:test`, `supertest`, `pg`

## Vì sao chọn stack này

- Dễ dựng 3 site thật để bám đúng đề bài.
- PostgreSQL có `postgres_fdw`, phù hợp để minh họa truy vấn phân tán.
- Node.js đủ nhẹ để làm API và coordinator cho giao dịch liên chi nhánh.
- Frontend tĩnh giúp tiết kiệm thời gian, tập trung vào phần học thuật.

## Những gì cố tình không làm

- Không làm microservices.
- Không làm auth.
- Không làm message broker.
- Không làm CI/CD phức tạp.

## Kết luận

Đây là stack thực dụng, vừa đủ mạnh để đạt yêu cầu môn học, vừa đủ gọn để triển khai và demo trong thời gian sinh viên.
