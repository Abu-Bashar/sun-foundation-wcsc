const { query } = require('../config/db');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { generateReferenceCode, buildCsv, parsePagination } = require('../utils/sanitize');

const submitApplication = asyncHandler(async (req, res) => {
  const {
    fullName,
    dateOfBirth,
    email,
    mobileNumber,
    address,
    educationalQualification,
    courseId,
    coursePreference,
    previousExperience,
    additionalInfo,
  } = req.body;

  let resolvedCourseId = courseId ? Number(courseId) : null;
  let resolvedPreference = coursePreference?.trim() || '';

  if (resolvedCourseId) {
    const courseRes = await query('SELECT id, title FROM courses WHERE id = $1', [
      resolvedCourseId,
    ]);
    if (courseRes.rows.length > 0 && !resolvedPreference) {
      resolvedPreference = courseRes.rows[0].title;
    } else if (courseRes.rows.length === 0) {
      resolvedCourseId = null;
    }
  }

  const referenceCode = generateReferenceCode('WCSC-APP');

  const result = await query(
    `INSERT INTO applications (
       reference_code, full_name, date_of_birth, email, mobile_number,
       address, educational_qualification, course_id, course_preference,
       previous_experience, additional_info
     )
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
     RETURNING id, reference_code, full_name, email, course_preference, status, created_at`,
    [
      referenceCode,
      fullName.trim(),
      dateOfBirth,
      String(email).trim().toLowerCase(),
      mobileNumber.trim(),
      address.trim(),
      educationalQualification.trim(),
      resolvedCourseId,
      resolvedPreference,
      previousExperience?.trim() || null,
      additionalInfo?.trim() || null,
    ]
  );

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully. Save your reference code to track status.',
    data: result.rows[0],
  });
});

const trackApplicationStatus = asyncHandler(async (req, res) => {
  const referenceCode = String(req.query.referenceCode || '').trim().toUpperCase();
  const email = String(req.query.email || '').trim().toLowerCase();

  if (!referenceCode || !email) {
    throw new AppError('Please provide both your Application Reference Code and Email address.', 400);
  }

  const result = await query(
    `SELECT a.reference_code, a.full_name, a.course_preference, a.status,
            a.admin_remarks, a.reviewed_at, a.created_at, a.updated_at,
            c.title AS course_title, c.duration AS course_duration
     FROM applications a
     LEFT JOIN courses c ON c.id = a.course_id
     WHERE UPPER(a.reference_code) = $1 AND LOWER(a.email) = $2`,
    [referenceCode, email]
  );

  if (result.rows.length === 0) {
    throw new AppError('No application found matching that reference code and email.', 404);
  }

  res.json({
    success: true,
    data: result.rows[0],
  });
});

const listApplications = asyncHandler(async (req, res) => {
  const { status, search, courseId } = req.query;
  const { page, limit, offset } = parsePagination(req.query, 15, 100);

  const conditions = [];
  const params = [];

  if (status && status !== 'all') {
    params.push(status);
    conditions.push(`a.status = $${params.length}`);
  }
  if (courseId) {
    params.push(Number(courseId));
    conditions.push(`a.course_id = $${params.length}`);
  }
  if (search) {
    params.push(`%${String(search).trim()}%`);
    conditions.push(
      `(a.full_name ILIKE $${params.length} OR a.email ILIKE $${params.length} OR a.reference_code ILIKE $${params.length} OR a.course_preference ILIKE $${params.length})`
    );
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const countRes = await query(
    `SELECT COUNT(*)::int AS total FROM applications a ${whereClause}`,
    params
  );
  const total = countRes.rows[0].total;

  const listParams = [...params, limit, offset];
  const rowsRes = await query(
    `SELECT a.*, c.title AS course_title, u.full_name AS reviewed_by_name
     FROM applications a
     LEFT JOIN courses c ON c.id = a.course_id
     LEFT JOIN users u ON u.id = a.reviewed_by
     ${whereClause}
     ORDER BY a.created_at DESC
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
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
});

const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, adminRemarks } = req.body;

  const result = await query(
    `UPDATE applications
     SET status = $1,
         admin_remarks = COALESCE($2, admin_remarks),
         reviewed_by = $3,
         reviewed_at = NOW()
     WHERE id = $4
     RETURNING *`,
    [status, adminRemarks ?? null, req.user.id, id]
  );

  if (result.rows.length === 0) {
    throw new AppError('Application not found.', 404);
  }

  res.json({
    success: true,
    message: `Application marked as ${status}.`,
    data: result.rows[0],
  });
});

const exportApplicationsCsv = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const params = [];
  let whereClause = '';
  if (status && status !== 'all') {
    params.push(status);
    whereClause = 'WHERE a.status = $1';
  }

  const result = await query(
    `SELECT a.reference_code, a.full_name, a.date_of_birth, a.email, a.mobile_number,
            a.educational_qualification, a.course_preference, a.status,
            a.admin_remarks, a.created_at
     FROM applications a
     ${whereClause}
     ORDER BY a.created_at DESC`,
    params
  );

  const csv = buildCsv(
    [
      { key: 'reference_code', label: 'Reference Code' },
      { key: 'full_name', label: 'Full Name' },
      { key: 'date_of_birth', label: 'Date of Birth' },
      { key: 'email', label: 'Email' },
      { key: 'mobile_number', label: 'Mobile Number' },
      { key: 'educational_qualification', label: 'Qualification' },
      { key: 'course_preference', label: 'Course Preference' },
      { key: 'status', label: 'Status' },
      { key: 'admin_remarks', label: 'Admin Remarks' },
      { key: 'created_at', label: 'Submitted At' },
    ],
    result.rows
  );

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="wcsc-applications.csv"');
  res.send(csv);
});

module.exports = {
  submitApplication,
  trackApplicationStatus,
  listApplications,
  updateApplicationStatus,
  exportApplicationsCsv,
};
