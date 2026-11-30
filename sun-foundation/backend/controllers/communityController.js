const { query } = require('../config/db');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { slugify, toTextArray } = require('../utils/sanitize');

// ------------------------------------------------------------------------------
// FACULTY
// ------------------------------------------------------------------------------
const listFaculty = asyncHandler(async (_req, res) => {
  const result = await query(
    `SELECT f.*,
            COALESCE(
              json_agg(
                json_build_object('id', c.id, 'title', c.title, 'slug', c.slug)
              ) FILTER (WHERE c.id IS NOT NULL),
              '[]'::json
            ) AS courses_taught
     FROM faculty f
     LEFT JOIN courses c ON c.faculty_id = f.id AND c.status = 'active'
     GROUP BY f.id
     ORDER BY f.display_order ASC, f.id ASC`
  );
  res.json({ success: true, data: result.rows });
});

const createFaculty = asyncHandler(async (req, res) => {
  const { name, designation, department, qualification, experienceYears, bio, specializations, email, isVerified, isFeatured } = req.body;
  const photoUrl = req.file ? `/uploads/images/${req.file.filename}` : req.body.photoUrl || '/images/training-lab.jpg';

  const result = await query(
    `INSERT INTO faculty (name, designation, department, qualification, experience_years, bio, specializations, photo_url, email, is_verified, is_featured)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
     RETURNING *`,
    [
      name.trim(),
      designation.trim(),
      department.trim(),
      qualification.trim(),
      Number(experienceYears) || 0,
      bio.trim(),
      toTextArray(specializations),
      photoUrl,
      email?.trim() || null,
      Boolean(isVerified),
      Boolean(isFeatured),
    ]
  );
  res.status(201).json({ success: true, message: 'Faculty profile added.', data: result.rows[0] });
});

const updateFaculty = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await query('SELECT * FROM faculty WHERE id = $1', [id]);
  if (existing.rows.length === 0) throw new AppError('Faculty profile not found.', 404);
  const cur = existing.rows[0];
  const b = req.body;
  const photoUrl = req.file ? `/uploads/images/${req.file.filename}` : b.photoUrl || cur.photo_url;

  const result = await query(
    `UPDATE faculty
     SET name = $1, designation = $2, department = $3, qualification = $4,
         experience_years = $5, bio = $6, specializations = $7, photo_url = $8,
         email = $9, is_verified = $10, is_featured = $11
     WHERE id = $12
     RETURNING *`,
    [
      b.name ?? cur.name,
      b.designation ?? cur.designation,
      b.department ?? cur.department,
      b.qualification ?? cur.qualification,
      b.experienceYears !== undefined ? Number(b.experienceYears) : cur.experience_years,
      b.bio ?? cur.bio,
      b.specializations !== undefined ? toTextArray(b.specializations) : cur.specializations,
      photoUrl,
      b.email !== undefined ? b.email : cur.email,
      b.isVerified !== undefined ? Boolean(b.isVerified) : cur.is_verified,
      b.isFeatured !== undefined ? Boolean(b.isFeatured) : cur.is_featured,
      id,
    ]
  );

  res.json({ success: true, message: 'Faculty profile updated.', data: result.rows[0] });
});

const deleteFaculty = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await query('DELETE FROM faculty WHERE id = $1 RETURNING id', [id]);
  if (result.rows.length === 0) throw new AppError('Faculty profile not found.', 404);
  res.json({ success: true, message: 'Faculty profile removed.' });
});

// ------------------------------------------------------------------------------
// ANNOUNCEMENTS
// ------------------------------------------------------------------------------
const listAnnouncements = asyncHandler(async (req, res) => {
  const isStaff = req.user && ['super_admin', 'admin', 'trainer'].includes(req.user.role);
  const showAll = req.query.all === 'true' && isStaff;

  const result = await query(
    `SELECT * FROM announcements
     ${showAll ? '' : 'WHERE is_published = TRUE'}
     ORDER BY is_pinned DESC, published_at DESC`
  );
  res.json({ success: true, data: result.rows });
});

const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, summary, content, category, isPinned, isPublished } = req.body;
  const result = await query(
    `INSERT INTO announcements (title, summary, content, category, is_pinned, is_published, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING *`,
    [
      title.trim(),
      summary.trim(),
      content.trim(),
      category || 'General',
      Boolean(isPinned),
      isPublished !== undefined ? Boolean(isPublished) : true,
      req.user.id,
    ]
  );
  res.status(201).json({ success: true, message: 'Announcement published.', data: result.rows[0] });
});

const updateAnnouncement = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const b = req.body;
  const result = await query(
    `UPDATE announcements
     SET title = COALESCE($1, title),
         summary = COALESCE($2, summary),
         content = COALESCE($3, content),
         category = COALESCE($4, category),
         is_pinned = COALESCE($5, is_pinned),
         is_published = COALESCE($6, is_published)
     WHERE id = $7
     RETURNING *`,
    [b.title || null, b.summary || null, b.content || null, b.category || null,
     typeof b.isPinned === 'boolean' ? b.isPinned : null,
     typeof b.isPublished === 'boolean' ? b.isPublished : null, id]
  );
  if (result.rows.length === 0) throw new AppError('Announcement not found.', 404);
  res.json({ success: true, message: 'Announcement updated.', data: result.rows[0] });
});

const deleteAnnouncement = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await query('DELETE FROM announcements WHERE id = $1 RETURNING id', [id]);
  if (result.rows.length === 0) throw new AppError('Announcement not found.', 404);
  res.json({ success: true, message: 'Announcement deleted.' });
});

// ------------------------------------------------------------------------------
// EVENTS
// ------------------------------------------------------------------------------
const listEvents = asyncHandler(async (req, res) => {
  const isStaff = req.user && ['super_admin', 'admin', 'trainer'].includes(req.user.role);
  const showAll = req.query.all === 'true' && isStaff;
  const typeFilter = req.query.type;

  const conditions = [];
  const params = [];
  if (!showAll) conditions.push('is_published = TRUE');
  if (typeFilter && typeFilter !== 'All') {
    params.push(typeFilter);
    conditions.push(`event_type = $${params.length}`);
  }
  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const result = await query(
    `SELECT * FROM events ${whereClause} ORDER BY event_date ASC`,
    params
  );
  res.json({ success: true, data: result.rows });
});

const createEvent = asyncHandler(async (req, res) => {
  const { title, eventType, description, eventDate, location, isFeatured, isPublished } = req.body;
  const imageUrl = req.file ? `/uploads/images/${req.file.filename}` : req.body.imageUrl || '/images/hero-campus.jpg';
  const slug = `${slugify(title)}-${Date.now().toString(36)}`;

  const result = await query(
    `INSERT INTO events (slug, title, event_type, description, event_date, location, image_url, is_featured, is_published, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
     RETURNING *`,
    [
      slug,
      title.trim(),
      eventType || 'Workshop',
      description.trim(),
      eventDate,
      location.trim(),
      imageUrl,
      Boolean(isFeatured),
      isPublished !== undefined ? Boolean(isPublished) : true,
      req.user.id,
    ]
  );
  res.status(201).json({ success: true, message: 'Event created.', data: result.rows[0] });
});

const deleteEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await query('DELETE FROM events WHERE id = $1 RETURNING id', [id]);
  if (result.rows.length === 0) throw new AppError('Event not found.', 404);
  res.json({ success: true, message: 'Event deleted.' });
});

// ------------------------------------------------------------------------------
// GALLERY
// ------------------------------------------------------------------------------
const listGallery = asyncHandler(async (req, res) => {
  const category = req.query.category;
  const params = [];
  let whereClause = 'WHERE is_published = TRUE';
  if (category && category !== 'All') {
    params.push(category);
    whereClause += ` AND category = $${params.length}`;
  }

  const result = await query(
    `SELECT * FROM gallery_images ${whereClause} ORDER BY created_at DESC`,
    params
  );
  res.json({ success: true, data: result.rows });
});

const uploadGalleryImage = asyncHandler(async (req, res) => {
  const { title, caption, category, imageUrl } = req.body;
  const finalUrl = req.file ? `/uploads/images/${req.file.filename}` : imageUrl;
  if (!finalUrl) {
    throw new AppError('Please upload an image file or provide an image URL.', 400);
  }

  const result = await query(
    `INSERT INTO gallery_images (title, caption, category, image_url, uploaded_by)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
    [title.trim(), caption?.trim() || null, category || 'Campus', finalUrl, req.user.id]
  );
  res.status(201).json({ success: true, message: 'Gallery image uploaded.', data: result.rows[0] });
});

const deleteGalleryImage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await query('DELETE FROM gallery_images WHERE id = $1 RETURNING id', [id]);
  if (result.rows.length === 0) throw new AppError('Gallery image not found.', 404);
  res.json({ success: true, message: 'Gallery image deleted.' });
});

// ------------------------------------------------------------------------------
// TESTIMONIALS
// ------------------------------------------------------------------------------
const listTestimonials = asyncHandler(async (req, res) => {
  const isStaff = req.user && ['super_admin', 'admin'].includes(req.user.role);
  const showAll = req.query.all === 'true' && isStaff;

  const result = await query(
    `SELECT t.*, c.title AS course_title
     FROM testimonials t
     LEFT JOIN courses c ON c.id = t.course_id
     ${showAll ? '' : 'WHERE t.is_published = TRUE'}
     ORDER BY t.created_at DESC`
  );
  res.json({ success: true, data: result.rows });
});

const createTestimonial = asyncHandler(async (req, res) => {
  const { personName, roleOrBatch, companyOrOutcome, quote, rating, courseId, isVerified, isPublished } = req.body;
  const result = await query(
    `INSERT INTO testimonials (person_name, role_or_batch, company_or_outcome, quote, rating, course_id, is_verified, is_published)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING *`,
    [
      personName.trim(),
      roleOrBatch.trim(),
      companyOrOutcome?.trim() || null,
      quote.trim(),
      Number(rating) || 5,
      courseId ? Number(courseId) : null,
      Boolean(isVerified),
      isPublished !== undefined ? Boolean(isPublished) : true,
    ]
  );
  res.status(201).json({ success: true, message: 'Testimonial saved.', data: result.rows[0] });
});

const deleteTestimonial = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await query('DELETE FROM testimonials WHERE id = $1 RETURNING id', [id]);
  if (result.rows.length === 0) throw new AppError('Testimonial not found.', 404);
  res.json({ success: true, message: 'Testimonial deleted.' });
});

// ------------------------------------------------------------------------------
// PLACEMENTS
// ------------------------------------------------------------------------------
const listPlacements = asyncHandler(async (req, res) => {
  const isStaff = req.user && ['super_admin', 'admin'].includes(req.user.role);
  const showAll = req.query.all === 'true' && isStaff;
  const type = req.query.type;

  const conditions = [];
  const params = [];
  if (!showAll) conditions.push(`p.status = 'open'`);
  if (type && type !== 'All') {
    params.push(type);
    conditions.push(`p.opportunity_type = $${params.length}`);
  }
  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const result = await query(
    `SELECT p.*, c.title AS course_title,
            (SELECT COUNT(*)::int FROM placement_applications pa WHERE pa.placement_id = p.id) AS applicant_count
     FROM placements p
     LEFT JOIN courses c ON c.id = p.course_id
     ${whereClause}
     ORDER BY p.created_at DESC`,
    params
  );
  res.json({ success: true, data: result.rows });
});

const createPlacement = asyncHandler(async (req, res) => {
  const {
    title, companyName, opportunityType, location, packageOrStipend,
    eligibility, description, skillsRequired, applicationDeadline, applyUrl, courseId, isVerified, status,
  } = req.body;

  const result = await query(
    `INSERT INTO placements (
       title, company_name, opportunity_type, location, package_or_stipend,
       eligibility, description, skills_required, application_deadline, apply_url, course_id, is_verified, status, created_by
     )
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
     RETURNING *`,
    [
      title.trim(),
      companyName.trim(),
      opportunityType || 'Full-Time',
      location.trim(),
      packageOrStipend?.trim() || null,
      eligibility.trim(),
      description.trim(),
      toTextArray(skillsRequired),
      applicationDeadline || null,
      applyUrl?.trim() || null,
      courseId ? Number(courseId) : null,
      Boolean(isVerified),
      status || 'open',
      req.user.id,
    ]
  );

  res.status(201).json({ success: true, message: 'Placement opportunity added.', data: result.rows[0] });
});

const updatePlacement = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const b = req.body;
  const result = await query(
    `UPDATE placements
     SET title = COALESCE($1, title),
         company_name = COALESCE($2, company_name),
         status = COALESCE($3, status),
         is_verified = COALESCE($4, is_verified)
     WHERE id = $5
     RETURNING *`,
    [b.title || null, b.companyName || null, b.status || null,
     typeof b.isVerified === 'boolean' ? b.isVerified : null, id]
  );
  if (result.rows.length === 0) throw new AppError('Placement not found.', 404);
  res.json({ success: true, message: 'Placement updated.', data: result.rows[0] });
});

const deletePlacement = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await query('DELETE FROM placements WHERE id = $1 RETURNING id', [id]);
  if (result.rows.length === 0) throw new AppError('Placement not found.', 404);
  res.json({ success: true, message: 'Placement deleted.' });
});

// ------------------------------------------------------------------------------
// CONTACT MESSAGES
// ------------------------------------------------------------------------------
const submitContactMessage = asyncHandler(async (req, res) => {
  const { fullName, email, phone, subject, message, inquiryType } = req.body;
  const result = await query(
    `INSERT INTO contact_messages (full_name, email, phone, subject, message, inquiry_type)
     VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING id, full_name, email, subject, inquiry_type, created_at`,
    [
      fullName.trim(),
      String(email).trim().toLowerCase(),
      phone?.trim() || null,
      subject.trim(),
      message.trim(),
      inquiryType || 'General',
    ]
  );
  res.status(201).json({
    success: true,
    message: 'Thank you for contacting Sun Foundation – WCSC. Your enquiry has been recorded.',
    data: result.rows[0],
  });
});

const listContactMessages = asyncHandler(async (_req, res) => {
  const result = await query(
    `SELECT * FROM contact_messages ORDER BY created_at DESC`
  );
  res.json({ success: true, data: result.rows });
});

const updateContactMessage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, adminNotes } = req.body;
  const result = await query(
    `UPDATE contact_messages
     SET status = COALESCE($1, status),
         admin_notes = COALESCE($2, admin_notes)
     WHERE id = $3
     RETURNING *`,
    [status || null, adminNotes ?? null, id]
  );
  if (result.rows.length === 0) throw new AppError('Message not found.', 404);
  res.json({ success: true, message: 'Enquiry updated.', data: result.rows[0] });
});

module.exports = {
  listFaculty,
  createFaculty,
  updateFaculty,
  deleteFaculty,
  listAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  listEvents,
  createEvent,
  deleteEvent,
  listGallery,
  uploadGalleryImage,
  deleteGalleryImage,
  listTestimonials,
  createTestimonial,
  deleteTestimonial,
  listPlacements,
  createPlacement,
  updatePlacement,
  deletePlacement,
  submitContactMessage,
  listContactMessages,
  updateContactMessage,
};
