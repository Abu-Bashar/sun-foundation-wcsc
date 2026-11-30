const express = require('express');
const { body } = require('express-validator');
const coursesController = require('../controllers/coursesController');
const { authenticate, optionalAuth, authorize } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');
const { imageUpload } = require('../middleware/upload');

const router = express.Router();

router.get('/', optionalAuth, coursesController.listCourses);
router.get('/:slugOrId', coursesController.getCourseBySlug);

router.post(
  '/',
  authenticate,
  authorize('super_admin', 'admin'),
  imageUpload.single('image'),
  [
    body('title').trim().isLength({ min: 3, max: 180 }).withMessage('Course title is required.'),
    body('category').trim().notEmpty().withMessage('Category is required.'),
    body('shortDescription').trim().isLength({ min: 10, max: 360 }).withMessage('Short description is required.'),
    body('description').trim().isLength({ min: 20 }).withMessage('Full course description is required.'),
    body('duration').trim().notEmpty().withMessage('Course duration is required.'),
    body('eligibility').trim().notEmpty().withMessage('Eligibility criteria is required.'),
  ],
  validateRequest,
  coursesController.createCourse
);

router.put(
  '/:id',
  authenticate,
  authorize('super_admin', 'admin'),
  imageUpload.single('image'),
  coursesController.updateCourse
);

router.delete(
  '/:id',
  authenticate,
  authorize('super_admin', 'admin'),
  coursesController.deleteCourse
);

module.exports = router;
