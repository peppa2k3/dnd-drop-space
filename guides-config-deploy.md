# Hướng Dẫn Cấu Hình SSH Key Cho GitHub Actions & Sửa Lỗi Phân Quyền Deploy VPS

Tài liệu này tổng hợp toàn bộ quy trình cấu hình xác thực SSH bằng cặp key mới giữa máy cá nhân (Windows), GitHub Actions và VPS (Linux), cùng với các bước khắc phục lỗi phân quyền file môi trường `backend.env`.

---

## Phần 1: Cấu Hình SSH Key Cho Tài Khoản `deploy`

### Quy Trình Tổng Quan
1. **Windows**: Tạo SSH Key pair.
2. **GitHub Secrets**: Lưu trữ Private Key (`VPS_SSH_PRIVATE_KEY`).
3. **VPS Linux**: Thêm Public Key vào `/home/deploy/.ssh/authorized_keys`.

---

### Bước 1: Tạo SSH Key Trên Windows

Mở **PowerShell** trên máy cá nhân và chạy lệnh:

```powershell
ssh-keygen -t ed25519 -C "github-actions-deploy" -f "$env:USERPROFILE\.ssh\github_actions_deploy"
```

* **Passphrase**: Nhấn `Enter` 2 lần để bỏ trống passphrase (bắt buộc đối với CI/CD tự động).

**Kết quả tạo ra 2 file:**
| File | Loại Key | Công dụng |
| :--- | :--- | :--- |
| `github_actions_deploy` | **Private Key** | Lưu trữ bí mật trong GitHub Secrets |
| `github_actions_deploy.pub` | **Public Key** | Đưa lên VPS Linux |

---

### Bước 2: Lấy Nội Dung Public Key

Chạy lệnh trong PowerShell:

```powershell
Get-Content "$env:USERPROFILE\.ssh\github_actions_deploy.pub"
```

> **Kết quả mẫu:**  
> `ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAA... github-actions-deploy`  
> *(Copy toàn bộ dòng này)*

---

### Bước 3: Đưa Public Key Lên VPS Linux

Đăng nhập vào VPS bằng tài khoản root hoặc sudoer:

1. **Tạo thư mục và file chứa key:**
   ```bash
   mkdir -p /home/deploy/.ssh
   nano /home/deploy/.ssh/authorized_keys
   ```
2. Dán nội dung **Public Key** đã copy ở Bước 2 vào file, sau đó lưu lại (`Ctrl + O`, `Enter`, `Ctrl + X`).

3. **Phân quyền chuẩn cho thư mục SSH:**
   ```bash
   chown -R deploy:deploy /home/deploy/.ssh
   chmod 700 /home/deploy/.ssh
   chmod 600 /home/deploy/.ssh/authorized_keys
   ```

4. **Kiểm tra sự tồn tại của user `deploy`:**
   ```bash
   id deploy
   ```

5. **Kiểm tra cấu hình SSH Daemon:**
   ```bash
   sshd -T | grep -E 'pubkeyauthentication|authorizedkeysfile'
   ```
   *Nếu `PubkeyAuthentication` là `no`, chỉnh sửa `/etc/ssh/sshd_config` thành `PubkeyAuthentication yes` và reload dịch vụ:*
   ```bash
   sudo sshd -t && sudo systemctl reload ssh
   ```

---

### Bước 4: Thêm Private Key Vào GitHub Secrets

1. Lấy nội dung **Private Key** trên Windows:
   ```powershell
   Get-Content "$env:USERPROFILE\.ssh\github_actions_deploy"
   ```
   *(Copy toàn bộ nội dung bao gồm cả 2 dòng `-----BEGIN OPENSSH PRIVATE KEY-----` và `-----END OPENSSH PRIVATE KEY-----`)*

2. Truy cập repository trên **GitHub**:
   * Vào **Settings** $\rightarrow$ **Secrets and variables** $\rightarrow$ **Actions**.
   * Chọn **New repository secret**.

3. Khai báo các biến Secrets:
   | Name | Value |
   | :--- | :--- |
   | `VPS_HOST` | `dangngochai.io.vn` |
   | `VPS_USER` | `deploy` |
   | `VPS_SSH_PRIVATE_KEY` | *(Nội dung Private Key)* |

---

### Bước 5: Kiểm Tra Đăng Nhập SSH Từ Máy Cụm Windows

Trên Windows PowerShell, kiểm tra kết nối trực tiếp tới VPS:

```powershell
ssh -i "$env:USERPROFILE\.ssh\github_actions_deploy" deploy@dangngochai.io.vn
```

---

### Bước 6: Cấu Hình GitHub Actions Workflow Mẫu

```yaml
name: Deploy to VPS

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: SSH and Deploy
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USER }}
          key: ${{ secrets.VPS_SSH_PRIVATE_KEY }}
          port: 22
          script: |
            whoami
            docker ps
```

---

## Phần 2: Sửa Lỗi "backend.env must not be readable by group/others"

### Nguyên Nhân
File `/opt/dnd-drop-space/shared/backend.env` hiện tại đang ở chế độ phân quyền `664` (`-rw-rw-r--`), cho phép nhóm (`group`) và người dùng khác (`others`) đọc file chứa thông tin nhạy cảm. Script deploy yêu cầu nghiêm ngặt quyền truy cập chỉ dành riêng cho **Owner** (`600`).

---

### Bước Khắc Phục Trên VPS

Chạy chuỗi lệnh sau với quyền quản trị trên VPS Linux:

```bash
# 1. Đảm bảo owner sở hữu thư mục shared và file backend.env là user deploy
sudo chown -R deploy:deploy /opt/dnd-drop-space/shared

# 2. Phân quyền thư mục shared
sudo chmod 700 /opt/dnd-drop-space/shared

# 3. Phân quyền riêng tư tối đa cho file env (chỉ Owner có quyền đọc/ghi)
sudo chmod 600 /opt/dnd-drop-space/shared/backend.env
```

### Kiểm Tra Lại Kết Quả

Chạy lệnh:
```bash
ls -l /opt/dnd-drop-space/shared/backend.env
```

**Kết quả mong muốn:**
```text
-rw------- 1 deploy deploy 1536 Oct 31 11:57 backend.env
```

| Quyền | Quyền hạn giải thích |
| :--- | :--- |
| **Owner (`deploy`)** | Đọc + Ghi (`rw-`) |
| **Group (`deploy`)** | Không có quyền (`---`) |
| **Others** | Không có quyền (`---`) |

---

## Các Lưu Ý Bảo Mật Tóm Tắt

1. **Private Key**: Tuyệt đối **không** commit lên GitHub Repository. Chỉ lưu duy nhất trong **GitHub Secrets**.
2. **Public Key**: An toàn khi đưa lên VPS (`/home/deploy/.ssh/authorized_keys`).
3. **CI/CD Script**: Nếu workflow tự động sinh ra/cập nhật file `.env`, luôn thêm dòng lệnh `chmod 600 /path/to/.env` ở cuối script để tránh tái diễn lỗi permissions.