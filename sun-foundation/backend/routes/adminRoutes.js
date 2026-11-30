const express = require('express');
const { body } = require('express-validator');
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');
const { documentUpload } = require('../middleware/upload');

const router = express.Router();

router.use(authenticate, authorize('super_admin', 'admin', 'trainer'));

// Analytics
router.get('/analytics', adminController.getAnalytics);

// Students & Enrollments
router.get('/students', adminController.listStudents);
router.get('/students/export', authorize('super_admin', 'admin'), adminController.exportStudentsCsv);
router.post(
  '/students',
  authorize('super_admin', 'admin'),
  [
    body('fullName').trim().isLength({ min: 2 }).withMessage('Full name is required.'),
    body('email').trim().isEmail().withMessage('Valid email is required.'),
  ],
  validateRequest,
  adminController.createStudent
);
router.put('/students/:id', authorize('super_admin', 'admin'), adminController.updateStudent);
router.post('/enrollments', authorize('super_admin', 'admin'), adminController.enrollStudent);

// Attendance (Admin + Trainer)
router.get('/attendance', adminController.getCourseAttendance);
router.post(
  '/attendance',
  [
    body('courseId').isInt().withMessage('Course ID is required.'),
    body('attendanceDate').isISO8601().withMessage('Attendance date is required.'),
    body('records').isArray({ min: 1 }).withMessage('Attendance records are required.'),
  ],
  validateRequest,
  adminController.markAttendance
);

// Assignments & Grading (Admin + Trainer)
router.get('/assignments', adminController.listAssignments);
router.post(
  '/assignments',
  documentUpload('resources').single('attachment'),
  [
    body('courseId').isInt().withMessage('Course ID is required.'),
    body('title').trim().isLength({ min: 3 }).withMessage('Assignment title is required.'),
    body('description').trim().isLength({ min: 5 }).withMessage('Assignment description is required.'),
    body('dueDate').isISO8601().withMessage('Due date is required.'),
  ],
  validateRequest,
  adminController.createAssignment
);
router.patch('/submissions/:submissionId/grade', adminController.gradeSubmission);

// Learning Resources (Admin + Trainer)
router.get('/resources', adminController.listResources);
router.post(
  '/resources',
  documentUpload('resources').single('file'),
  [
    body('courseId').isInt().withMessage('Course ID is required.'),
    body('title').trim().isLength({ min: 3 }).withMessage('Resource title is required.'),
  ],
  validateRequest,
  adminController.createResource
);
router.delete('/resources/:id', adminController.deleteResource);

// Certificates (Admin + Super Admin)
router.get('/certificates', authorize('super_admin', 'admin'), adminController.listCertificates);
router.post(
  '/certificates',
  authorize('super_admin', 'admin'),
  [
    body('studentId').isInt().withMessage('Student ID is required.'),
    body('courseId').isInt().withMessage('Course ID is required.'),
    body('grade').trim().notEmpty().withMessage('Grade is required.'),
  ],
  validateRequest,
  adminController.issueCertificate
);

// User & Role Management (Super Admin only)
router.get('/users', authorize('super_admin'), adminController.listUsers);
router.post(
  '/users',
  authorize('super_admin'),
  [
    body('fullName').trim().isLength({ min: 2 }),
    body('email').trim().isEmail(),
    body('password').isLength({ min: 8 }),
    body('role').isIn(['super_admin', 'admin', 'trainer', 'student']),
  ],
  validateRequest,
  adminController.createStaffUser
);
router.patch('/users/:id', authorize('super_admin'), adminController.updateUserRoleOrStatus);

module.exports = router;
