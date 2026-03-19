# Báo cáo ngắn: lỗi spec-alignment do Docker exec

- Ngữ cảnh: lỗi xuất hiện trước khi chạy assertion của `backend/test/spec-alignment.test.js`, ngay ở block `test.before(...)` khi apply FDW cho site ĐN.
- Điểm fail: `docker compose exec -T postgres-dn psql -U postgres -d bank_dn -f /workspace/sql/fdw/dn-fdw.sql`.

## Root cause

- Đây không phải lỗi từ banking operations, FDW SQL, hay dữ liệu test.
- Lỗi nằm ở cách gọi lệnh Docker hiện tại: dùng `docker compose exec` + truyền path file SQL trong container qua `-f /workspace/...`.
- Pattern này phụ thuộc mạnh vào local shell / Docker Desktop / compose plugin trên Windows. Repo hiện có thêm dấu hiệu môi trường dễ vỡ:
  - tất cả Postgres test đều gọi cùng pattern này;
  - script shell đã phải thêm `MSYS_NO_PATHCONV=1` để né path conversion;
  - khi chạy từ Git Bash, `/workspace/...` bị đổi thành `C:/Program Files/Git/workspace/...`;
  - lỗi tester `fatal error: out of memory allocating heap arena map` là panic từ `docker compose` (Go runtime), không phải từ Postgres.
- Kết luận: test fail do lớp orchestration `docker compose exec`/path handling ở local env, không phải do logic mới thêm.

## File cần đổi

- Bắt buộc để sửa case đang fail:
  - `backend/test/spec-alignment.test.js`
- Nên đổi luôn để local demo/testing ổn định đồng nhất:
  - `backend/test/phase-02-db.test.js`
  - `backend/test/phase-03-api.test.js`
  - `scripts/apply-fdw.ps1`
  - `scripts/apply-fdw.sh`
  - `scripts/verify-phase-02.ps1`
  - `scripts/verify-phase-02.sh`

## Safest minimal fix

- Không đổi SQL FDW.
- Không đổi banking code.
- Không cần đổi `docker-compose.yml`.
- Thay toàn bộ pattern:
  - `docker compose exec -T <service> psql ... -f /workspace/...sql`
- Bằng pattern ổn định hơn:
  - đọc file SQL từ host;
  - pipe nội dung vào stdin của `psql`;
  - gọi `docker exec -i <container_name> psql -U postgres -d <db>`.

## Vì sao fix này an toàn nhất

- Bỏ dependency vào compose exec plugin => né đúng lớp đang panic.
- Bỏ dependency vào `/workspace/...` path => né path conversion của Git Bash/MSYS/PowerShell.
- Giữ nguyên SQL hiện có => rủi ro rất thấp, không đụng logic nghiệp vụ.
- Repo đã khai báo `container_name` cố định (`bank-site-hn`, `bank-site-dn`, `bank-site-hcm`), nên `docker exec` dùng được ngay.

## Cách sửa cụ thể

- Trong test JS: tạo helper kiểu `applySql(containerName, database, sqlFilePath)` dùng `fs.readFileSync(...)` + `execFileSync('docker', ['exec', '-i', containerName, 'psql', ...], { input: sql })`.
- Trong script PowerShell/Bash: dùng pipe từ host file vào `docker exec -i ... psql`, không dùng `-f /workspace/...` nữa.

## Mức tin cậy

- Cao cho root cause cấp local/test harness.
- Trung bình-cao cho fix đề xuất vì nó cắt đúng 2 điểm dễ vỡ: compose exec và path nội bộ `/workspace/...`.

## Câu hỏi còn mở

- Tester chạy qua PowerShell, CMD, hay Git Bash? Điều này quyết định lỗi phụ là path conversion hay compose plugin panic, nhưng không đổi hướng fix.
- Máy tester dùng Docker Desktop/Compose version nào? Chỉ cần nếu muốn truy tận môi trường gây panic, không cần cho fix tối thiểu.
