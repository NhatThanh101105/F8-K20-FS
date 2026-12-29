import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

export const REFRESH_TOKEN_COOKIE_NAME = 'refreshToken';
export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function generateRefreshToken() {
  return crypto.randomBytes(32).toString('base64url');
}

export function hashRefreshToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function getRefreshTokenExpiresAt() {
  return new Date(Date.now() + REFRESH_TOKEN_TTL_MS);
}

function getBaseCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    path: '/auth',
    secure: process.env.NODE_ENV === 'production',
  };
}

export function getRefreshCookieOptions() {
  return {
    ...getBaseCookieOptions(),
    maxAge: REFRESH_TOKEN_TTL_MS,
  };
}

export function getClearRefreshCookieOptions() {
  return getBaseCookieOptions();
}

export function createAccessToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );
}
