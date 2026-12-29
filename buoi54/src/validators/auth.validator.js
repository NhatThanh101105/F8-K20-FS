const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function normalizeEmail(rawEmail) {
  if (typeof rawEmail !== 'string') {
    return { error: 'Email là bắt buộc và phải là chuỗi.' };
  }

  const email = rawEmail.trim().toLowerCase();
  if (email.length === 0 || !EMAIL_REGEX.test(email)) {
    return { error: 'Email không hợp lệ.' };
  }

  return { value: email };
}

export function validateRegisterBody(body) {
  if (!isPlainObject(body)) {
    return { error: 'Body phải là JSON object hợp lệ.' };
  }

  const emailResult = normalizeEmail(body.email);
  if (emailResult.error) return emailResult;

  if (typeof body.password !== 'string' || body.password.length < MIN_PASSWORD_LENGTH) {
    return { error: `Mật khẩu phải có ít nhất ${MIN_PASSWORD_LENGTH} ký tự.` };
  }

  return {
    value: {
      email: emailResult.value,
      password: body.password,
    },
  };
}

export function validateLoginBody(body) {
  if (!isPlainObject(body)) {
    return { error: 'Body phải là JSON object hợp lệ.' };
  }

  const emailResult = normalizeEmail(body.email);
  if (emailResult.error) return emailResult;

  if (typeof body.password !== 'string' || body.password.length === 0) {
    return { error: 'Mật khẩu là bắt buộc.' };
  }

  return {
    value: {
      email: emailResult.value,
      password: body.password,
    },
  };
}
