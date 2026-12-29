# Buổi 55 - API Thư Viện (Refresh Token & Zod Validation)

API quản lý thư viện phát triển tiếp từ bài buổi 54 (Express 5 + Drizzle ORM + PostgreSQL + bcrypt + JWT), bổ sung:

- **Refresh Token** lưu mã băm SHA-256 trong bảng `refresh_tokens`, gửi token gốc qua cookie `HttpOnly` thời hạn 7 ngày (rotation mỗi lần gọi `/auth/refresh`).
- **Kiểm tra dữ liệu với Zod** thông qua middleware dùng chung `validate(schema, source)`.

## Yêu cầu môi trường

- Node.js >= 18
- PostgreSQL

## Biến môi trường

Sao chép `.env.example` thành `.env` (file `.env` đã được đưa vào `.gitignore` và không commit lên Git):

```bash
cp .env.example .env
```

| Tên biến | Mô tả | Ví dụ |
| --- | --- | --- |
| `DATABASE_URL` | Chuỗi kết nối PostgreSQL | `postgresql://user:password@localhost:5432/buoi55_library` |
| `PORT` | Cổng chạy server (mặc định `3000`) | `3000` |
| `NODE_ENV` | Môi trường chạy (`production` sẽ bật `secure` cho cookie) | `development` |
| `JWT_SECRET` | Khóa bí mật ký Access Token (JWT) | `thay_bang_chuoi_bi_mat_dai_ngau_nhien` |
| `BCRYPT_SALT_ROUNDS` | Số vòng băm bcrypt (mặc định `10`) | `10` |

## Cài đặt & chạy migration

```bash
npm install
npm run db:migrate
```

Tạo mới migration (khi thay đổi `src/db/schema.js`):

```bash
npm run db:generate
```

Chạy seed dữ liệu mẫu (tùy chọn):

```bash
npm run db:seed
```

## Khởi động server

```bash
# Chế độ phát triển (tự restart khi sửa code)
npm run dev

# Chế độ chạy thường
npm start
```

Server mặc định chạy tại `http://localhost:3000`.

## Danh sách API

### Xác thực (`/auth`)

- `POST /auth/register` — Đăng ký tài khoản (`reader`). Email được tự động bỏ khoảng trắng và chuyển chữ thường; mật khẩu tối thiểu 8 ký tự.
- `POST /auth/login` — Đăng nhập, trả `{ accessToken }` trong body (15 phút) và đặt cookie `refreshToken` (`HttpOnly`, `SameSite=Lax`, `Path=/auth`, thời hạn 7 ngày, `Secure` khi `NODE_ENV=production`).
- `POST /auth/refresh` — Đọc `refreshToken` từ cookie, xóa bản ghi cũ, tạo refresh token mới trong DB + cookie mới và trả `{ accessToken }` mới. Trả `401` và xóa cookie nếu token thiếu, sai, đã dùng hoặc hết hạn.
- `POST /auth/logout` — Xóa bản ghi refresh token trong DB, xóa cookie và trả `204`.
- `GET /auth/me` — Lấy thông tin người dùng hiện tại (cần `Authorization: Bearer <accessToken>`).

### Sách (`/books`)

- `GET /books?q=&page=1&limit=10` — Danh sách sách (`page >= 1`, `1 <= limit <= 50`).
- `GET /books/:id` — Chi tiết sách (`id` là số nguyên dương).
- `POST /books` — Thêm sách (chỉ `librarian`). Cần `title`, `author` có nội dung và `price` là số nguyên `>= 0`.
- `PATCH /books/:id` — Sửa sách (chỉ `librarian`). Nhận một hoặc nhiều trường trong `title`, `author`, `price`; cần ít nhất một trường.
- `DELETE /books/:id` — Xóa sách (chỉ `librarian`).

### Định dạng lỗi dữ liệu (400)

```json
{
  "message": "Dữ liệu không hợp lệ",
  "fieldErrors": {
    "price": ["Giá là số nguyên từ 0"]
  }
}
```

Nếu gửi `{}` tới `PATCH /books/:id`, phản hồi `400` kèm `formErrors` thông báo cần ít nhất một trường để cập nhật.

## Gọi thử API bằng `curl`

### 1. Đăng ký (tự chuẩn hóa email)

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"  AN@Example.com ","password":"password123"}'
```

### 2. Đăng nhập và lưu cookie vào file

```bash
curl -i -c cookies.txt -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"an@example.com","password":"password123"}'
```

### 3. Làm mới access token (rotate cookie)

```bash
curl -i -b cookies.txt -c cookies_new.txt -X POST http://localhost:3000/auth/refresh
```

### 4. Dùng lại cookie cũ (sẽ trả 401)

```bash
curl -i -b cookies.txt -X POST http://localhost:3000/auth/refresh
```

### 5. Đăng xuất và thử refresh lại (sẽ trả 401)

```bash
curl -i -b cookies_new.txt -X POST http://localhost:3000/auth/logout
curl -i -b cookies_new.txt -X POST http://localhost:3000/auth/refresh
```

### 6. Kiểm tra Zod validation với sách

```bash
# Giá âm -> 400 kèm lỗi ở trường price
curl -i -X PATCH http://localhost:3000/books/1 \
  -H "Authorization: Bearer <LIBRARIAN_ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"price":-5}'

# Body rỗng -> 400
curl -i -X PATCH http://localhost:3000/books/1 \
  -H "Authorization: Bearer <LIBRARIAN_ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{}'

# Lấy danh sách sách mặc định và vượt limit
curl -i "http://localhost:3000/books"
curl -i "http://localhost:3000/books?page=0&limit=51"
```
