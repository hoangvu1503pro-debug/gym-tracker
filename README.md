# GYM TRACKER – Quản lý lịch tập Gym cá nhân

Node.js + Express + EJS + MySQL + Chart.js. Không cần MySQL Workbench.

## Cần cài trước
1. Visual Studio Code: https://code.visualstudio.com
2. Node.js (bản LTS): https://nodejs.org
3. Git: https://git-scm.com
4. MySQL Server: https://dev.mysql.com/downloads/  (nhớ mật khẩu root khi cài)

## Chạy website (Windows)
1. Giải nén, mở VS Code → File → Open Folder → chọn thư mục `gym-website`.
2. Mở Terminal (Ctrl + `), chọn loại **Command Prompt** ở mũi tên cạnh dấu +.
3. Cài thư viện:

       npm install

4. Tạo file cấu hình:

       copy .env.example .env

   Mở `.env`, sửa `DB_PASSWORD` thành mật khẩu MySQL của bạn và đổi `SESSION_SECRET`.
5. Tạo database (thay cho Workbench):

       npm run db:init

6. (Không bắt buộc) Tạo dữ liệu mẫu, đăng nhập bằng `demo@gym.vn` / `123456`:

       npm run db:demo

7. Chạy:

       npm start

   Mở http://localhost:3000. Dừng bằng Ctrl + C. Cũng có thể bấm F5 trong VS Code.

macOS / Linux: thay `copy` bằng `cp`.

## Lỗi thường gặp
| Thông báo | Cách xử lý |
|---|---|
| `ECONNREFUSED ...3306` | MySQL chưa chạy. Mở `services.msc`, Start dịch vụ MySQL (thường là `MySQL80` hoặc `MySQL84`). |
| `Access denied for user` | Sai `DB_USER` hoặc `DB_PASSWORD` trong `.env`. |
| `npm.ps1 cannot be loaded` | Đang dùng PowerShell. Chuyển terminal sang Command Prompt. |
| `EADDRINUSE` | Cổng 3000 đang bận. Đổi `PORT=3001` trong `.env`. |

Nếu dùng XAMPP thay cho MySQL Server: bật MySQL trong XAMPP, để `DB_PASSWORD=` trống.

## Xem database không cần Workbench

    mysql -u root -p
    USE gym_tracker;
    SHOW TABLES;
    SELECT * FROM users;

Nếu máy báo không tìm thấy lệnh `mysql`, mở "MySQL Command Line Client" từ Start Menu.

## Đưa lên GitHub bằng Git
Tạo một repository trống trên github.com, rồi chạy trong thư mục dự án:

    git init
    git add .
    git commit -m "Gym Tracker phien ban dau"
    git branch -M main
    git remote add origin https://github.com/TEN_CUA_BAN/gym-website.git
    git push -u origin main

Lần đầu dùng Git cần khai báo tên:
`git config --global user.name "Ten"` và `git config --global user.email "email@cua.ban"`.
File `.env` (có mật khẩu) đã được `.gitignore` nên không bị đẩy lên.

## Cấu trúc
    config/       kết nối MySQL
    controllers/  xử lý chức năng
    models/       truy vấn database
    routes/       đường dẫn
    views/        giao diện EJS
    public/       CSS, JavaScript, ảnh tải lên
    database/     schema.sql, tạo bảng, dữ liệu mẫu

## Giới hạn
- Nhắc nhở hiển thị trong web và trên trình duyệt khi web đang mở, chưa gửi email.
- Đề xuất lịch tập tự động chưa làm.
- Calo tiêu thụ là số ước tính.
- Chạy trên máy cá nhân. Muốn đưa lên internet cần thêm HTTPS, chống CSRF, giới hạn số lần đăng nhập và kho lưu phiên.
