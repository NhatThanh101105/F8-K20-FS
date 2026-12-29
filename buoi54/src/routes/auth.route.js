import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import {
  validateLoginBody,
  validateRegisterBody,
} from '../validators/auth.validator.js';

const router = Router();

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;
const INVALID_CREDENTIALS_MESSAGE = 'Email hoặc mật khẩu không đúng.';

function isUniqueViolation(error) {
  return error?.code === '23505' || error?.cause?.code === '23505';
}

router.post('/register', async (req, res, next) => {
  try {
    const validation = validateRegisterBody(req.body);
    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }

    const { email, password } = validation.value;
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const [createdUser] = await db
      .insert(users)
      .values({
        email,
        passwordHash,
        role: 'reader',
      })
      .returning({
        id: users.id,
        email: users.email,
        role: users.role,
      });

    return res.status(201).json(createdUser);
  } catch (error) {
    if (isUniqueViolation(error)) {
      return res.status(409).json({ error: 'Email đã tồn tại.' });
    }
    return next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const validation = validateLoginBody(req.body);
    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }

    const { email, password } = validation.value;

    const [user] = await db
      .select({
        id: users.id,
        passwordHash: users.passwordHash,
        role: users.role,
      })
      .from(users)
      .where(eq(users.email, email));

    if (!user) {
      return res.status(401).json({ error: INVALID_CREDENTIALS_MESSAGE });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: INVALID_CREDENTIALS_MESSAGE });
    }

    const accessToken = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );

    return res.status(200).json({ accessToken });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, req.user.id));

    if (!user) {
      return res.status(401).json({ error: 'Người dùng không tồn tại.' });
    }

    return res.status(200).json(user);
  } catch (error) {
    return next(error);
  }
});

export default router;
