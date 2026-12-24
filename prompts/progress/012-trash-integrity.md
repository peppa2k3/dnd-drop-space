# 012 — Khôi phục và dọn thùng rác

- Mục tiêu sửa ba lỗi khi khôi phục, xóa thư mục và gặp lỗi MinIO.
- Phạm vi backend và kiểm thử. Không triển khai hoặc thao tác dữ liệu thật.
- Trước triển khai sao lưu đồng bộ MongoDB và MinIO. Khi rollback, dừng tác vụ dọn rác và xử lý các bản ghi deletionPending trước khi dùng lại code cũ. Revert code không khôi phục được object đã xóa.

## Tiêu chí và kết quả

- [x] Kiểm tra lại trạng thái khi xóa và khôi phục. Xóa từng object trước khi xóa liên kết và bản ghi. Nếu trả 503, thử xóa vĩnh viễn lại sau khi MinIO hoạt động. Tác vụ định kỳ cũng thử lại các mục đủ tuổi.
- [x] Khôi phục về gốc khi mất thư mục. Giữ thời hạn của các mục đã xóa trước đó.
- [x] npm run test:trash trong backend đạt 8/8 với dữ liệu giả. Kiểm tra cú pháp các module đã tải đạt.
- [ ] Chạy smoke và collaboration trên MongoDB 4.0 và MinIO thử nghiệm. Môi trường hiện tại thiếu Docker.
