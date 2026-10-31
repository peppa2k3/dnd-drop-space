# 005 — Xây dựng hệ thống RBAC

- Mục tiêu: xây dựng Google verification cho hệ thống, mọi tài khoản đăng kí đều cần xác thực bằng email thật,Email OTP	Verify email / login / forgot password và Google Login
- Tái hiện: đăng nhập tạo tài khoản bằng google
- Phạm vi: "/backend", "/frontend", các biến môi trường để tham khảo và đã chạy thật tại @.env và @.env.example
- Rủi ro dữ liệu: bỏ qua xác thực với admin vì admin cần setup thủ công

## Tiêu chí hoàn tất

- [x] đảm bảo mọi user cần đăng kí bằng gmail , sau đó đăng nhập bằng mail/password hoặc  Google Login
- [x] Lấy email thật,Email OTP	Verify email / login / forgot password
- [x] Thông tin user được lấy từ google nếu dùng Google Login
- [x] Kiểm tra, cập nhật tiến độ, chuyển prompt vào `completed/` và commit.

## Kết quả

- tính năng cần hoạt động đúng logic 
- Commit: 
