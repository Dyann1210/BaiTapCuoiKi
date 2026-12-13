# Online Classroom (MERN Stack)

Hệ thống lớp học trực tuyến xây dựng trên nền tảng **MERN Stack** (**MongoDB**, **Express.js**, **React + Vite + Tailwind CSS**, **Node.js**), hỗ trợ xác thực **JWT** và phân quyền theo vai trò (**Student**, **Teacher**, **Admin**).

## Tính năng chính
- **Xác thực & Phân quyền:** Đăng ký, đăng nhập bằng JWT, bảo vệ route theo vai trò (`student`, `teacher`, `admin`) và trạng thái tài khoản (`isActive`).
- **Khóa học & Ghi danh:** Tìm kiếm/lọc khóa học, ghi danh khóa học, quản lý tài liệu học tập và theo dõi tiến độ (`progress`).
- **Bài tập & Chấm điểm:** Giao bài tập, sinh viên nộp bài (văn bản/file), giảng viên chấm điểm và nhận xét.
- **Quản trị người dùng (Admin):** Xem danh sách người dùng, khóa/mở khóa tài khoản.

## Hướng dẫn cài đặt và chạy dự án

### 1. Clone dự án
```bash
git clone <https://github.com/Dyann1210/BaiTapCuoiKi.git>
cd online-classroom

Online Classroom — Hệ thống Quản lý Lớp học Trực tuyến (MERN Stack)

Ứng dụng web quản lý lớp học trực tuyến xây dựng trên nền tảng **MERN Stack** (**MongoDB**, **Express.js**, **React**, **Node.js**), tích hợp xác thực **JWT (JSON Web Token)** và phân quyền chặt chẽ theo 3 vai trò (**Student**, **Teacher**, **Admin**).

---

## Mục lục
1. [Công nghệ sử dụng](#1-công-nghệ-sử-dụng)
2. [Cấu trúc thư mục dự án](#2-cấu-trúc-thư-mục-dự-án)
3. [Tính năng chính theo vai trò](#3-tính-năng-chính-theo-vai-trò)
4. [Yêu cầu môi trường](#4-yêu-cầu-môi-trường)
5. [Hướng dẫn cài đặt và khởi chạy](#5-hướng-dẫn-cài-đặt-và-khởi-chạy)
6. [Danh sách API Endpoints chính](#6-danh-sách-api-endpoints-chính)
7. [Lưu ý bảo mật & Git](#7-lưu-ý-bảo-mật--git)

---

## 1. Công nghệ sử dụng

* **Frontend:** React (Vite), React Router DOM, Axios, Tailwind CSS
* **Backend:** Node.js, Express.js
* **Cơ sở dữ liệu:** MongoDB & Mongoose ODM
* **Xác thực & Bảo mật:** JSON Web Token (`jsonwebtoken`), mã hóa mật khẩu (`bcryptjs`), phân quyền RBAC (`Student`, `Teacher`, `Admin`) và kiểm tra trạng thái hoạt động tài khoản (`isActive`)
* **Xử lý tệp & Tiện ích:** Multer (upload bài tập đính kèm), Nodemailer (gửi email/OTP khôi phục mật khẩu), CORS, Dotenv

---

## 2. Cấu trúc thư mục dự án

```text
online-classroom/
├── backend/
│   ├── config/             # Cấu hình kết nối MongoDB
│   ├── controllers/        # Xử lý logic nghiệp vụ (Auth, Course, Assignment, Admin)
│   ├── middleware/         # Xác thực JWT (verifyToken) & phân quyền (isAdmin, authorize)
│   ├── models/             # Mongoose Schemas (User, Course, Enrollment, Assignment)
│   ├── routes/             # Định nghĩa RESTful API routes
│   ├── uploads/            # Thư mục lưu trữ file bài nộp của sinh viên
│   ├── utils/              # Tiện ích gửi email (sendEmail.js)
│   ├── seedAdmin.js        # Script khởi tạo tài khoản Admin mặc định
│   ├── server.js           # Điểm khởi chạy server Express
│   └── package.json
├── frontend/
│   ├── public/             # Tài nguyên tĩnh
│   ├── src/
│   │   ├── assets/         # Hình ảnh, biểu tượng
│   │   ├── components/     # Các component dùng chung (Navbar, ...)
│   │   ├── context/        # Quản lý trạng thái đăng nhập (AuthContext)
│   │   ├── pages/          # Các trang giao diện (Login, Register, Dashboard, CourseDetail, AdminUsers, ForgotPassword)
│   │   ├── services/       # Cấu hình Axios gọi API (api.js)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example        # Mẫu biến môi trường Frontend
│   └── package.json
├── .gitignore
└── README.md
3. Tính năng chính theo vai trò
Dành cho Sinh viên (STUDENT)
Đăng ký tài khoản, đăng nhập và khôi phục mật khẩu qua email.
Xem danh sách khóa học, tìm kiếm theo từ khóa và lọc theo danh mục.
Ghi danh vào các khóa học đang mở và theo dõi thanh tiến trình học tập (0% – 100%).
Truy cập tài liệu học tập của khóa học (Video, PDF, bài đọc) và đánh dấu hoàn thành tài liệu.
Nộp bài tập (nhập nội dung trực tiếp hoặc tải lên tệp đính kèm), cập nhật bài nộp và xem điểm số cùng nhận xét của giảng viên.3. Tính năng chính theo vai trò

Dành cho Giảng viên (TEACHER)
Tạo, chỉnh sửa và xóa khóa học do mình phụ trách.
Thêm tài liệu học tập (PDF, Video, Bài đọc) vào khóa học.
Giao bài tập mới kèm tiêu đề, mô tả và hạn nộp (dueDate).
Xem danh sách bài nộp của sinh viên, tải xem file đính kèm, chấm điểm và nhập nhận xét.

Dành cho Quản trị viên (ADMIN)
Toàn quyền quản lý các khóa học trên hệ thống.
Xem danh sách toàn bộ người dùng (STUDENT, TEACHER, ADMIN), tìm kiếm và lọc theo vai trò.
Khóa / Mở khóa tài khoản người dùng (tài khoản bị khóa sẽ bị chặn đăng nhập và vô hiệu hóa phiên truy cập ngay lập tức).
4. Yêu cầu môi trường
Node.js phiên bản v18.0.0 trở lên (khuyến nghị v20 LTS)
npm đi kèm Node.js
MongoDB (MongoDB Atlas cloud hoặc MongoDB Community Server chạy cục bộ)
5. Hướng dẫn cài đặt và khởi chạy
Bước 1: Clone mã nguồn về máy
git clone [https://github.com/](https://github.com/)<ten-tai-khoan>/<ten-repo>.git
cd online-classroom
Bước 2: Cài đặt và khởi chạy Backend
Di chuyển vào thư mục backend và cài đặt các gói phụ thuộc:
cd backend
npm install
Tạo file .env trong thư mục backend/ với nội dung sau:
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/online-classroom
JWT_SECRET=your_super_secret_jwt_key
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
(Tùy chọn) Chạy script tạo tài khoản Admin mặc định:
node seedAdmin.js
Khởi chạy server Backend:
npm run dev
Bước 3: Cài đặt và khởi chạy Frontend
cd frontend
npm install
Tạo file .env trong thư mục frontend/ (tham khảo từ frontend/.env.example):
VITE_API_URL=http://localhost:5000/api
npm run dev
Mở trình duyệt và truy cập địa chỉ: http://localhost:5173

