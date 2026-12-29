import 'dotenv/config';
import app from './app.js';

const PORT = Number(process.env.PORT) || 3000;

if (!process.env.DATABASE_URL) {
  console.error('Thiếu biến môi trường DATABASE_URL.');
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error('Thiếu biến môi trường JWT_SECRET.');
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
