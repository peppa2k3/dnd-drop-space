# 013 — Đặt mật khẩu lần đầu sau đăng nhập Google

- Phạm vi API auth, trang hồ sơ và kiểm thử. Giữ liên kết Google, không tạo tài khoản mới.
- Không thay đổi schema hoặc di chuyển dữ liệu. Revert code vẫn giữ mật khẩu đã đặt.

## Kiểm tra

- [x] Chỉ đặt lần đầu cho chính tài khoản đã xác thực. Dùng phiên Google trong 10 phút hoặc xác nhận lại đúng tài khoản sau khi refresh.
- [x] Kiểm tra cú pháp Node, JSX qua TypeScript và khóa dịch hồ sơ 9 ngôn ngữ.
- [x] Chạy mô phỏng controller với bcryptjs thật, MongoDB, JWT và Google giả lập. Đạt đăng nhập hai cách cùng ID, từ chối sai mật khẩu, sai tài khoản và ngăn ghi đè khi đặt đồng thời.
- [ ] Chạy npm run test:auth trong backend với MongoDB 4.0, build frontend và kiểm tra Google thật. Môi trường thiếu Docker và bộ phụ thuộc đầy đủ.
