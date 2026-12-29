import { z } from 'zod';

const emailSchema = z
  .string({ error: 'Email là bắt buộc' })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: 'Email không đúng định dạng' }));

export const registerSchema = z.object({
  email: emailSchema,
  password: z
    .string({ error: 'Mật khẩu là bắt buộc' })
    .min(8, { error: 'Mật khẩu phải có ít nhất 8 ký tự' }),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ error: 'Mật khẩu là bắt buộc' })
    .min(1, { error: 'Mật khẩu là bắt buộc' }),
});
