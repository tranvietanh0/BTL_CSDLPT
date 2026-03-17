# Báo cáo nghiên cứu: Giao dịch phân tán cho hệ thống quản lý ngân hàng phân tán
Thời điểm nghiên cứu: 2026-03-17

## Mục tiêu
Tập trung vào 5 điểm phục vụ đồ án demo: quy trình chuyển tiền liên chi nhánh, mô phỏng 2PC đúng bản chất, kiểm soát đồng thời, xử lý lỗi site/network, và lựa chọn kiến trúc triển khai khả thi.

## Kết luận nhanh
- Với đồ án sinh viên, nên mô hình hóa mỗi chi nhánh như một resource manager độc lập, nhưng coordinator đặt trong ứng dụng.
- Nếu ưu tiên demo ổn định: nên mô phỏng logic 2PC trong một ứng dụng, có nhật ký giao dịch, có trạng thái `INIT -> PREPARED -> COMMITTED/ABORTED`, hơn là cố làm 2PC phân tán đầy đủ giữa nhiều DB.
- Nếu muốn tăng tính thuyết phục học thuật: có thể dựng 2-3 PostgreSQL instance và dùng `PREPARE TRANSACTION`/`COMMIT PREPARED` ở mức tối thiểu cho riêng ca chuyển tiền liên chi nhánh.
- Không nên cố giải quyết mọi bài toán phân tán thật; nên giới hạn phạm vi vào một ca nghiệp vụ quan trọng, demo được lỗi và phục hồi được.

## 1. Quy trình chuyển tiền liên chi nhánh
Ví dụ: khách hàng A ở HN chuyển 5 triệu cho B ở DN.
1. Ứng dụng tạo `global_txn_id`, ghi log `INIT`.
2. Coordinator kiểm tra đầu vào: tài khoản tồn tại, khác nhau, đủ tiền, chưa trùng idempotency key.
3. Participant nguồn khóa tài khoản A; participant đích khóa tài khoản B.
4. Pha prepare: nguồn ghi pending debit, đích ghi pending credit; mỗi site trả `VOTE_COMMIT` hoặc `VOTE_ABORT`.
5. Nếu mọi site cùng `VOTE_COMMIT`, coordinator ghi `GLOBAL_COMMIT` rồi phát lệnh commit.
6. Nếu có ít nhất một `VOTE_ABORT` hoặc timeout trước khi đủ phiếu, coordinator ghi `GLOBAL_ABORT` rồi phát lệnh rollback.
7. Khi tất cả ACK xong, log chuyển sang `DONE`.
Điểm phải giữ đúng bản chất:
- Tiền không được trừ thật ở site nguồn trước khi biết site đích cũng sẵn sàng.
- Trạng thái prepared phải bền vững và có thể commit/rollback lại sau crash.
- Mỗi giao dịch phải truy vết được theo `global_txn_id`.

## 2. Cách mô phỏng two-phase commit đơn giản nhưng đúng bản chất
Mô hình tối thiểu nên có 3 thành phần: `Coordinator`, `Participant`, `Transaction log`.
Pha 1 - Prepare:
- Coordinator gửi yêu cầu prepare cho các participant.
- Participant kiểm tra điều kiện commit, khóa dữ liệu liên quan, ghi log local `PREPARED`, nhưng chưa áp dụng kết quả cuối cùng ra số dư hiển thị chính thức.
- Participant trả một trong 3 kết quả: `COMMIT`, `ABORT`, `READ_ONLY`.
Pha 2 - Decision:
- Nếu tất cả `COMMIT/READ_ONLY` thì coordinator ghi `GLOBAL_COMMIT` rồi mới gửi commit.
- Chỉ cần 1 `ABORT` hoặc timeout ở pha prepare thì coordinator ghi `GLOBAL_ABORT` rồi gửi rollback.
- Participant khi nhận quyết định sẽ finalize local state và giải phóng lock.
Để mô phỏng đúng bản chất mà vẫn dễ demo:
- Dùng bảng/log trạng thái thay vì chỉ gọi hàm rồi `try/catch`.
- Cho phép một giao dịch dừng ở trạng thái `PREPARED` để demo `in-doubt transaction`.
- Có màn hình/admin command cho `retry decision`, `force rollback`, `replay recovery`.
Không nên làm:
- Trừ tiền ở nơi gửi rồi mới cộng tiền nơi nhận theo kiểu 2 API độc lập không có prepare log.
- Xem 2PC chỉ là gọi 2 transaction nối tiếp; cách đó không thể phục hồi đúng sau crash.

## 3. Chiến lược kiểm soát đồng thời phù hợp cho đồ án sinh viên
Khuyến nghị thực dụng nhất: khóa bi quan mức dòng cho các tài khoản bị tác động, cộng với thứ tự khóa nhất quán.
- Mỗi giao dịch chuyển tiền khóa hai tài khoản theo thứ tự cố định, ví dụ theo `account_id` tăng dần, để giảm deadlock.
- Chỉ khóa đúng các dòng tài khoản tham gia, không khóa cả bảng hay cả chi nhánh.
- Giữ transaction ngắn; không chờ input người dùng trong lúc đang mở transaction.
- Dùng `READ COMMITTED` + `SELECT ... FOR UPDATE` là đủ cho demo; đơn giản hơn `SERIALIZABLE`.
- Nếu gặp deadlock/serialization failure thì retry toàn bộ giao dịch 2-3 lần.
Vì sao không ưu tiên optimistic locking:
- Chuyển tiền là nghiệp vụ cập nhật mạnh, xung đột dễ xảy ra.
- Pha retry của optimistic locking làm demo khó giải thích hơn.
- Khóa mức dòng trực quan hơn khi trình bày với giảng viên.

## 4. Tình huống lỗi site/network và cách phục hồi hợp lý
Các ca nên demo:
1. Lỗi trước khi participant prepare xong: vote fail/timeout, coordinator chọn `GLOBAL_ABORT`; khi site sống lại chỉ dọn pending local nếu có.
2. Lỗi sau khi participant đã `PREPARED`, nhưng trước khi nhận quyết định cuối: giao dịch thành `in-doubt`; site đọc local log và coordinator log, nếu coordinator đã ghi `GLOBAL_COMMIT` thì commit, ngược lại rollback.
3. Coordinator crash sau khi đã ghi quyết định nhưng chưa gửi hết cho mọi site: một số site đã commit, số khác còn prepared; khi coordinator khởi động lại phải quét log `GLOBAL_COMMIT/GLOBAL_ABORT` chưa hoàn tất và gửi lại quyết định.
4. Mất mạng tạm thời giữa coordinator và participant: không được tự ý đoán commit hay rollback nếu participant đã prepared; quyết định cuối phải lấy từ durable log của coordinator.
5. Participant crash sau khi nhận commit nhưng trước khi trả ACK: có thể đã commit local nhưng coordinator chưa biết; khi participant lên lại, đọc local log và gửi lại ACK hoặc trạng thái thực tế.
Nguyên tắc phục hồi phù hợp cho đồ án:
- Quyết định toàn cục chỉ tin theo log bền vững của coordinator.
- Site đã `PREPARED` thì không tự rollback chỉ vì timeout ngắn.
- Mọi thao tác recovery phải idempotent: gọi lại commit/rollback nhiều lần vẫn an toàn.

## 5. So sánh: nhiều PostgreSQL instance vs mô phỏng logic trong một ứng dụng
### A. Nhiều PostgreSQL instance
Ưu điểm:
- Sát tinh thần hệ phân tán hơn; mỗi chi nhánh là DB riêng.
- Demo 2PC thuyết phục hơn nếu dùng được prepared transaction thật.
- Dễ nói về site failure, network partition, in-doubt transaction.
Nhược điểm:
- Dựng môi trường phức tạp hơn; debug kết nối, config `max_prepared_transactions`, xử lý cleanup khó hơn.
- PostgreSQL cảnh báo prepared transaction không nên để lâu vì giữ lock và cản `VACUUM`.
- Dễ sa vào vấn đề vận hành thay vì mục tiêu học thuật.
### B. Mô phỏng logic trong một ứng dụng
Ưu điểm:
- Dễ làm, dễ kiểm soát demo, dễ cài cơ chế log và recovery.
- Có thể mô phỏng đủ bản chất 2PC bằng state machine và durable log.
- Phù hợp thời gian ngắn, ít rủi ro demo hỏng vì hạ tầng.
Nhược điểm:
- Ít thật hơn về mặt hạ tầng.
- Không phản ánh đầy đủ lỗi kết nối DB độc lập nếu mọi thứ chung một process.

## Khuyến nghị thực dụng cho đồ án demo được
- Mức 1 - Khuyến nghị mạnh nhất: 1 ứng dụng + 1 DB hoặc 1 ứng dụng + nhiều schema, nhưng mô phỏng mỗi chi nhánh như participant riêng, có transaction log toàn cục, local pending record, retry/recovery UI. Đây là phương án dễ demo thành công nhất.
- Mức 2 - Nếu nhóm khá: 1 coordinator app + 2 PostgreSQL instance cho 2 chi nhánh, chỉ áp dụng 2PC cho nghiệp vụ chuyển tiền liên chi nhánh; các chức năng khác giữ local transaction bình thường.
Scope demo nên có đúng 4 tình huống: chuyển tiền thành công liên chi nhánh; một chi nhánh abort vì không đủ số dư; participant crash sau prepare tạo `in-doubt`; coordinator restart và replay log để hoàn tất commit/rollback.
Nếu phải chốt một kiến trúc để làm nhanh mà vẫn đúng chất đề tài: chọn mô phỏng 2PC logic trong ứng dụng, có log bền vững, có lock mức dòng, có recovery command. Sau đó trình bày thêm phương án mở rộng sang nhiều PostgreSQL instance như hướng phát triển.

## Nguồn tham khảo chính
- PostgreSQL 18, `PREPARE TRANSACTION`: https://www.postgresql.org/docs/current/sql-prepare-transaction.html
- PostgreSQL 18, `Two-Phase Transactions`: https://www.postgresql.org/docs/current/two-phase.html
- PostgreSQL 18, `Explicit Locking`: https://www.postgresql.org/docs/current/explicit-locking.html
- PostgreSQL 18, `Transaction Isolation`: https://www.postgresql.org/docs/current/transaction-iso.html
- Oracle Database 23, `Distributed Transactions Concepts`: https://docs.oracle.com/en/database/oracle/oracle-database/23/admin/distributed-transactions-concepts.html
