const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const communityController = require('../controllers/communityController');
const { authenticate, optionalAuth, authorize } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');
const { imageUpload } = require('../middleware/upload');

const router = express.Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { success: false, message: 'Too many contact requests. Please wait a few minutes.' },
});

// Faculty
router.get('/faculty', communityController.listFaculty);
router.post(
  '/faculty',
  authenticate,
  authorize('super_admin', 'admin'),
  imageUpload.single('photo'),
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('designation').trim().notEmpty().withMessage('Designation is required.'),
    body('department').trim().notEmpty().withMessage('Department is required.'),
    body('qualification').trim().notEmpty().withMessage('Qualification is required.'),
    body('bio').trim().notEmpty().withMessage('Bio is required.'),
  ],
  validateRequest,
  communityController.createFaculty
);
router.put('/faculty/:id', authenticate, authorize('super_admin', 'admin'), imageUpload.single('photo'), communityController.updateFaculty);
router.delete('/faculty/:id', authenticate, authorize('super_admin', 'admin'), communityController.deleteFaculty);

// Announcements
router.get('/announcements', optionalAuth, communityController.listAnnouncements);
router.post(
  '/announcements',
  authenticate,
  authorize('super_admin', 'admin', 'trainer'),
  [
    body('title').trim().isLength({ min: 3 }),
    body('summary').trim().isLength({ min: 5 }),
    body('content').trim().isLength({ min: 10 }),
  ],
  validateRequest,
  communityController.createAnnouncement
);
router.put('/announcements/:id', authenticate, authorize('super_admin', 'admin'), communityController.updateAnnouncement);
router.delete('/announcements/:id', authenticate, authorize('super_admin', 'admin'), communityController.deleteAnnouncement);

// Events
router.get('/events', optionalAuth, communityController.listEvents);
router.post(
  '/events',
  authenticate,
  authorize('super_admin', 'admin'),
  imageUpload.single('image'),
  [
    body('title').trim().isLength({ min: 3 }),
    body('description').trim().isLength({ min: 10 }),
    body('eventDate').isISO8601(),
    body('location').trim().notEmpty(),
  ],
  validateRequest,
  communityController.createEvent
);
router.delete('/events/:id', authenticate, authorize('super_admin', 'admin'), communityController.deleteEvent);

// Gallery
router.get('/gallery', communityController.listGallery);
router.post(
  '/gallery',
  authenticate,
  authorize('super_admin', 'admin'),
  imageUpload.single('image'),
  [body('title').trim().isLength({ min: 2 }).withMessage('Image title is required.')],
  validateRequest,
  communityController.uploadGalleryImage
);
router.delete('/gallery/:id', authenticate, authorize('super_admin', 'admin'), communityController.deleteGalleryImage);

// Testimonials
router.get('/testimonials', optionalAuth, communityController.listTestimonials);
router.post(
  '/testimonials',
  authenticate,
  authorize('super_admin', 'admin'),
  [
    body('personName').trim().notEmpty(),
    body('roleOrBatch').trim().notEmpty(),
    body('quote').trim().isLength({ min: 10 }),
  ],
  validateRequest,
  communityController.createTestimonial
);
router.delete('/testimonials/:id', authenticate, authorize('super_admin', 'admin'), communityController.deleteTestimonial);

// Placements
router.get('/placements', optionalAuth, communityController.listPlacements);
router.post(
  '/placements',
  authenticate,
  authorize('super_admin', 'admin'),
  [
    body('title').trim().notEmpty(),
    body('companyName').trim().notEmpty(),
    body('location').trim().notEmpty(),
    body('eligibility').trim().notEmpty(),
    body('description').trim().isLength({ min: 10 }),
  ],
  validateRequest,
  communityController.createPlacement
);
router.put('/placements/:id', authenticate, authorize('super_admin', 'admin'), communityController.updatePlacement);
router.delete('/placements/:id', authenticate, authorize('super_admin', 'admin'), communityController.deletePlacement);

// Contact Messages
router.post(
  '/contact',
  contactLimiter,
  [
    body('fullName').trim().isLength({ min: 2 }).withMessage('Full name is required.'),
    body('email').trim().isEmail().withMessage('Valid email is required.'),
    body('subject').trim().isLength({ min: 3 }).withMessage('Subject is required.'),
    body('message').trim().isLength({ min: 10 }).withMessage('Message must be at least 10 characters.'),
  ],
  validateRequest,
  communityController.submitContactMessage
);
router.get('/contact', authenticate, authorize('super_admin', 'admin'), communityController.listContactMessages);
router.patch('/contact/:id', authenticate, authorize('super_admin', 'admin'), communityController.updateContactMessage);

module.exports = router;
