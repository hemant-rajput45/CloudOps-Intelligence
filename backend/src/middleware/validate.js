import { ApiError } from '../utils/ApiError.js';

export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const { error, value } = schema.validate(req[source], { abortEarly: false, stripUnknown: true, convert: true });
    if (error) return next(new ApiError(400, 'Invalid request', error.details.map((item) => item.message)));
    if (source === 'body') req.body = value;
    else req.validatedQuery = value;
    next();
  };
}
