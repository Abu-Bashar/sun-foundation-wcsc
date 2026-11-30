const express = require('express');
const studentController = require('../controllers/studentController');
const { authenticate, authorize } = require('../middleware/auth');
const { documentUpload } = require('../middleware/upload');

const router = express.Router();

router.use(authenticate, authorize('student'));

router.get('/dashboard', studentController.getDashboard);
router.post(
  '/assignments/:assignmentId/submit',
  documentUpload('submissions').single('file'),
  studentController.submitAssignment
);
router.post(
  '/placements/:placementId/apply',
  documentUpload('submissions').single('resume'),
  studentController.applyToPlacement
);

module.exports = router;
