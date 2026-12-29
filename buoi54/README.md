# Buổi 54 - API Thư viện với Xác thực & Phân quyền (Express, Drizzle ORM, bcrypt, JWT)

API quản lý sách phát triển tiếp từ bài buổi 53, bổ sung bảng `users`, đăng ký/đăng nhập bằng `bcrypt` và `jsonwebtoken`, cùng phân quyền theo hai vai trò: `reader` và `librarian`.

- Ai cũng xem được sách (`GET /books`, `GET /books/:id`).
- Chỉ `librarian` được thêm, sửa, xóa sách (`POST`, `PATCH`, `DELETE /books`).

## Yêu cầu

- Node.js 18+
- PostgreSQL

## 1. Cài đặt

```bash
npm install
```

## 2. Cấu hình biến môi trường

Sao chép file mẫu `.env.example` thành `.env` và điền giá trị thật (file `.env` đã được thêm vào `.gitignore` để không đẩy lên Git):

```bash
cp .env.example .env
```

Danh sách biến môi trường:

| Biến | Bắt buộc | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `DATABASE_URL` | Có | - | Chuỗi kết nối PostgreSQL, ví dụ `postgresql://user:password@localhost:5432/buoi54_library` |
| `JWT_SECRET` | Có | - | Chuỗi bí mật dùng để ký và xác thực access token JWT |
| `PORT` | Không | `3000` | Cổng chạy HTTP server |
| `BCRYPT_SALT_ROUNDS` | Không | `10` | Số vòng băm mật khẩu của `bcrypt` |

## 3. Chạy migration và seed dữ liệu mẫu

```bash
npm run db:migrate
npm run db:seed
```

> Khi thay đổi schema trong `src/db/schema.js`, sinh migration mới bằng:
> ```bash
> npm run db:generate
> ```

## 4. Khởi động server

Chế độ chạy thường:

```bash
npm start
```

Chế độ phát triển (tự restart khi sửa file):

```bash
npm run dev
```

Mặc định server chạy tại `http://localhost:3000`.

## 5. Danh sách API

### Xác thực (`/auth`)

| Method | Endpoint | Quyền | Mô tả |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Công khai | Đăng ký tài khoản mới (`role` luôn là `reader`) |
| `POST` | `/auth/login` | Công khai | Đăng nhập, trả `accessToken` hạn 15 phút (chỉ chứa `id`, `role`) |
| `GET` | `/auth/me` | Đã đăng nhập | Trả thông tin người dùng hiện tại (không có `passwordHash`) |

### Sách (`/books`)

| Method | Endpoint | Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/books` | Công khai | Danh sách sách (hỗ trợ `?q=&page=&limit=`) |
| `GET` | `/books/:id` | Công khai | Xem chi tiết sách |
| `POST` | `/books` | `librarian` | Thêm sách mới |
| `PATCH` | `/books/:id` | `librarian` | Cập nhật sách |
| `DELETE` | `/books/:id` | `librarian` | Xóa sách |

## 6. Gọi thử API và tự kiểm tra

### 6.1 Đăng ký (kể cả khi cố tình gửi `role: "librarian"`)

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"an@example.com","password":"matkhau123","role":"librarian"}'
```

- Lần đầu: trả `201`, `role` vẫn là `"reader"`, không có `passwordHash`.
- Lần thứ hai cùng email: trả `409`.
- Thiếu email hoặc mật khẩu ngắn hơn 8 ký tự: trả `400`.

### 6.2 Đăng nhập

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"an@example.com","password":"matkhau123"}'
```

- Thành công: trả `200` với `{ "accessToken": "..." }`.
- Sai email hoặc sai mật khẩu: đều trả `401` với cùng thông báo `"Email hoặc mật khẩu không đúng."`.

### 6.3 Xem thông tin người đang đăng nhập

```bash
curl http://localhost:3000/auth/me \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

- Sửa một ký tự ở phần giữa (payload) của token rồi gọi lại: trả `401`.

### 6.4 Kiểm tra phân quyền `/books`

1. Chưa có token -> `401`:
   ```bash
   curl -X POST http://localhost:3000/books \
     -H "Content-Type: application/json" \
     -d '{"title":"Sách mới","author":"Tác giả","price":100000}'
   ```

2. Dùng token của `reader` -> `403`:
   ```bash
   curl -X POST http://localhost:3000/books \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <READER_TOKEN>" \
     -d '{"title":"Sách mới","author":"Tác giả","price":100000}'
   ```

3. Nâng quyền trong PostgreSQL:
   ```sql
   UPDATE users SET role = 'librarian' WHERE email = 'an@example.com';
   ```

4. Đăng nhập lại để lấy token mới có `role: "librarian"`, rồi gọi lại `POST /books` -> `201`.

### 6.5 Xem danh sách sách (mở cho mọi người)

```bash
curl "http://localhost:3000/books?page=1&limit=5"
```
