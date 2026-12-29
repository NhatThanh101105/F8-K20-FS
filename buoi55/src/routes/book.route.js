import { Router } from 'express';
import { asc, eq, ilike } from 'drizzle-orm';
import { db } from '../db/index.js';
import { books } from '../db/schema.js';
import { requireAuth, requireRoles } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  bookIdParamsSchema,
  createBookSchema,
  listBooksQuerySchema,
  updateBookSchema,
} from '../validators/book.validator.js';

const router = Router();

function escapeLikePattern(value) {
  return value.replaceAll('\\', '\\\\').replaceAll('%', '\\%').replaceAll('_', '\\_');
}

router.post(
  '/',
  requireAuth,
  requireRoles('librarian'),
  validate(createBookSchema, 'body'),
  async (req, res, next) => {
    try {
      const [createdBook] = await db
        .insert(books)
        .values(req.validated.body)
        .returning();

      return res.status(201).json(createdBook);
    } catch (error) {
      return next(error);
    }
  }
);

router.get('/', validate(listBooksQuerySchema, 'query'), async (req, res, next) => {
  try {
    const { q, page, limit } = req.validated.query;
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

router.get('/:id', validate(bookIdParamsSchema, 'params'), async (req, res, next) => {
  try {
    const { id } = req.validated.params;

    const [book] = await db
      .select()
      .from(books)
      .where(eq(books.id, id));

    if (!book) {
      return res.status(404).json({ error: 'Không tìm thấy sách.' });
    }

    return res.status(200).json(book);
  } catch (error) {
    return next(error);
  }
});

router.patch(
  '/:id',
  requireAuth,
  requireRoles('librarian'),
  validate(bookIdParamsSchema, 'params'),
  validate(updateBookSchema, 'body'),
  async (req, res, next) => {
    try {
      const { id } = req.validated.params;

      const [updatedBook] = await db
        .update(books)
        .set(req.validated.body)
        .where(eq(books.id, id))
        .returning();

      if (!updatedBook) {
        return res.status(404).json({ error: 'Không tìm thấy sách.' });
      }

      return res.status(200).json(updatedBook);
    } catch (error) {
      return next(error);
    }
  }
);

router.delete(
  '/:id',
  requireAuth,
  requireRoles('librarian'),
  validate(bookIdParamsSchema, 'params'),
  async (req, res, next) => {
    try {
      const { id } = req.validated.params;

      const [deletedBook] = await db
        .delete(books)
        .where(eq(books.id, id))
        .returning({ id: books.id });

      if (!deletedBook) {
        return res.status(404).json({ error: 'Không tìm thấy sách.' });
      }

      return res.status(204).send();
    } catch (error) {
      return next(error);
    }
  }
);

export default router;
