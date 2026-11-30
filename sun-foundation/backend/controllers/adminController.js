const bcrypt = require('bcryptjs');
const env = require('../config/env');
const { query, withTransaction } = require('../config/db');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { generateReferenceCode, buildCsv, parsePagination } = require('../utils/sanitize');

const getAnalytics = asyncHandler(async (_req, res) => {
  const [
    countsRes,
    applicationsByStatusRes,
    enrollmentsByCourseRes,
    recentApplicationsRes,
    unverifiedRes,
  ] = await Promise.all([
    query(`
      SELECT
        (SELECT COUNT(*)::int FROM students) AS total_students,
        (SELECT COUNT(*)::int FROM courses WHERE status = 'active') AS active_courses,
        (SELECT COUNT(*)::int FROM courses WHERE is_verified = TRUE AND status = 'active') AS verified_courses,
        (SELECT COUNT(*)::int FROM applications) AS total_applications,
        (SELECT COUNT(*)::int FROM applications WHERE status = 'pending') AS pending_applications,
        (SELECT COUNT(*)::int FROM faculty) AS total_faculty,
        (SELECT COUNT(*)::int FROM placements WHERE status = 'open') AS open_placements,
        (SELECT COUNT(*)::int FROM contact_messages WHERE status = 'new') AS new_messages,
        (SELECT COUNT(*)::int FROM events WHERE is_published = TRUE) AS published_events,
        (SELECT COUNT(*)::int FROM announcements WHERE is_published = TRUE) AS published_announcements,
        (SELECT COUNT(*)::int FROM certificates WHERE status = 'issued') AS issued_certificates
    `),
    query(`
      SELECT status, COUNT(*)::int AS count
      FROM applications
      GROUP BY status
      ORDER BY count DESC
    `),
    query(`
      SELECT c.id, c.title, c.is_verified, COUNT(e.id)::int AS enrolled_count
      FROM courses c
      LEFT JOIN enrollments e ON e.course_id = c.id
      WHERE c.status = 'active'
      GROUP BY c.id, c.title, c.is_verified
      ORDER BY enrolled_count DESC, c.id ASC
    `),
    query(`
      SELECT id, reference_code, full_name, course_preference, status, created_at
      FROM applications
      ORDER BY created_at DESC
      LIMIT 6
    `),
    query(`
      SELECT
        (SELECT COUNT(*)::int FROM site_content WHERE is_verified = FALSE) AS unverified_content_sections,
        (SELECT COUNT(*)::int FROM courses WHERE is_verified = FALSE) AS unverified_courses
    `),
  ]);

  res.json({
    success: true,
    data: {
      summary: countsRes.rows[0],
      applicationsByStatus: applicationsByStatusRes.rows,
      enrollmentsByCourse: enrollmentsByCourseRes.rows,
      recentApplications: recentApplicationsRes.rows,
      verificationChecklist: unverifiedRes.rows[0],
    },
  });
});

// ------------------------------------------------------------------------------
// STUDENTS & ENROLLMENTS
// ------------------------------------------------------------------------------
const listStudents = asyncHandler(async (req, res) => {
  const { search, status } = req.query;
  const { page, limit, offset } = parsePagination(req.query, 15, 100);

  const conditions = [];
  const params = [];

  if (status && status !== 'all') {
    params.push(status);
    conditions.push(`s.status = $${params.length}`);
  }
  if (search) {
    params.push(`%${String(search).trim()}%`);
    conditions.push(
      `(u.full_name ILIKE $${params.length} OR u.email ILIKE $${params.length} OR s.enrollment_no ILIKE $${params.length})`
    );
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const countRes = await query(
    `SELECT COUNT(*)::int AS total
     FROM students s JOIN users u ON u.id = s.user_id ${whereClause}`,
    params
  );

  const listParams = [...params, limit, offset];
  const rowsRes = await query(
    `SELECT s.*, u.full_name, u.email, u.phone, u.is_active,
            COALESCE(
              json_agg(
                json_build_object(
                  'enrollment_id', e.id,
                  'course_id', c.id,
                  'course_title', c.title,
                  'batch_code', e.batch_code,
                  'progress_percent', e.progress_percent,
                  'assessment_score', e.assessment_score,
                  'assessment_grade', e.assessment_grade,
                  'status', e.status
                )
              ) FILTER (WHERE e.id IS NOT NULL),
              '[]'::json
            ) AS enrollments
     FROM students s
     JOIN users u ON u.id = s.user_id
     LEFT JOIN enrollments e ON e.student_id = s.id
     LEFT JOIN courses c ON c.id = e.course_id
     ${whereClause}
     GROUP BY s.id, u.full_name, u.email, u.phone, u.is_active
     ORDER BY s.created_at DESC
     LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
    listParams
  );

  res.json({
    success: true,
    data: {
      items: rowsRes.rows,
      pagination: {
        page,
        limit,
        total: countRes.rows[0].total,
        totalPages: Math.max(1, Math.ceil(countRes.rows[0].total / limit)),
      },
    },
  });
});

const createStudent = asyncHandler(async (req, res) => {
  const {
    fullName,
    email,
    password,
    phone,
    dateOfBirth,
    gender,
    address,
    city,
    state,
    guardianName,
    guardianPhone,
    educationalQualification,
    courseId,
    batchCode,
  } = req.body;

  const normalizedEmail = String(email).trim().toLowerCase();
  const exists = await query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
  if (exists.rows.length > 0) {
    throw new AppError('A user with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password || 'Student@1234', env.bcryptRounds);
  const enrollmentNo = generateReferenceCode('WCSC-STU');

  const created = await withTransaction(async (client) => {
    const userRes = await client.query(
      `INSERT INTO users (full_name, email, password_hash, role, phone)
       VALUES ($1, $2, $3, 'student', $4)
       RETURNING id, full_name, email, role, phone`,
      [fullName.trim(), normalizedEmail, passwordHash, phone?.trim() || null]
    );
    const user = userRes.rows[0];

    const stuRes = await client.query(
      `INSERT INTO students (
         user_id, enrollment_no, date_of_birth, gender, address, city, state,
         guardian_name, guardian_phone, educational_qualification
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [
        user.id,
        enrollmentNo,
        dateOfBirth || null,
        gender || null,
        address || null,
        city || null,
        state || 'India',
        guardianName || null,
        guardianPhone || null,
        educationalQualification || null,
      ]
    );
    const student = stuRes.rows[0];

    if (courseId) {
      await client.query(
        `INSERT INTO enrollments (student_id, course_id, batch_code)
         VALUES ($1, $2, $3)`,
        [student.id, Number(courseId), batchCode || 'BATCH-01']
      );
    }

    return { user, student };
  });

  res.status(201).json({
    success: true,
    message: 'Student created successfully.',
    data: created,
  });
});

const updateStudent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    fullName,
    phone,
    status,
    isActive,
    address,
    city,
    state,
    educationalQualification,
    guardianName,
    guardianPhone,
  } = req.body;

  const existing = await query('SELECT * FROM students WHERE id = $1', [id]);
  if (existing.rows.length === 0) {
    throw new AppError('Student not found.', 404);
  }
  const student = existing.rows[0];

  await withTransaction(async (client) => {
    await client.query(
      `UPDATE users
       SET full_name = COALESCE($1, full_name),
           phone = COALESCE($2, phone),
           is_active = COALESCE($3, is_active)
       WHERE id = $4`,
      [fullName || null, phone || null, typeof isActive === 'boolean' ? isActive : null, student.user_id]
    );

    await client.query(
      `UPDATE students
       SET status = COALESCE($1, status),
           address = COALESCE($2, address),
           city = COALESCE($3, city),
           state = COALESCE($4, state),
           educational_qualification = COALESCE($5, educational_qualification),
           guardian_name = COALESCE($6, guardian_name),
           guardian_phone = COALESCE($7, guardian_phone)
       WHERE id = $8`,
      [
        status || null,
        address ?? null,
        city ?? null,
        state ?? null,
        educationalQualification ?? null,
        guardianName ?? null,
        guardianPhone ?? null,
        id,
      ]
    );
  });

  res.json({
    success: true,
    message: 'Student record updated.',
  });
});

const enrollStudent = asyncHandler(async (req, res) => {
  const { studentId, courseId, batchCode, progressPercent, assessmentScore, assessmentGrade, status } = req.body;

  const result = await query(
    `INSERT INTO enrollments (student_id, course_id, batch_code, progress_percent, assessment_score, assessment_grade, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (student_id, course_id, batch_code)
     DO UPDATE SET
       progress_percent = COALESCE(EXCLUDED.progress_percent, enrollments.progress_percent),
       assessment_score = COALESCE(EXCLUDED.assessment_score, enrollments.assessment_score),
       assessment_grade = COALESCE(EXCLUDED.assessment_grade, enrollments.assessment_grade),
       status = COALESCE(EXCLUDED.status, enrollments.status)
     RETURNING *`,
    [
      Number(studentId),
      Number(courseId),
      batchCode || 'BATCH-01',
      progressPercent !== undefined ? Number(progressPercent) : 0,
      assessmentScore !== undefined && assessmentScore !== '' ? Number(assessmentScore) : null,
      assessmentGrade || null,
      status || 'enrolled',
    ]
  );

  res.status(201).json({
    success: true,
    message: 'Student enrollment saved.',
    data: result.rows[0],
  });
});

const exportStudentsCsv = asyncHandler(async (_req, res) => {
  const result = await query(
    `SELECT s.enrollment_no, u.full_name, u.email, u.phone, s.educational_qualification,
            s.city, s.state, s.status, s.created_at
     FROM students s
     JOIN users u ON u.id = s.user_id
     ORDER BY s.created_at DESC`
  );

  const csv = buildCsv(
    [
      { key: 'enrollment_no', label: 'Enrollment No' },
      { key: 'full_name', label: 'Full Name' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'educational_qualification', label: 'Qualification' },
      { key: 'city', label: 'City' },
      { key: 'state', label: 'State' },
      { key: 'status', label: 'Status' },
      { key: 'created_at', label: 'Registered At' },
    ],
    result.rows
  );

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="wcsc-students.csv"');
  res.send(csv);
});

// ------------------------------------------------------------------------------
// USER & RBAC MANAGEMENT (Super Admin)
// ------------------------------------------------------------------------------
const listUsers = asyncHandler(async (_req, res) => {
  const result = await query(
    `SELECT id, full_name, email, role, phone, is_active, last_login_at, created_at
     FROM users
     ORDER BY id ASC`
  );
  res.json({ success: true, data: result.rows });
});

const createStaffUser = asyncHandler(async (req, res) => {
  const { fullName, email, password, role, phone } = req.body;
  if (!['super_admin', 'admin', 'trainer', 'student'].includes(role)) {
    throw new AppError('Invalid user role specified.', 400);
  }
  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
  const result = await query(
    `INSERT INTO users (full_name, email, password_hash, role, phone)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, full_name, email, role, phone, is_active, created_at`,
    [fullName.trim(), String(email).trim().toLowerCase(), passwordHash, role, phone || null]
  );

  res.status(201).json({
    success: true,
    message: 'User account created.',
    data: result.rows[0],
  });
});

const updateUserRoleOrStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role, isActive } = req.body;

  if (Number(id) === req.user.id && isActive === false) {
    throw new AppError('You cannot deactivate your own Super Admin account.', 400);
  }

  const result = await query(
    `UPDATE users
     SET role = COALESCE($1, role),
         is_active = COALESCE($2, is_active)
     WHERE id = $3
     RETURNING id, full_name, email, role, phone, is_active`,
    [role || null, typeof isActive === 'boolean' ? isActive : null, id]
  );
  if (result.rows.length === 0) {
    throw new AppError('User not found.', 404);
  }
  res.json({
    success: true,
    message: 'User permissions updated.',
    data: result.rows[0],
  });
});

// ------------------------------------------------------------------------------
// ATTENDANCE, ASSIGNMENTS, RESOURCES, CERTIFICATES
// ------------------------------------------------------------------------------
const getCourseAttendance = asyncHandler(async (req, res) => {
  const { courseId, date } = req.query;
  const params = [];
  const conditions = [];

  if (courseId) {
    params.push(Number(courseId));
    conditions.push(`a.course_id = $${params.length}`);
  }
  if (date) {
    params.push(date);
    conditions.push(`a.attendance_date = $${params.length}`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await query(
    `SELECT a.*, u.full_name AS student_name, s.enrollment_no, c.title AS course_title
     FROM attendance a
     JOIN students s ON s.id = a.student_id
     JOIN users u ON u.id = s.user_id
     JOIN courses c ON c.id = a.course_id
     ${whereClause}
     ORDER BY a.attendance_date DESC, u.full_name ASC
     LIMIT 100`,
    params
  );

  res.json({ success: true, data: result.rows });
});

const markAttendance = asyncHandler(async (req, res) => {
  const { courseId, attendanceDate, records } = req.body;
  if (!Array.isArray(records) || records.length === 0) {
    throw new AppError('Attendance records array is required.', 400);
  }

  await withTransaction(async (client) => {
    for (const rec of records) {
      await client.query(
        `INSERT INTO attendance (student_id, course_id, attendance_date, status, remarks, marked_by)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (student_id, course_id, attendance_date)
         DO UPDATE SET status = EXCLUDED.status, remarks = EXCLUDED.remarks, marked_by = EXCLUDED.marked_by`,
        [
          Number(rec.studentId),
          Number(courseId),
          attendanceDate,
          rec.status,
          rec.remarks || null,
          req.user.id,
        ]
      );
    }
  });

  res.status(201).json({
    success: true,
    message: `Attendance recorded for ${records.length} student(s).`,
  });
});

const listAssignments = asyncHandler(async (_req, res) => {
  const [assignmentsRes, submissionsRes] = await Promise.all([
    query(
      `SELECT a.*, c.title AS course_title,
              COUNT(sub.id)::int AS submission_count
       FROM assignments a
       JOIN courses c ON c.id = a.course_id
       LEFT JOIN assignment_submissions sub ON sub.assignment_id = a.id
       GROUP BY a.id, c.title
       ORDER BY a.created_at DESC`
    ),
    query(
      `SELECT sub.*, a.title AS assignment_title, a.max_score, c.title AS course_title,
              u.full_name AS student_name, s.enrollment_no
       FROM assignment_submissions sub
       JOIN assignments a ON a.id = sub.assignment_id
       JOIN courses c ON c.id = a.course_id
       JOIN students s ON s.id = sub.student_id
       JOIN users u ON u.id = s.user_id
       ORDER BY sub.submitted_at DESC`
    ),
  ]);

  res.json({
    success: true,
    data: {
      assignments: assignmentsRes.rows,
      submissions: submissionsRes.rows,
    },
  });
});

const createAssignment = asyncHandler(async (req, res) => {
  const { courseId, title, description, dueDate, maxScore } = req.body;
  const attachmentUrl = req.file ? `/uploads/resources/${req.file.filename}` : null;

  const result = await query(
    `INSERT INTO assignments (course_id, title, description, due_date, max_score, attachment_url, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      Number(courseId),
      title.trim(),
      description.trim(),
      dueDate,
      Number(maxScore) || 100,
      attachmentUrl,
      req.user.id,
    ]
  );

  res.status(201).json({
    success: true,
    message: 'Assignment created successfully.',
    data: result.rows[0],
  });
});

const gradeSubmission = asyncHandler(async (req, res) => {
  const { submissionId } = req.params;
  const { score, feedback, status } = req.body;

  const result = await query(
    `UPDATE assignment_submissions
     SET score = $1,
         feedback = $2,
         status = COALESCE($3, 'graded'),
         graded_at = NOW(),
         graded_by = $4
     WHERE id = $5
     RETURNING *`,
    [score !== undefined ? Number(score) : null, feedback || null, status || 'graded', req.user.id, submissionId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Submission not found.', 404);
  }

  res.json({
    success: true,
    message: 'Submission graded successfully.',
    data: result.rows[0],
  });
});

const listResources = asyncHandler(async (_req, res) => {
  const result = await query(
    `SELECT r.*, c.title AS course_title
     FROM resources r
     JOIN courses c ON c.id = r.course_id
     ORDER BY r.created_at DESC`
  );
  res.json({ success: true, data: result.rows });
});

const createResource = asyncHandler(async (req, res) => {
  const { courseId, title, description, resourceType, externalUrl } = req.body;
  const fileUrl = req.file ? `/uploads/resources/${req.file.filename}` : null;

  const result = await query(
    `INSERT INTO resources (course_id, title, description, resource_type, file_url, external_url, uploaded_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      Number(courseId),
      title.trim(),
      description?.trim() || null,
      resourceType || 'document',
      fileUrl,
      externalUrl?.trim() || null,
      req.user.id,
    ]
  );

  res.status(201).json({
    success: true,
    message: 'Learning resource uploaded.',
    data: result.rows[0],
  });
});

const deleteResource = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await query('DELETE FROM resources WHERE id = $1 RETURNING id', [id]);
  if (result.rows.length === 0) throw new AppError('Resource not found.', 404);
  res.json({ success: true, message: 'Resource deleted.' });
});

const listCertificates = asyncHandler(async (_req, res) => {
  const result = await query(
    `SELECT cert.*, u.full_name AS student_name, s.enrollment_no, c.title AS course_title
     FROM certificates cert
     JOIN students s ON s.id = cert.student_id
     JOIN users u ON u.id = s.user_id
     JOIN courses c ON c.id = cert.course_id
     ORDER BY cert.created_at DESC`
  );
  res.json({ success: true, data: result.rows });
});

const issueCertificate = asyncHandler(async (req, res) => {
  const { studentId, courseId, grade, remarks, issueDate } = req.body;
  const certificateCode = generateReferenceCode('WCSC-CERT');

  const result = await query(
    `INSERT INTO certificates (certificate_code, student_id, course_id, issue_date, grade, remarks, issued_by)
     VALUES ($1, $2, $3, COALESCE($4::date, CURRENT_DATE), $5, $6, $7)
     ON CONFLICT (student_id, course_id)
     DO UPDATE SET grade = EXCLUDED.grade, remarks = EXCLUDED.remarks, status = 'issued', issued_by = EXCLUDED.issued_by
     RETURNING *`,
    [certificateCode, Number(studentId), Number(courseId), issueDate || null, grade, remarks || null, req.user.id]
  );

  res.status(201).json({
    success: true,
    message: 'Certificate issued.',
    data: result.rows[0],
  });
});

module.exports = {
  getAnalytics,
  listStudents,
  createStudent,
  updateStudent,
  enrollStudent,
  exportStudentsCsv,
  listUsers,
  createStaffUser,
  updateUserRoleOrStatus,
  getCourseAttendance,
  markAttendance,
  listAssignments,
  createAssignment,
  gradeSubmission,
  listResources,
  createResource,
  deleteResource,
  listCertificates,
  issueCertificate,
};
