const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const admissionsController = require('../controllers/admissionsController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many submissions. Please wait a few minutes.' },
});

router.post(
  '/apply',
  submitLimiter,
  [
    body('fullName').trim().isLength({ min: 2, max: 150 }).withMessage('Full name is required.'),
    body('dateOfBirth').isISO8601().withMessage('Valid date of birth is required.'),
    body('email').trim().isEmail().withMessage('Valid email address is required.'),
    body('mobileNumber').trim().isLength({ min: 8, max: 25 }).withMessage('Valid mobile number is required.'),
    body('address').trim().isLength({ min: 5 }).withMessage('Address is required.'),
    body('educationalQualification').trim().notEmpty().withMessage('Educational qualification is required.'),
    body('coursePreference').trim().notEmpty().withMessage('Course preference is required.'),
  ],
  validateRequest,
  admissionsController.submitApplication
);

router.get('/track', admissionsController.trackApplicationStatus);

router.get(
  '/',
  authenticate,
  authorize('super_admin', 'admin'),
  admissionsController.listApplications
);

router.get(
  '/export',
  authenticate,
  authorize('super_admin', 'admin'),
  admissionsController.exportApplicationsCsv
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('super_admin', 'admin'),
  [
    body('status')
      .isIn(['pending', 'under_review', 'approved', 'rejected', 'waitlisted'])
      .withMessage('Invalid status value.'),
  ],
  validateRequest,
  admissionsController.updateApplicationStatus
);

module.exports = router;
