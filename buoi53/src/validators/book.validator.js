const SUPPORTED_UPDATE_FIELDS = ['title', 'author', 'price'];
const POSITIVE_INT_REGEX = /^[1-9]\d*$/;
const MAX_LIMIT = 100;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function parseBookId(rawId) {
  if (typeof rawId !== 'string' || !POSITIVE_INT_REGEX.test(rawId)) {
    return { error: 'ID sách không hợp lệ. Phải là số nguyên dương.' };
  }

  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return { error: 'ID sách không hợp lệ.' };
  }

  return { value: id };
}

function validateNonEmptyString(value, fieldName) {
  if (typeof value !== 'string') {
    return { error: `${fieldName} phải là chuỗi.` };
  }

  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return { error: `${fieldName} không được để trống.` };
  }

  return { value: trimmed };
}

function validatePrice(value) {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    return { error: 'price phải là số nguyên không âm.' };
  }

  return { value };
}

export function validateCreateBookBody(body) {
  if (!isPlainObject(body)) {
    return { error: 'Body phải là JSON object hợp lệ.' };
  }

  const titleResult = validateNonEmptyString(body.title, 'title');
  if (titleResult.error) return titleResult;

  const authorResult = validateNonEmptyString(body.author, 'author');
  if (authorResult.error) return authorResult;

  const priceResult = validatePrice(body.price);
  if (priceResult.error) return priceResult;

  return {
    value: {
      title: titleResult.value,
      author: authorResult.value,
      price: priceResult.value,
    },
  };
}

export function validateUpdateBookBody(body) {
  if (!isPlainObject(body)) {
    return { error: 'Body phải là JSON object hợp lệ.' };
  }

  const presentFields = SUPPORTED_UPDATE_FIELDS.filter((field) =>
    Object.prototype.hasOwnProperty.call(body, field)
  );

  if (presentFields.length === 0) {
    return {
      error: 'Body phải có ít nhất một trường được hỗ trợ: title, author, price.',
    };
  }

  const updateData = {};

  if (presentFields.includes('title')) {
    const titleResult = validateNonEmptyString(body.title, 'title');
    if (titleResult.error) return titleResult;
    updateData.title = titleResult.value;
  }

  if (presentFields.includes('author')) {
    const authorResult = validateNonEmptyString(body.author, 'author');
    if (authorResult.error) return authorResult;
    updateData.author = authorResult.value;
  }

  if (presentFields.includes('price')) {
    const priceResult = validatePrice(body.price);
    if (priceResult.error) return priceResult;
    updateData.price = priceResult.value;
  }

  return { value: updateData };
}

export function validateListBooksQuery(query) {
  let q = '';
  if (query.q !== undefined) {
    if (typeof query.q !== 'string') {
      return { error: 'Tham số q phải là chuỗi.' };
    }
    q = query.q.trim();
  }

  let page = 1;
  if (query.page !== undefined) {
    if (typeof query.page !== 'string' || !POSITIVE_INT_REGEX.test(query.page)) {
      return { error: 'Tham số page phải là số nguyên dương.' };
    }
    page = Number(query.page);
    if (!Number.isSafeInteger(page) || page < 1) {
      return { error: 'Tham số page phải là số nguyên dương.' };
    }
  }

  let limit = 5;
  if (query.limit !== undefined) {
    if (typeof query.limit !== 'string' || !POSITIVE_INT_REGEX.test(query.limit)) {
      return { error: 'Tham số limit phải là số nguyên dương.' };
    }
    limit = Number(query.limit);
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
      return { error: `Tham số limit phải là số nguyên từ 1 đến ${MAX_LIMIT}.` };
    }
  }

  return {
    value: {
      q,
      page,
      limit,
    },
  };
}
