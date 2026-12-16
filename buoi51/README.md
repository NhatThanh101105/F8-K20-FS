# k20-books

Kho sách nhỏ lưu trong PostgreSQL trên Neon, sử dụng ES modules và driver `pg`.

## Cài đặt

1. Cài đặt dependencies:

```bash
npm install
```

2. Tạo file `.env` từ `.env.example` (ví dụ trên Windows PowerShell hoặc copy thủ công):

```powershell
Copy-Item .env.example .env
```

Sau đó mở `.env` và điền connection string thật từ Neon vào biến `DATABASE_URL`.

## Các lệnh chạy

- Tạo bảng và thêm dữ liệu mẫu:

```bash
npm run db:setup
```

- Chạy các truy vấn mẫu (từ khóa mặc định là `sql`):

```bash
npm run queries
```

- Chạy truy vấn với từ khóa tìm kiếm tùy chọn:

```bash
npm run queries -- sql
npm run queries -- zzz
```
