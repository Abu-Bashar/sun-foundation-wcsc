const { query } = require('../config/db');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { slugify, toTextArray, parsePagination } = require('../utils/sanitize');

const listCourses = asyncHandler(async (req, res) => {
  const { search, category, mode, featured, includeAll } = req.query;
  const { page, limit, offset } = parsePagination(req.query, 9, 50);

  const conditions = [];
  const params = [];

  const isStaff = req.user && ['super_admin', 'admin', 'trainer'].includes(req.user.role);
  if (!(includeAll === 'true' && isStaff)) {
    conditions.push(`c.status = 'active'`);
  }

  if (search) {
    params.push(`%${String(search).trim()}%`);
    conditions.push(
      `(c.title ILIKE $${params.length} OR c.short_description ILIKE $${params.length} OR c.category ILIKE $${params.length})`
    );
  }

  if (category && category !== 'All') {
    params.push(category);
    conditions.push(`c.category = $${params.length}`);
  }

  if (mode && mode !== 'All') {
    params.push(mode);
    conditions.push(`c.mode = $${params.length}`);
  }

  if (featured === 'true') {
    conditions.push(`c.is_featured = TRUE`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const countRes = await query(
    `SELECT COUNT(*)::int AS total FROM courses c ${whereClause}`,
    params
  );
  const total = countRes.rows[0].total;

  const listParams = [...params, limit, offset];
  const rowsRes = await query(
    `SELECT c.*, f.name AS faculty_name, f.designation AS faculty_designation,
            f.qualification AS faculty_qualification, f.experience_years AS faculty_experience_years,
            f.photo_url AS faculty_photo_url
     FROM courses c
     LEFT JOIN faculty f ON f.id = c.faculty_id
     ${whereClause}
     ORDER BY c.is_featured DESC, c.id ASC
     LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
    listParams
  );

  const catRes = await query(
    `SELECT DISTINCT category FROM courses WHERE status = 'active' ORDER BY category ASC`
  );

  res.json({
    success: true,
    data: {
      items: rowsRes.rows,
      categories: catRes.rows.map((r) => r.category),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
});

const getCourseBySlug = asyncHandler(async (req, res) => {
  const { slugOrId } = req.params;
  const isNumeric = /^\d+$/.test(slugOrId);

  const result = await query(
    `SELECT c.*, f.name AS faculty_name, f.designation AS faculty_designation,
            f.department AS faculty_department, f.qualification AS faculty_qualification,
            f.experience_years AS faculty_experience_years, f.bio AS faculty_bio,
            f.photo_url AS faculty_photo_url, f.specializations AS faculty_specializations
     FROM courses c
     LEFT JOIN faculty f ON f.id = c.faculty_id
     WHERE ${isNumeric ? 'c.id = $1' : 'c.slug = $1'}`,
    [isNumeric ? Number(slugOrId) : slugOrId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Course not found.', 404);
  }

  res.json({
    success: true,
    data: result.rows[0],
  });
});

const createCourse = asyncHandler(async (req, res) => {
  const {
    title,
    slug,
    category,
    shortDescription,
    description,
    duration,
    mode,
    eligibility,
    skillsCovered,
    learningOutcomes,
    toolsTaught,
    careerOpportunities,
    availableBatches,
    facultyId,
    imageUrl,
    isFeatured,
    isVerified,
    status,
  } = req.body;

  const finalSlug = slug ? slugify(slug) : slugify(title);
  const uploadedImage = req.file ? `/uploads/images/${req.file.filename}` : imageUrl || '/images/training-lab.jpg';

  let parsedBatches = [];
  if (Array.isArray(availableBatches)) {
    parsedBatches = availableBatches;
  } else if (typeof availableBatches === 'string' && availableBatches.trim()) {
    try {
      parsedBatches = JSON.parse(availableBatches);
    } catch {
      parsedBatches = [];
    }
  }

  const result = await query(
    `INSERT INTO courses (
       slug, title, category, short_description, description, duration, mode,
       eligibility, skills_covered, learning_outcomes, tools_taught, career_opportunities,
       available_batches, faculty_id, image_url, is_featured, is_verified, status
     )
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14,$15,$16,$17,$18)
     RETURNING *`,
    [
      finalSlug,
      title.trim(),
      category.trim(),
      shortDescription.trim(),
      description.trim(),
      duration.trim(),
      mode || 'Offline',
      eligibility.trim(),
      toTextArray(skillsCovered),
      toTextArray(learningOutcomes),
      toTextArray(toolsTaught),
      toTextArray(careerOpportunities),
      JSON.stringify(parsedBatches),
      facultyId ? Number(facultyId) : null,
      uploadedImage,
      Boolean(isFeatured),
      Boolean(isVerified),
      status || 'active',
    ]
  );

  res.status(201).json({
    success: true,
    message: 'Course created successfully.',
    data: result.rows[0],
  });
});

const updateCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await query('SELECT * FROM courses WHERE id = $1', [id]);
  if (existing.rows.length === 0) {
    throw new AppError('Course not found.', 404);
  }
  const cur = existing.rows[0];

  const b = req.body;
  const uploadedImage = req.file ? `/uploads/images/${req.file.filename}` : b.imageUrl || cur.image_url;

  let batches = cur.available_batches;
  if (b.availableBatches !== undefined) {
    if (Array.isArray(b.availableBatches)) {
      batches = b.availableBatches;
    } else if (typeof b.availableBatches === 'string') {
      try {
        batches = JSON.parse(b.availableBatches);
      } catch {
        batches = cur.available_batches;
      }
    }
  }

  const result = await query(
    `UPDATE courses
     SET title = $1,
         slug = $2,
         category = $3,
         short_description = $4,
         description = $5,
         duration = $6,
         mode = $7,
         eligibility = $8,
         skills_covered = $9,
         learning_outcomes = $10,
         tools_taught = $11,
         career_opportunities = $12,
         available_batches = $13::jsonb,
         faculty_id = $14,
         image_url = $15,
         is_featured = $16,
         is_verified = $17,
         status = $18
     WHERE id = $19
     RETURNING *`,
    [
      b.title !== undefined ? b.title.trim() : cur.title,
      b.slug !== undefined ? slugify(b.slug) : cur.slug,
      b.category !== undefined ? b.category.trim() : cur.category,
      b.shortDescription !== undefined ? b.shortDescription.trim() : cur.short_description,
      b.description !== undefined ? b.description.trim() : cur.description,
      b.duration !== undefined ? b.duration.trim() : cur.duration,
      b.mode !== undefined ? b.mode : cur.mode,
      b.eligibility !== undefined ? b.eligibility.trim() : cur.eligibility,
      b.skillsCovered !== undefined ? toTextArray(b.skillsCovered) : cur.skills_covered,
      b.learningOutcomes !== undefined ? toTextArray(b.learningOutcomes) : cur.learning_outcomes,
      b.toolsTaught !== undefined ? toTextArray(b.toolsTaught) : cur.tools_taught,
      b.careerOpportunities !== undefined ? toTextArray(b.careerOpportunities) : cur.career_opportunities,
      JSON.stringify(batches),
      b.facultyId !== undefined ? (b.facultyId ? Number(b.facultyId) : null) : cur.faculty_id,
      uploadedImage,
      b.isFeatured !== undefined ? Boolean(b.isFeatured) : cur.is_featured,
      b.isVerified !== undefined ? Boolean(b.isVerified) : cur.is_verified,
      b.status !== undefined ? b.status : cur.status,
      id,
    ]
  );

  res.json({
    success: true,
    message: 'Course updated successfully.',
    data: result.rows[0],
  });
});

const deleteCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await query('DELETE FROM courses WHERE id = $1 RETURNING id, title', [id]);
  if (result.rows.length === 0) {
    throw new AppError('Course not found.', 404);
  }
  res.json({
    success: true,
    message: 'Course deleted successfully.',
    data: result.rows[0],
  });
});

module.exports = {
  listCourses,
  getCourseBySlug,
  createCourse,
  updateCourse,
  deleteCourse,
};
