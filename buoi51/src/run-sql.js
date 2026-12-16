import { readFile } from 'node:fs/promises';
import { pool } from './db.js';

const filePath = process.argv[2] ?? 'src/setup.sql';

try {
  const sql = await readFile(filePath, 'utf8');
  await pool.query(sql);
  console.log(`Đã chạy ${filePath}`);
} catch (err) {
  console.error(`Lỗi khi chạy ${filePath}:`, err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
