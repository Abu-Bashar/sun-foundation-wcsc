const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');
const { documentUpload } = require('../middleware/upload');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
});

router.post(
  '/register',
  authLimiter,
  [
    body('fullName').trim().isLength({ min: 2, max: 150 }).withMessage('Full name is required (min 2 chars).'),
    body('email').trim().isEmail().withMessage('Valid email address is required.'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long.'),
    body('phone').optional({ values: 'falsy' }).isLength({ min: 7, max: 25 }),
  ],
  validateRequest,
  authController.register
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').trim().isEmail().withMessage('Valid email is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validateRequest,
  authController.login
);

router.get('/me', authenticate, authController.getMe);

router.put(
  '/profile',
  authenticate,
  documentUpload('avatars').single('avatar'),
  [
    body('fullName').optional().trim().isLength({ min: 2, max: 150 }),
    body('phone').optional({ values: 'falsy' }).isLength({ min: 7, max: 25 }),
  ],
  validateRequest,
  authController.updateProfile
);

router.put(
  '/password',
  authenticate,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters.'),
  ],
  validateRequest,
  authController.changePassword
);

module.exports = router;
