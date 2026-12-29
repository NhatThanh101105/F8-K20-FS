import { Router } from 'express';
import bcrypt from 'bcrypt';
import { and, eq, gt } from 'drizzle-orm';
import { db } from '../db/index.js';
import { refreshTokens, users } from '../db/schema.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { loginSchema, registerSchema } from '../validators/auth.validator.js';
import {
  createAccessToken,
  generateRefreshToken,
  getClearRefreshCookieOptions,
  getRefreshCookieOptions,
  getRefreshTokenExpiresAt,
  hashRefreshToken,
  REFRESH_TOKEN_COOKIE_NAME,
} from '../utils/token.js';

const router = Router();

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;
const INVALID_CREDENTIALS_MESSAGE = 'Email hoặc mật khẩu không đúng.';
const INVALID_REFRESH_TOKEN_MESSAGE = 'Refresh token không hợp lệ hoặc đã hết hạn.';

function isUniqueViolation(error) {
  return error?.code === '23505' || error?.cause?.code === '23505';
}

router.post('/register', validate(registerSchema, 'body'), async (req, res, next) => {
  try {
    const { email, password } = req.validated.body;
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

router.post('/login', validate(loginSchema, 'body'), async (req, res, next) => {
  try {
    const { email, password } = req.validated.body;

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

    const refreshToken = generateRefreshToken();
    const tokenHash = hashRefreshToken(refreshToken);

    await db.insert(refreshTokens).values({
      userId: user.id,
      tokenHash,
      expiresAt: getRefreshTokenExpiresAt(),
    });

    const accessToken = createAccessToken(user);

    res.cookie(REFRESH_TOKEN_COOKIE_NAME, refreshToken, getRefreshCookieOptions());
    return res.status(200).json({ accessToken });
  } catch (error) {
    return next(error);
  }
});

router.post('/refresh', async (req, res, next) => {
  try {
    const rawRefreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE_NAME];
    if (!rawRefreshToken || typeof rawRefreshToken !== 'string') {
      res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, getClearRefreshCookieOptions());
      return res.status(401).json({ error: INVALID_REFRESH_TOKEN_MESSAGE });
    }

    const tokenHash = hashRefreshToken(rawRefreshToken);

    const rotated = await db.transaction(async (tx) => {
      const [deletedToken] = await tx
        .delete(refreshTokens)
        .where(
          and(
            eq(refreshTokens.tokenHash, tokenHash),
            gt(refreshTokens.expiresAt, new Date())
          )
        )
        .returning({
          id: refreshTokens.id,
          userId: refreshTokens.userId,
        });

      if (!deletedToken) {
        return null;
      }

      const [user] = await tx
        .select({
          id: users.id,
          role: users.role,
        })
        .from(users)
        .where(eq(users.id, deletedToken.userId));

      if (!user) {
        return null;
      }

      const newRefreshToken = generateRefreshToken();
      const newTokenHash = hashRefreshToken(newRefreshToken);

      await tx.insert(refreshTokens).values({
        userId: user.id,
        tokenHash: newTokenHash,
        expiresAt: getRefreshTokenExpiresAt(),
      });

      const accessToken = createAccessToken(user);
      return { accessToken, newRefreshToken };
    });

    if (!rotated) {
      res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, getClearRefreshCookieOptions());
      return res.status(401).json({ error: INVALID_REFRESH_TOKEN_MESSAGE });
    }

    res.cookie(
      REFRESH_TOKEN_COOKIE_NAME,
      rotated.newRefreshToken,
      getRefreshCookieOptions()
    );
    return res.status(200).json({ accessToken: rotated.accessToken });
  } catch (error) {
    return next(error);
  }
});

router.post('/logout', async (req, res, next) => {
  try {
    const rawRefreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE_NAME];
    if (rawRefreshToken && typeof rawRefreshToken === 'string') {
      const tokenHash = hashRefreshToken(rawRefreshToken);
      await db.delete(refreshTokens).where(eq(refreshTokens.tokenHash, tokenHash));
    }

    res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, getClearRefreshCookieOptions());
    return res.status(204).send();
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
