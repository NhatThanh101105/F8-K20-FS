import { Router } from 'express';
import { asc, eq, ilike } from 'drizzle-orm';
import { db } from '../db/index.js';
import { books } from '../db/schema.js';
import { requireAuth, requireRoles } from '../middlewares/auth.middleware.js';
import {
  parseBookId,
  validateCreateBookBody,
  validateListBooksQuery,
  validateUpdateBookBody,
} from '../validators/book.validator.js';

const router = Router();

function escapeLikePattern(value) {
  return value.replaceAll('\\', '\\\\').replaceAll('%', '\\%').replaceAll('_', '\\_');
}

router.post('/', requireAuth, requireRoles('librarian'), async (req, res, next) => {
  try {
    const validation = validateCreateBookBody(req.body);
    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }

    const [createdBook] = await db
      .insert(books)
      .values(validation.value)
      .returning();

    return res.status(201).json(createdBook);
  } catch (error) {
    return next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const validation = validateListBooksQuery(req.query);
    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }

    const { q, page, limit } = validation.value;
    const offset = (page - 1) * limit;

    let query = db.select().from(books);
    if (q.length > 0) {
      query = query.where(ilike(books.title, `%${escapeLikePattern(q)}%`));
    }

    const rows = await query
      .orderBy(asc(books.id))
      .limit(limit)
      .offset(offset);

    return res.status(200).json(rows);
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const idResult = parseBookId(req.params.id);
    if (idResult.error) {
      return res.status(400).json({ error: idResult.error });
    }

    const [book] = await db
      .select()
      .from(books)
      .where(eq(books.id, idResult.value));

    if (!book) {
      return res.status(404).json({ error: 'Không tìm thấy sách.' });
    }

    return res.status(200).json(book);
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id', requireAuth, requireRoles('librarian'), async (req, res, next) => {
  try {
    const idResult = parseBookId(req.params.id);
    if (idResult.error) {
      return res.status(400).json({ error: idResult.error });
    }

    const bodyResult = validateUpdateBookBody(req.body);
    if (bodyResult.error) {
      return res.status(400).json({ error: bodyResult.error });
    }

    const [updatedBook] = await db
      .update(books)
      .set(bodyResult.value)
      .where(eq(books.id, idResult.value))
      .returning();

    if (!updatedBook) {
      return res.status(404).json({ error: 'Không tìm thấy sách.' });
    }

    return res.status(200).json(updatedBook);
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', requireAuth, requireRoles('librarian'), async (req, res, next) => {
  try {
    const idResult = parseBookId(req.params.id);
    if (idResult.error) {
      return res.status(400).json({ error: idResult.error });
    }

    const [deletedBook] = await db
      .delete(books)
      .where(eq(books.id, idResult.value))
      .returning({ id: books.id });

    if (!deletedBook) {
      return res.status(404).json({ error: 'Không tìm thấy sách.' });
    }

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

export default router;
