# Bài tập Buổi 48 — Xử lý lỗi, Biểu mẫu dễ tiếp cận & Đăng nhập

Dự án mở rộng từ bài Buổi 47, hoàn thiện ba phần: **xử lý lỗi**, **biểu mẫu dễ tiếp cận (accessibility)** và **xác thực người dùng (session JWT với `jose`, cookie `httpOnly`, `proxy.ts`)**.

## Link Deploy (Vercel)

- [https://f8-k20-fs-w2xp.vercel.app](https://f8-k20-fs-w2xp.vercel.app)

---

## 1. Tài khoản mẫu để đăng nhập

- **Email:** `user@nextmail.com`
- **Mật khẩu:** `123456`

---

## 2. Yêu cầu biến môi trường

Tạo file `.env.local` ở thư mục gốc của project (`buoi48/`) với các biến sau (không đẩy `.env.local` lên GitHub):

- `DATABASE_URL`: Chuỗi kết nối PostgreSQL từ Neon.
- `SESSION_SECRET`: Chuỗi khóa bí mật dùng để ký/xác thực JWT session bằng `jose`.

---

## 3. Cài đặt và chuẩn bị cơ sở dữ liệu

1. Cài đặt các gói phụ thuộc:
   ```bash
   pnpm install
   ```

2. Trong **Neon SQL Editor**, chạy nội dung file [`db.sql`](./db.sql) để tạo các bảng `customers`, `invoices`, `users` và dữ liệu mẫu (nếu bảng `invoices` đã có từ Buổi 47 với `id` kiểu `UUID`, chỉ cần chạy phần tạo bảng `users` và `INSERT` tài khoản mẫu ở cuối `db.sql`).

---

## 4. Khởi chạy ứng dụng

```bash
pnpm dev
```

Mở trình duyệt tại [http://localhost:3000](http://localhost:3000) (hoặc [http://localhost:3000/login](http://localhost:3000/login)).

---

## 5. Các tính năng đã hoàn thiện (Buổi 48)

### 1. Xử lý lỗi
- **`/dashboard/invoices/[id]/edit`**: Gọi `notFound()` khi không tìm thấy hóa đơn và hiển thị `not-found.tsx` với thông báo `"Không tìm thấy hóa đơn"` kèm liên kết quay lại danh sách.
- **`app/dashboard/error.tsx`**: Hiển thị giao diện lỗi thân thiện cùng nút `"Thử lại"` gọi `reset()`.
- **`createInvoice` & `updateInvoice` (`app/actions.ts`)**: Bọc thao tác ghi database trong `try/catch`, trả thông báo lỗi về form và đặt `redirect()` ở ngoài khối `try`.

### 2. Biểu mẫu dễ tiếp cận (`app/ui/InvoiceForm.tsx`)
- Dùng chung một Client Component `InvoiceForm` với `useActionState` cho cả trang tạo và trang sửa.
- Validate phía Server Action bằng `safeParse` với thông báo lỗi tiếng Việt cho từng trường (`customerId`, `amount > 0`, `status`).
- Liên kết lỗi với trường nhập qua `aria-describedby` và vùng lỗi có `aria-live="polite"`.
- Gắn `<label htmlFor>` đúng chuẩn cho khách hàng và số tiền; nhóm trạng thái nằm trong `<fieldset>` có `<legend>`.
- Nút submit bị vô hiệu hóa (`disabled`) và hiển thị `"Đang lưu..."` khi đang gửi form.

### 3. Đăng nhập & Bảo vệ Dashboard
- **`/login`**: Form đăng nhập kiểm tra mật khẩu bằng `bcryptjs` (`bcrypt.compare`), báo lỗi chung khi sai email hoặc mật khẩu.
- **Session (`app/lib/session.ts`)**: Ký JWT bằng `jose` với `SESSION_SECRET` và lưu trong cookie `httpOnly`.
- **`proxy.ts`**: Bảo vệ `/dashboard/...` (chưa đăng nhập chuyển về `/login`) và chuyển hướng khỏi `/login` về `/dashboard` nếu đã đăng nhập.
- **Đăng xuất**: Nút `"Đăng xuất"` trên thanh điều hướng xóa cookie session và chuyển về `/login`.
