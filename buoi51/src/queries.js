import { pool } from './db.js';

try {
  // 1. Lấy toàn bộ sách, sắp xếp theo id
  console.log('--- 1. Toàn bộ sách (sắp xếp theo id) ---');
  const allBooks = await pool.query('SELECT * FROM books ORDER BY id ASC');
  console.log(allBooks.rows);

  // 2. Lấy title và pages của các sách trên 200 trang, nhiều trang nhất đứng đầu
  console.log('\n--- 2. Sách trên 200 trang (nhiều trang nhất đứng đầu) ---');
  const longBooks = await pool.query(
    'SELECT title, pages FROM books WHERE pages > $1 ORDER BY pages DESC',
    [200],
  );
  console.log(longBooks.rows);

  // 3. Tìm sách có tên chứa từ khóa (không phân biệt hoa thường)
  const keyword = process.argv[2] ?? 'sql';
  console.log(`\n--- 3. Tìm sách chứa từ khóa "${keyword}" ---`);
  const matchedBooks = await pool.query(
    'SELECT * FROM books WHERE title ILIKE $1 ORDER BY id ASC',
    [`%${keyword}%`],
  );
  console.log(matchedBooks.rows);

  // 4. Thêm một cuốn sách mới và in dòng vừa thêm bằng RETURNING *
  console.log('\n--- 4. Thêm một cuốn sách mới ---');
  const inserted = await pool.query(
    'INSERT INTO books (title, author, pages) VALUES ($1, $2, $3) RETURNING *',
    ['Node.js Design Patterns', 'Mario Casciaro', 664],
  );
  const newBook = inserted.rows[0];
  console.log(newBook);

  // 5. Sửa số trang của đúng cuốn vừa thêm (dùng id của nó) và in dòng sau khi sửa
  console.log('\n--- 5. Sửa số trang của cuốn vừa thêm ---');
  const updated = await pool.query(
    'UPDATE books SET pages = $1 WHERE id = $2 RETURNING *',
    [680, newBook.id],
  );
  console.log(updated.rows[0]);

  // 6. Xóa đúng cuốn vừa thêm, in dòng bị xóa; sau đó truy vấn lại theo id và in rowCount
  console.log('\n--- 6. Xóa cuốn vừa thêm và kiểm tra lại ---');
  const deleted = await pool.query(
    'DELETE FROM books WHERE id = $1 RETURNING *',
    [newBook.id],
  );
  console.log('Dòng bị xóa:', deleted.rows[0]);

  const checkAfterDelete = await pool.query(
    'SELECT * FROM books WHERE id = $1',
    [newBook.id],
  );
  console.log('rowCount sau khi xóa:', checkAfterDelete.rowCount);

  // 7. Thử thêm một cuốn có pages = -5, bắt lỗi bằng try/catch
  console.log('\n--- 7. Thử thêm sách có pages = -5 ---');
  try {
    await pool.query(
      'INSERT INTO books (title, author, pages) VALUES ($1, $2, $3)',
      ['Invalid Book', 'Unknown', -5],
    );
  } catch (err) {
    console.log('Lỗi database:', err.message);
  }

  console.log('\nHoàn thành tất cả truy vấn.');
} finally {
  await pool.end();
}
