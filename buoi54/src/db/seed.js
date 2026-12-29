import 'dotenv/config';
import { count } from 'drizzle-orm';
import { db, pool } from './index.js';
import { books } from './schema.js';

const sampleBooks = [
  {
    title: 'Node.js cơ bản cho người mới bắt đầu',
    author: 'Nguyễn Văn A',
    price: 150000,
  },
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    price: 280000,
  },
  {
    title: 'Thực hành API với Node và Express',
    author: 'Trần Minh Quân',
    price: 195000,
  },
  {
    title: 'Thiết kế cơ sở dữ liệu PostgreSQL',
    author: 'Lê Thu Hà',
    price: 210000,
  },
  {
    title: 'Lập trình bất đồng bộ trong Node.js',
    author: 'Phạm Hoàng Nam',
    price: 175000,
  },
  {
    title: 'JavaScript chuyên sâu',
    author: 'Đỗ Ngọc Anh',
    price: 230000,
  },
  {
    title: 'Triển khai ứng dụng Node thực tế',
    author: 'Mai An',
    price: 245000,
  },
  {
    title: 'Refactoring',
    author: 'Martin Fowler',
    price: 320000,
  },
];

async function seed() {
  if (!process.env.DATABASE_URL) {
    throw new Error('Thiếu biến môi trường DATABASE_URL');
  }

  const [{ total }] = await db.select({ total: count() }).from(books);
  if (Number(total) > 0) {
    console.log(`Bảng books đã có ${total} dòng dữ liệu. Bỏ qua bước seed.`);
    return;
  }

  const inserted = await db.insert(books).values(sampleBooks).returning();
  console.log(`Đã thêm thành công ${inserted.length} đầu sách mẫu.`);
}

seed()
  .catch((error) => {
    console.error('Lỗi khi seed dữ liệu:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
