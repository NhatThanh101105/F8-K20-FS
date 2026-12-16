import 'dotenv/config';
import express from 'express';
import bookRouter from './routes/book.route.js';

const app = express();
app.use(express.json());

app.use('/books', bookRouter);

const PORT = 8080;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
