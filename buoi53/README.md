# Bài tập buổi 53 - API quản lý danh mục sách & thực hành bcrypt

Ứng dụng Express quản lý danh mục sách sử dụng **PostgreSQL**, **Drizzle ORM** và kèm một script nhỏ thực hành băm mật khẩu với **bcrypt**.

## Yêu cầu môi trường

- Node.js (khuyến nghị Node 20+)
- PostgreSQL (cài trên máy hoặc dùng Neon)

## Cài đặt

```bash
npm install
```

## Cấu hình biến môi trường

Sao chép file mẫu `.env.example` thành `.env`:

```bash
cp .env.example .env
```

Hoặc trên PowerShell:

```powershell
Copy-Item .env.example .env
```

Các biến môi trường:

| Biến | Mô tả | Giá trị mẫu |
| --- | --- | --- |
| `DATABASE_URL` | Chuỗi kết nối PostgreSQL dùng riêng cho bài tập | `postgresql://user:password@localhost:5432/buoi53_books` |
| `PORT` | Cổng chạy server Express (mặc định `3000`) | `3000` |

> Lưu ý: file `.env` đã được khai báo trong `.gitignore` và không được đưa lên Git.

## Schema & Migration

Bảng `books` gồm:
- `id`: khóa chính tự tăng (`serial`)
- `title`: chuỗi không rỗng (`text NOT NULL`)
- `author`: chuỗi không rỗng (`text NOT NULL`)
- `price`: số nguyên không âm (`integer NOT NULL`, `CHECK (price >= 0)`)
- `created_at` (`createdAt`): thời điểm tạo, mặc định `now()`

### Sinh migration (khi thay đổi schema)

```bash
npm run db:generate
```

### Chạy migration lên PostgreSQL

```bash
npm run db:migrate
```

### Thêm dữ liệu mẫu (8 đầu sách, có 4 sách chứa từ `Node`)

```bash
npm run db:seed
```

## Khởi động server

```bash
# Chế độ phát triển (tự restart khi sửa file)
npm run dev

# Chế độ thông thường
npm start
```

Server mặc định chạy tại `http://localhost:3000`.

## Danh sách API

### 1. Thêm sách mới - `POST /books`

Request body:

```json
{
  "title": "Node thực hành",
  "author": "Mai An",
  "price": 120000
}
```

Response: `201 Created` trả về sách vừa tạo (kèm `id` và `createdAt`).

```bash
curl -X POST http://localhost:3000/books \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Node thực hành\",\"author\":\"Mai An\",\"price\":120000}"
```

### 2. Lấy danh sách / tìm kiếm / phân trang - `GET /books`

Query params:
- `q`: tìm theo một phần tên sách, không phân biệt hoa thường (tùy chọn)
- `page`: số trang, số nguyên dương (mặc định `1`)
- `limit`: số sách mỗi trang, số nguyên dương (mặc định `5`, tối đa `100`)

Lọc trước khi phân trang, sắp xếp theo `id` tăng dần. Trả về mảng sách (`[]` nếu không có kết quả).

```bash
curl "http://localhost:3000/books?q=node&page=1&limit=2"
curl "http://localhost:3000/books?q=node&page=2&limit=2"
```

### 3. Lấy chi tiết sách - `GET /books/:id`

Trả về `200 OK` kèm thông tin sách, `404` nếu không tồn tại, `400` nếu ID không hợp lệ.

```bash
curl http://localhost:3000/books/1
```

### 4. Cập nhật sách - `PATCH /books/:id`

Nhận một hoặc nhiều trường trong `title`, `author`, `price`. Chỉ cập nhật trường được gửi, chấp nhận `price: 0`. Trả về `200 OK` kèm sách sau khi cập nhật.

```bash
curl -X PATCH http://localhost:3000/books/1 \
  -H "Content-Type: application/json" \
  -d "{\"price\":0}"
```

### 5. Xóa sách - `DELETE /books/:id`

Trả về `204 No Content` nếu xóa thành công, `404` nếu sách không tồn tại, `400` nếu ID không hợp lệ.

```bash
curl -X DELETE http://localhost:3000/books/1 -i
```

### Xử lý lỗi đầu vào (`400 Bad Request`)

API trả về `400` khi:
- `id` không phải số nguyên dương
- `page` hoặc `limit` không hợp lệ (ví dụ: `/books?page=0`)
- Dữ liệu `POST`/`PATCH` thiếu trường bắt buộc (với `POST`), sai kiểu dữ liệu, chuỗi rỗng, hoặc `price < 0`
- `PATCH` không chứa ít nhất một trường được hỗ trợ (`title`, `author`, `price`)
- JSON body sai cú pháp

## Thực hành băm mật khẩu với bcrypt

Chạy script:

```bash
npm run hash
```

Script thực hiện:
- Băm cùng một mật khẩu mẫu 2 lần và kiểm tra 2 mã băm có khác nhau hay không (`true`).
- Dùng `bcrypt.compare` kiểm tra mật khẩu đúng (`true`) và mật khẩu sai (`false`).
