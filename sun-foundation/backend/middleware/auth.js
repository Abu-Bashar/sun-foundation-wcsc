const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { query } = require('../config/db');
const { AppError, asyncHandler } = require('./errorHandler');

const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
};

const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new AppError('Authentication required. Please log in.', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new AppError('Session expired or invalid token. Please log in again.', 401);
  }

  const result = await query(
    `SELECT id, full_name, email, role, phone, avatar_url, is_active
     FROM users
     WHERE id = $1`,
    [decoded.userId]
  );

  const user = result.rows[0];
  if (!user || !user.is_active) {
    throw new AppError('Account is disabled or no longer exists.', 401);
  }

  req.user = user;
  next();
});

const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const result = await query(
      `SELECT id, full_name, email, role, phone, avatar_url, is_active
       FROM users WHERE id = $1`,
      [decoded.userId]
    );
    if (result.rows[0]?.is_active) {
      req.user = result.rows[0];
    }
  } catch {
    // Ignore invalid optional tokens
  }
  next();
});

const authorize = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required.', 401));
  }
  if (!allowedRoles.includes(req.user.role)) {
    return next(
      new AppError('You do not have permission to perform this action.', 403)
    );
  }
  return next();
};

module.exports = {
  authenticate,
  optionalAuth,
  authorize,
};
