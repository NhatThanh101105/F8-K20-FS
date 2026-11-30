


Dự án mở rộng từ bài Buổi 46, sử dụng **Next.js Server Actions**, **Zod**, và **Neon Postgres** để thực hiện đầy đủ các thao tác Tạo, Sửa, Xóa hóa đơn.

---

## 1. Cài đặt

1. Di chuyển vào thư mục dự án `my-app`:
   ```bash
   cd my-app
   ```

2. Cài đặt các gói phụ thuộc:
   ```bash
   pnpm install
   ```

---

## 2. Cấu hình Cơ sở dữ liệu Neon Postgres

1. Tạo một database trên [Neon Console](https://console.neon.tech/) và chạy dữ liệu mẫu Buổi 46 trong [`db.sql`](./db.sql) (nếu chưa có).
2. Chạy các câu lệnh SQL sau trong **Neon SQL Editor** để chuyển cột `invoices.id` sang kiểu `UUID` tự sinh bằng `uuid_generate_v4()`:
   ```sql
   CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

   ALTER TABLE invoices ALTER COLUMN id DROP DEFAULT;
   ALTER TABLE invoices ALTER COLUMN id TYPE UUID USING uuid_generate_v4();
   ALTER TABLE invoices ALTER COLUMN id SET DEFAULT uuid_generate_v4();
   ```
3. Lấy chuỗi kết nối (Connection String) từ Neon, tạo file `my-app/.env.local` và thêm biến `DATABASE_URL`:
   ```env
   DATABASE_URL=postgresql://<user>:<password>@<host>/<database>?sslmode=require
   ```
   *(Lưu ý: File `.env.local` đã được thêm vào `.gitignore` — **không đẩy file này lên GitHub**).*

---

## 3. Khởi chạy ứng dụng

```bash
cd my-app
pnpm dev
```

Mở trình duyệt và truy cập: [http://localhost:3000/dashboard/invoices](http://localhost:3000/dashboard/invoices)

---

## 4. Các Route và Server Actions mới (Buổi 47)

### Routes mới
- **`/dashboard/invoices/create`**: Trang tạo hóa đơn mới (chọn khách hàng từ `fetchCustomers`, nhập số tiền VNĐ, chọn trạng thái `pending` / `paid`).
- **`/dashboard/invoices/[id]/edit`**: Trang động sửa hóa đơn theo `id` (đọc dữ liệu cũ bằng `fetchInvoiceById` trong `app/data.ts` và dùng lại component `InvoiceForm`).
- **`/dashboard/invoices`**: Cập nhật thêm nút **`+ Tạo hóa đơn`**, liên kết **`Sửa`** và nút **`Xóa`** trên từng dòng.

### Server Actions (`app/actions.ts`)
- **`createInvoice(formData)`**: Validate `customerId` (số nguyên dương), `amount` (số nguyên dương), `status` (`"pending"` | `"paid"`) bằng Zod, `INSERT` vào bảng `invoices`, gọi `revalidatePath("/dashboard/invoices")` rồi `redirect("/dashboard/invoices")`.
- **`updateInvoice(id, formData)`**: Dùng `Function.prototype.bind` để khóa `id`, validate dữ liệu bằng Zod, `UPDATE` đúng dòng theo `id`, gọi `revalidatePath("/dashboard/invoices")` rồi `redirect("/dashboard/invoices")`.
- **`deleteInvoice(id)`**: Dùng `Function.prototype.bind` để khóa `id`, `DELETE` đúng dòng theo `id`, gọi `revalidatePath("/dashboard/invoices")` (không redirect, giữ nguyên ở trang danh sách).
