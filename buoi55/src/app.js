import express from 'express';
import cookieParser from 'cookie-parser';
import authRouter from './routes/auth.route.js';
import bookRouter from './routes/book.route.js';

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use('/auth', authRouter);
app.use('/books', bookRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Không tìm thấy endpoint.' });
});

app.use((err, req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'JSON body không hợp lệ.' });
  }

  console.error('Lỗi máy chủ:', err);
  return res.status(500).json({ error: 'Lỗi máy chủ nội bộ.' });
});

export default app;
