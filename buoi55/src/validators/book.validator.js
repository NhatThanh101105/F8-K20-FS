import { z } from 'zod';

const nonEmptyText = (label) =>
  z
    .string({ error: `${label} là bắt buộc` })
    .trim()
    .min(1, { error: `${label} không được để trống` });

const priceSchema = z
  .number({ error: 'Giá là số nguyên từ 0' })
  .int({ error: 'Giá là số nguyên từ 0' })
  .min(0, { error: 'Giá là số nguyên từ 0' });

export const bookIdParamsSchema = z.object({
  id: z.coerce
    .number({ error: 'ID sách phải là số nguyên dương' })
    .int({ error: 'ID sách phải là số nguyên dương' })
    .min(1, { error: 'ID sách phải là số nguyên dương' }),
});

export const createBookSchema = z.object({
  title: nonEmptyText('Tiêu đề'),
  author: nonEmptyText('Tác giả'),
  price: priceSchema,
});

export const updateBookSchema = z
  .object({
    title: nonEmptyText('Tiêu đề').optional(),
    author: nonEmptyText('Tác giả').optional(),
    price: priceSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    error: 'Cần ít nhất một trường để cập nhật (title, author hoặc price)',
  });

export const listBooksQuerySchema = z.object({
  q: z
    .string({ error: 'Từ khóa tìm kiếm phải là chuỗi' })
    .trim()
    .default(''),
  page: z.coerce
    .number({ error: 'Trang phải là số nguyên từ 1' })
    .int({ error: 'Trang phải là số nguyên từ 1' })
    .min(1, { error: 'Trang phải là số nguyên từ 1' })
    .default(1),
  limit: z.coerce
    .number({ error: 'Giới hạn phải là số nguyên từ 1 đến 50' })
    .int({ error: 'Giới hạn phải là số nguyên từ 1 đến 50' })
    .min(1, { error: 'Giới hạn phải là số nguyên từ 1 đến 50' })
    .max(50, { error: 'Giới hạn phải là số nguyên từ 1 đến 50' })
    .default(10),
});
