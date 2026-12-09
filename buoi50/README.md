# Bài tập buổi 50 - REST API Quản lý danh sách phim (Express 5)

REST API đơn giản quản lý danh sách phim sử dụng **Express 5**, lưu trữ dữ liệu trực tiếp trong mảng trên RAM.

## Cài đặt

```bash
npm install
```

## Chạy server

```bash
node server.js
```

Hoặc:

```bash
npm start
```

Server chạy tại: `http://localhost:3000`

## Danh sách API

| Method | Đường dẫn | Mô tả | Mã trạng thái thành công |
| --- | --- | --- | --- |
| `GET` | `/` | Trả về trang HTML có tiêu đề "Kho phim" | `200` |
| `GET` | `/movies` | Lấy danh sách toàn bộ phim | `200` |
| `GET` | `/movies?title=...` | Tìm kiếm phim theo tên (không phân biệt hoa thường) | `200` |
| `GET` | `/movies/:id` | Lấy thông tin chi tiết một phim theo `id` | `200` |
| `POST` | `/movies` | Tạo phim mới (`title` chuỗi khác rỗng, `year` số nguyên `>= 1888`) | `201` |
| `PUT` | `/movies/:id` | Cập nhật thông tin phim theo `id` | `200` |
| `DELETE` | `/movies/:id` | Xóa phim theo `id` | `204` |
| `GET` | `/boom` | Route async ném lỗi để kiểm tra middleware xử lý lỗi (`500`) | `500` |

### Quy ước lỗi

- `400 Bad Request`: Dữ liệu gửi lên không hợp lệ hoặc thiếu body (`{ "message": "..." }`).
- `404 Not Found`: Không tìm thấy phim theo `id` hoặc đường dẫn không tồn tại (`{ "message": "..." }`).
- `500 Internal Server Error`: Lỗi hệ thống (`{ "message": "Lỗi server" }`), in chi tiết lỗi ở terminal và không trả stack trace cho client.
