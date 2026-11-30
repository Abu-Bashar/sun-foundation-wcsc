const { query } = require('../config/db');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

const getStudentRecordByUserId = async (userId) => {
  const res = await query('SELECT * FROM students WHERE user_id = $1', [userId]);
  if (res.rows.length === 0) {
    throw new AppError('Student profile not found for this account.', 404);
  }
  return res.rows[0];
};

const getDashboard = asyncHandler(async (req, res) => {
  const student = await getStudentRecordByUserId(req.user.id);

  const [
    enrollmentsRes,
    attendanceRes,
    assignmentsRes,
    resourcesRes,
    announcementsRes,
    certificatesRes,
    placementsRes,
    placementAppsRes,
  ] = await Promise.all([
    query(
      `SELECT e.*, c.title AS course_title, c.slug AS course_slug, c.duration, c.mode,
              c.category, f.name AS trainer_name
       FROM enrollments e
       JOIN courses c ON c.id = e.course_id
       LEFT JOIN faculty f ON f.id = c.faculty_id
       WHERE e.student_id = $1
       ORDER BY e.enrolled_at DESC`,
      [student.id]
    ),
    query(
      `SELECT a.*, c.title AS course_title
       FROM attendance a
       JOIN courses c ON c.id = a.course_id
       WHERE a.student_id = $1
       ORDER BY a.attendance_date DESC
       LIMIT 60`,
      [student.id]
    ),
    query(
      `SELECT asg.*, c.title AS course_title,
              sub.id AS submission_id, sub.submission_text, sub.file_url AS submission_file_url,
              sub.score, sub.feedback, sub.status AS submission_status, sub.submitted_at
       FROM assignments asg
       JOIN courses c ON c.id = asg.course_id
       JOIN enrollments e ON e.course_id = asg.course_id AND e.student_id = $1
       LEFT JOIN assignment_submissions sub
         ON sub.assignment_id = asg.id AND sub.student_id = $1
       ORDER BY asg.due_date ASC`,
      [student.id]
    ),
    query(
      `SELECT r.*, c.title AS course_title
       FROM resources r
       JOIN courses c ON c.id = r.course_id
       JOIN enrollments e ON e.course_id = r.course_id AND e.student_id = $1
       ORDER BY r.created_at DESC`,
      [student.id]
    ),
    query(
      `SELECT id, title, summary, content, category, is_pinned, published_at
       FROM announcements
       WHERE is_published = TRUE AND (expires_at IS NULL OR expires_at > NOW())
       ORDER BY is_pinned DESC, published_at DESC
       LIMIT 8`
    ),
    query(
      `SELECT cert.*, c.title AS course_title, c.duration
       FROM certificates cert
       JOIN courses c ON c.id = cert.course_id
       WHERE cert.student_id = $1 AND cert.status = 'issued'
       ORDER BY cert.issue_date DESC`,
      [student.id]
    ),
    query(
      `SELECT p.*, c.title AS course_title
       FROM placements p
       LEFT JOIN courses c ON c.id = p.course_id
       WHERE p.status = 'open'
       ORDER BY p.created_at DESC
       LIMIT 12`
    ),
    query(
      `SELECT pa.*, p.title AS placement_title, p.company_name
       FROM placement_applications pa
       JOIN placements p ON p.id = pa.placement_id
       WHERE pa.student_id = $1
       ORDER BY pa.applied_at DESC`,
      [student.id]
    ),
  ]);

  const attendanceLogs = attendanceRes.rows;
  const totalSessions = attendanceLogs.length;
  const presentSessions = attendanceLogs.filter(
    (a) => a.status === 'present' || a.status === 'late'
  ).length;
  const attendancePercentage =
    totalSessions > 0 ? Math.round((presentSessions / totalSessions) * 100) : 0;

  res.json({
    success: true,
    data: {
      user: req.user,
      student,
      enrollments: enrollmentsRes.rows,
      attendance: {
        logs: attendanceLogs,
        totalSessions,
        presentSessions,
        percentage: attendancePercentage,
      },
      assignments: assignmentsRes.rows,
      resources: resourcesRes.rows,
      announcements: announcementsRes.rows,
      certificates: certificatesRes.rows,
      placements: placementsRes.rows,
      placementApplications: placementAppsRes.rows,
    },
  });
});

const submitAssignment = asyncHandler(async (req, res) => {
  const { assignmentId } = req.params;
  const { submissionText } = req.body;
  const student = await getStudentRecordByUserId(req.user.id);

  // Verify assignment belongs to an enrolled course
  const check = await query(
    `SELECT a.id
     FROM assignments a
     JOIN enrollments e ON e.course_id = a.course_id AND e.student_id = $1
     WHERE a.id = $2`,
    [student.id, assignmentId]
  );

  if (check.rows.length === 0) {
    throw new AppError('Assignment not found or you are not enrolled in this course.', 404);
  }

  const fileUrl = req.file ? `/uploads/submissions/${req.file.filename}` : null;
  if (!submissionText?.trim() && !fileUrl) {
    throw new AppError('Please provide submission notes or upload a file.', 400);
  }

  const result = await query(
    `INSERT INTO assignment_submissions (assignment_id, student_id, submission_text, file_url, status, submitted_at)
     VALUES ($1, $2, $3, $4, 'submitted', NOW())
     ON CONFLICT (assignment_id, student_id)
     DO UPDATE SET
       submission_text = COALESCE(EXCLUDED.submission_text, assignment_submissions.submission_text),
       file_url = COALESCE(EXCLUDED.file_url, assignment_submissions.file_url),
       status = 'submitted',
       submitted_at = NOW()
     RETURNING *`,
    [assignmentId, student.id, submissionText?.trim() || null, fileUrl]
  );

  res.status(201).json({
    success: true,
    message: 'Assignment submitted successfully.',
    data: result.rows[0],
  });
});

const applyToPlacement = asyncHandler(async (req, res) => {
  const { placementId } = req.params;
  const { coverNote } = req.body;
  const student = await getStudentRecordByUserId(req.user.id);

  const placementRes = await query(
    `SELECT id, status FROM placements WHERE id = $1`,
    [placementId]
  );
  if (placementRes.rows.length === 0 || placementRes.rows[0].status !== 'open') {
    throw new AppError('Placement opportunity is not open.', 400);
  }

  const resumeUrl = req.file ? `/uploads/submissions/${req.file.filename}` : null;

  const result = await query(
    `INSERT INTO placement_applications (placement_id, student_id, cover_note, resume_url)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (placement_id, student_id) DO NOTHING
     RETURNING *`,
    [placementId, student.id, coverNote?.trim() || null, resumeUrl]
  );

  if (result.rows.length === 0) {
    throw new AppError('You have already applied for this placement opportunity.', 409);
  }

  res.status(201).json({
    success: true,
    message: 'Placement application submitted successfully.',
    data: result.rows[0],
  });
});

module.exports = {
  getDashboard,
  submitAssignment,
  applyToPlacement,
};
