import { z } from 'zod';

export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const rawData = req[source] ?? {};
    const result = schema.safeParse(rawData);

    if (!result.success) {
      const flattened = z.flattenError(result.error);
      const responseBody = {
        message: 'Dữ liệu không hợp lệ',
        fieldErrors: flattened.fieldErrors,
      };

      if (flattened.formErrors.length > 0) {
        responseBody.formErrors = flattened.formErrors;
      }

      return res.status(400).json(responseBody);
    }

    req.validated = {
      ...req.validated,
      [source]: result.data,
    };

    if (source !== 'query') {
      req[source] = result.data;
    }

    return next();
  };
}
