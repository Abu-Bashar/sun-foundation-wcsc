const { validationResult } = require('express-validator');
const { AppError } = require('./errorHandler');

const validateRequest = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((e) => ({
      field: e.path || e.param,
      message: e.msg,
    }));
    return next(new AppError(formatted[0]?.message || 'Validation failed', 422, formatted));
  }
  return next();
};

module.exports = { validateRequest };
