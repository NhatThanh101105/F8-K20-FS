DROP TABLE IF EXISTS books;

CREATE TABLE books (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  pages INTEGER NOT NULL CHECK (pages > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO books (title, author, pages) VALUES
  ('Learning SQL', 'Alan Beaulieu', 338),
  ('Clean Code', 'Robert C. Martin', 464),
  ('The Little Prince', 'Antoine de Saint-Exupery', 96);
