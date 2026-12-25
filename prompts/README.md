# Tiến độ prompt

Luồng: `backlog/` → `progress/` → `completed/`. Move cùng file, giữ ID; không sao chép thành nhiều trạng thái. Việc bị chặn vẫn ở `progress/`, ghi lý do/bước tiếp theo. Dùng [mẫu](TEMPLATE.md).

| ID | Công việc | Trạng thái |
| --- | --- | --- |
| [001](completed/001-project-context.md) | Tài liệu và quy trình prompt | Hoàn tất |
| [002](completed/002-mongo40-local-cicd.md) | MongoDB 4.0, local, nền tảng CI/CD | Hoàn tất; chưa deploy public |
| [003](completed/003-fix-bug-not_show_usaged.md) | Sửa dung lượng và tên tệp tiếng Việt | Hoàn tất |
| [004](completed/004-fix-bug-not-alert-when-upload.md) | Cảnh báo dung lượng trước khi upload | Hoàn tất |
| [005](completed/005-build_RBAC_feature.md) | RBAC, quản trị quota/tệp, hồ sơ và avatar | Hoàn tất; xem logscontext/005-rbac.md |
| [006](completed/006-build_sharing_file_and_user_group_feature.md) | Bạn bè, nhóm, chia sẻ tệp và quản trị | Hoàn tất; xem logscontext/006-collaboration.md |
| [007](progress/007-build_GOOGLE_auth_feature.md) | Google Login, xác thực email và OTP | Code đã chuẩn bị; chờ SMTP/Google và UI thực tế |
| [008](progress/008-themes-mode-feature.md) | DND Drop Space, 5 theme và dark/light | Code/test đạt; chờ kiểm tra UI trong browser |
| [008-1](progress/008-1-rebuild-UI-themes-dark-light-mode.md) | Rebuild UI, design tokens và Light/Dark/System | Code/build/lint/theme đạt; chờ kiểm tra trực quan màn hình |
| [009](progress/009-build_workflow_github-VPS-deploy.md) | Production CI/CD nền tảng | Thiết kế bốn service cũ được 011 thay thế; chưa nghiệm thu GitHub/VPS |
| [010](backlog/010-production-release.md) | Đưa public, kiểm tra backup/restore | Chờ hạ tầng và nghiệm thu |
| [010-i18n](progress/010-multi-language.md) | Đa ngôn ngữ cho website | Code/build/lint/translation đạt; chờ kiểm tra trực quan vi/en/zh-CN |
| [010-1](completed/010-1-fix-multi-language.md) | Sửa UI hiện key thay vì bản dịch | Hoàn tất code; runtime 9 locale, build Node 22 đạt; chưa push/deploy VPS |
| [011](progress/011-cicd-refactor-workflow.md) | Production app-only trên Traefik, MongoDB 4.0/MinIO dùng chung | Code/config local đã chuẩn bị; chờ xác nhận hạ tầng và kiểm tra GitHub/VPS |
| [012](progress/012-trash-integrity.md) | Khôi phục và dọn thùng rác | Đạt kiểm thử mô phỏng, chờ tích hợp |
| [013](progress/013-google-password.md) | Đặt mật khẩu cho tài khoản Google | Đã kiểm tra mô phỏng, chờ tích hợp |

Code ban đầu ở commit `860f085`; không dựng lại lịch sử prompt chưa tồn tại.
