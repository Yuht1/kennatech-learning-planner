# Kennatech Learning Planner

Website quản lý học tập dùng React + Vite + Supabase.

## 1. Yêu cầu

- Node.js phiên bản 20 trở lên (khuyến nghị).
- Tài khoản Supabase và project đã chạy SQL schema.
- Git và tài khoản GitHub nếu muốn deploy qua Vercel.

## 2. Cài đặt trên máy

Giải nén ZIP, mở terminal tại thư mục `kennatech-learning-planner`, sau đó chạy:

```bash
npm install
```

Tạo file `.env.local` ở thư mục gốc (cùng cấp với `package.json`):

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Điền Project URL và publishable key của project Kennatech. Không đưa `service_role` hoặc secret key vào frontend.

Khởi chạy website:

```bash
npm run dev
```

Mở địa chỉ Local hiển thị trong terminal, thường là `http://localhost:5173`.

Kiểm tra bản build production:

```bash
npm run build
```

## 3. Các chức năng đã có

- Đăng ký, đăng nhập bằng email và mật khẩu.
- Tổng quan số lượng công việc, tiến độ và ghi chú.
- Tạo, sửa, xóa và đánh dấu hoàn thành công việc.
- Tạo, sửa, xóa mục tiêu và cập nhật tiến độ.
- Tạo, sửa, xóa ghi chú; tùy chọn chia sẻ ghi chú cho thành viên đã đăng nhập.
- Cập nhật tên hồ sơ và đăng xuất.
- Giao diện responsive cho máy tính và điện thoại.

## 4. Deploy lên Vercel

1. Tạo repository GitHub mới và đẩy toàn bộ mã nguồn lên (không đẩy `.env.local`).
2. Vào https://vercel.com/ và chọn Add New > Project.
3. Import repository GitHub.
4. Framework preset: Vite; Build Command: `npm run build`; Output Directory: `dist`.
5. Trong Project Settings > Environment Variables, thêm:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
6. Deploy.

## 5. Cấu hình Supabase Auth sau khi deploy

Trong Supabase Dashboard > Authentication > URL Configuration:

- Site URL: đặt URL Vercel thực tế của website.
- Redirect URLs: thêm URL Vercel, ví dụ `https://your-project.vercel.app/**`.
- Khi có domain riêng, thêm domain đó vào Site URL/Redirect URLs phù hợp.

Kiểm tra email confirmation theo chính sách đăng ký của project. Nếu bật xác nhận email, người dùng cần xác nhận email trước khi đăng nhập.

## 6. Lưu ý bảo mật và vận hành

- Publishable key có thể xuất hiện trong frontend; an toàn phụ thuộc vào RLS và quyền truy cập đã cấu hình đúng.
- Tuyệt đối không dùng `service_role` hoặc secret key trong trình duyệt.
- SQL hiện tại cho phép người dùng đăng nhập đọc ghi chú có `is_shared = true`. Chỉ người sở hữu được sửa/xóa ghi chú.
- Bảng `profiles` có chính sách select/update bản thân; hiện chưa có chính sách insert từ frontend vì trigger `handle_new_user()` tạo hồ sơ khi đăng ký.
- Nếu cần quản trị viên, không nên bỏ RLS hoặc dùng key bí mật trong frontend; thiết kế vai trò và kiểm tra quyền ở backend riêng.
- Nên thử nghiệm bằng hai tài khoản khác nhau để xác nhận mỗi người chỉ thấy công việc/mục tiêu/ghi chú riêng và chỉ thấy ghi chú cộng đồng đã chia sẻ.

## 7. Cấu trúc thư mục

```text
src/
  lib/supabase.js
  App.jsx
  main.jsx
  styles.css
```
