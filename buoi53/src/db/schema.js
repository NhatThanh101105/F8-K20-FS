import { sql } from 'drizzle-orm';
import { check, integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const books = pgTable(
  'books',
  {
    id: serial('id').primaryKey(),
    title: text('title').notNull(),
    author: text('author').notNull(),
    price: integer('price').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    check('books_price_non_negative', sql`${table.price} >= 0`),
    check('books_title_not_empty', sql`length(trim(${table.title})) > 0`),
    check('books_author_not_empty', sql`length(trim(${table.author})) > 0`),
  ]
);
