const express = require('express');
const { body } = require('express-validator');
const publicController = require('../controllers/publicController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.get('/home', publicController.getHomeData);
router.get('/search', publicController.globalSearch);
router.get('/site-content', publicController.getSiteContent);

router.put(
  '/site-content/:sectionKey',
  authenticate,
  authorize('super_admin', 'admin'),
  [
    body('title').optional().trim().isLength({ min: 2, max: 200 }),
    body('content').optional().isObject().withMessage('Content must be a valid JSON object.'),
    body('isVerified').optional().isBoolean(),
  ],
  validateRequest,
  publicController.updateSiteContent
);

module.exports = router;
