import { Router } from 'express';
import { asc, eq, ilike } from 'drizzle-orm';
import { db } from '../db.js';
import { books } from '../db/schema.js';

const router = Router();

function parsePositiveInt(value, fallback = null) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : fallback;
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

// GET /books?page=1&limit=5&q=sql
router.get('/', async (req, res) => {
  try {
    const page = parsePositiveInt(req.query.page, 1);
    const limit = parsePositiveInt(req.query.limit, 5);
    const offset = (page - 1) * limit;
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    let query = db.select().from(books);
    if (q) {
      query = query.where(ilike(books.title, `%${q}%`));
    }

    const result = await query
      .orderBy(asc(books.id))
      .limit(limit)
      .offset(offset);

    return res.status(200).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Lỗi máy chủ' });
  }
});

// GET /books/:id
router.get('/:id', async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(404).json({ message: 'Không tìm thấy sách' });
    }

    const [book] = await db.select().from(books).where(eq(books.id, id));
    if (!book) {
      return res.status(404).json({ message: 'Không tìm thấy sách' });
    }

    return res.status(200).json(book);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Lỗi máy chủ' });
  }
});

// POST /books
router.post('/', async (req, res) => {
  try {
    const { title, author, pages, quantity } = req.body ?? {};

    if (!isNonEmptyString(title) || !isNonEmptyString(author)) {
      return res.status(400).json({ message: 'Thiếu title hoặc author hợp lệ' });
    }

    if (!Number.isInteger(pages) || pages <= 0) {
      return res.status(400).json({ message: 'pages phải là số nguyên lớn hơn 0' });
    }

    const values = {
      title: title.trim(),
      author: author.trim(),
      pages,
    };

    if (quantity !== undefined) {
      if (!Number.isInteger(quantity) || quantity < 0) {
        return res.status(400).json({ message: 'quantity phải là số nguyên không âm' });
      }
      values.quantity = quantity;
    }

    const [created] = await db.insert(books).values(values).returning();
    return res.status(201).json(created);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Lỗi máy chủ' });
  }
});

// PATCH /books/:id
router.patch('/:id', async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(404).json({ message: 'Không tìm thấy sách' });
    }

    const body = req.body ?? {};
    const updates = {};

    if ('title' in body) {
      if (!isNonEmptyString(body.title)) {
        return res.status(400).json({ message: 'title không hợp lệ' });
      }
      updates.title = body.title.trim();
    }

    if ('author' in body) {
      if (!isNonEmptyString(body.author)) {
        return res.status(400).json({ message: 'author không hợp lệ' });
      }
      updates.author = body.author.trim();
    }

    if ('pages' in body) {
      if (!Number.isInteger(body.pages) || body.pages <= 0) {
        return res.status(400).json({ message: 'pages phải là số nguyên lớn hơn 0' });
      }
      updates.pages = body.pages;
    }

    if ('quantity' in body) {
      if (!Number.isInteger(body.quantity) || body.quantity < 0) {
        return res.status(400).json({ message: 'quantity phải là số nguyên không âm' });
      }
      updates.quantity = body.quantity;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Không có trường nào hợp lệ để cập nhật' });
    }

    const [updated] = await db
      .update(books)
      .set(updates)
      .where(eq(books.id, id))
      .returning();

    if (!updated) {
      return res.status(404).json({ message: 'Không tìm thấy sách' });
    }

    return res.status(200).json(updated);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Lỗi máy chủ' });
  }
});

// DELETE /books/:id
router.delete('/:id', async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(404).json({ message: 'Không tìm thấy sách' });
    }

    const [deleted] = await db
      .delete(books)
      .where(eq(books.id, id))
      .returning();

    if (!deleted) {
      return res.status(404).json({ message: 'Không tìm thấy sách' });
    }

    return res.status(204).send();
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Lỗi máy chủ' });
  }
});

export default router;
