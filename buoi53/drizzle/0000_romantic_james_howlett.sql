CREATE TABLE "books" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"author" text NOT NULL,
	"price" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "books_price_non_negative" CHECK ("books"."price" >= 0),
	CONSTRAINT "books_title_not_empty" CHECK (length(trim("books"."title")) > 0),
	CONSTRAINT "books_author_not_empty" CHECK (length(trim("books"."author")) > 0)
);
