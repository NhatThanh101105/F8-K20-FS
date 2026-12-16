# Express Library API (Buổi 52)

API quản lý sách cho thư viện nhỏ sử dụng Express, PostgreSQL (Neon) và Drizzle ORM.

## 1. Cài đặt

```bash
npm install
```

## 2. Cấu hình biến môi trường

Tạo file `.env` từ file `.env.example`:

```bash
cp .env.example .env
```

Sau đó điền connection string PostgreSQL trên Neon vào biến `DATABASE_URL` trong file `.env`.

## 3. Chạy migration

```bash
npx drizzle-kit migrate
```

## 4. Chạy server

```bash
npm run dev
```

Server mặc định chạy tại `http://localhost:8080`.
