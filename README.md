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