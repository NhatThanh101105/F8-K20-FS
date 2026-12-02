# Quản lý tủ sách (Node.js thuần)

Ứng dụng nhỏ quản lý tủ sách sử dụng Node.js (CommonJS, ES Modules, module tích hợp `fs/promises`, `path`, `os`, `http` và `URL`), không dùng Express.

## Cài đặt

```bash
npm install
```

## Chạy từng phần

### 1. Module và npm

Chạy bản CommonJS và ES Module để kiểm tra hàm `formatBook` và ngày hôm nay (`moment`):

```bash
node demo.cjs
node demo.mjs
```

### 2. Module tích hợp và file

Đọc `data/books.json`, ghi báo cáo vào thư mục tạm (`os.tmpdir()`), ghi nối thêm thông tin hệ điều hành và in ra:

```bash
node report.cjs
```

Chạy từ thư mục cha vẫn hoạt động bình thường nhờ `path.join(__dirname, ...)`:

```bash
cd ..
node buoi49/report.cjs
```

### 3. URL và HTTP server thuần

Khởi động server tại cổng `3000`:

```bash
node server.js
```

Kiểm tra các endpoint bằng `curl`:

```bash
# Trang chủ HTML có tiêu đề "Tủ sách"
curl -i http://localhost:3000/

# Lấy toàn bộ danh sách sách
curl -i http://localhost:3000/books

# Tìm sách theo từ khóa (ví dụ "lão" đã mã hóa URL)
curl -i "http://localhost:3000/books?keyword=l%C3%A3o"

# Đọc header X-Client
curl -H "X-Client: postman" http://localhost:3000/client

# Đường dẫn không tồn tại -> 404
curl -i http://localhost:3000/khong-co
```
