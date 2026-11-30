const { query } = require('../config/db');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

const getHomeData = asyncHandler(async (_req, res) => {
  const [
    coursesRes,
    announcementsRes,
    eventsRes,
    galleryRes,
    testimonialsRes,
    facultyRes,
    siteContentRes,
  ] = await Promise.all([
    query(
      `SELECT c.*, f.name AS faculty_name, f.designation AS faculty_designation
       FROM courses c
       LEFT JOIN faculty f ON f.id = c.faculty_id
       WHERE c.status = 'active'
       ORDER BY c.is_featured DESC, c.id ASC
       LIMIT 6`
    ),
    query(
      `SELECT id, title, summary, content, category, is_pinned, published_at
       FROM announcements
       WHERE is_published = TRUE
         AND (expires_at IS NULL OR expires_at > NOW())
       ORDER BY is_pinned DESC, published_at DESC
       LIMIT 4`
    ),
    query(
      `SELECT id, slug, title, event_type, description, event_date, location, image_url, is_featured
       FROM events
       WHERE is_published = TRUE
       ORDER BY is_featured DESC, event_date ASC
       LIMIT 4`
    ),
    query(
      `SELECT id, title, caption, category, image_url
       FROM gallery_images
       WHERE is_published = TRUE
       ORDER BY created_at DESC
       LIMIT 8`
    ),
    query(
      `SELECT t.*, c.title AS course_title
       FROM testimonials t
       LEFT JOIN courses c ON c.id = t.course_id
       WHERE t.is_published = TRUE
       ORDER BY t.created_at DESC
       LIMIT 6`
    ),
    query(
      `SELECT id, name, designation, department, qualification, experience_years, specializations, photo_url, is_verified
       FROM faculty
       WHERE is_featured = TRUE
       ORDER BY display_order ASC, id ASC
       LIMIT 4`
    ),
    query(`SELECT section_key, title, content, is_verified, updated_at FROM site_content`),
  ]);

  const siteContent = {};
  for (const row of siteContentRes.rows) {
    siteContent[row.section_key] = {
      title: row.title,
      content: row.content,
      is_verified: row.is_verified,
      updated_at: row.updated_at,
    };
  }

  res.json({
    success: true,
    data: {
      courses: coursesRes.rows,
      announcements: announcementsRes.rows,
      events: eventsRes.rows,
      gallery: galleryRes.rows,
      testimonials: testimonialsRes.rows,
      faculty: facultyRes.rows,
      siteContent,
    },
  });
});

const getSiteContent = asyncHandler(async (_req, res) => {
  const result = await query(
    'SELECT id, section_key, title, content, is_verified, updated_at FROM site_content ORDER BY id ASC'
  );
  const byKey = {};
  for (const row of result.rows) {
    byKey[row.section_key] = row;
  }
  res.json({
    success: true,
    data: {
      items: result.rows,
      byKey,
    },
  });
});

const updateSiteContent = asyncHandler(async (req, res) => {
  const { sectionKey } = req.params;
  const { title, content, isVerified } = req.body;

  const result = await query(
    `UPDATE site_content
     SET title = COALESCE($1, title),
         content = COALESCE($2::jsonb, content),
         is_verified = COALESCE($3, is_verified),
         updated_by = $4
     WHERE section_key = $5
     RETURNING *`,
    [
      title || null,
      content ? JSON.stringify(content) : null,
      typeof isVerified === 'boolean' ? isVerified : null,
      req.user.id,
      sectionKey,
    ]
  );

  if (result.rows.length === 0) {
    throw new AppError(`Site content section '${sectionKey}' not found.`, 404);
  }

  res.json({
    success: true,
    message: 'Site content updated successfully.',
    data: result.rows[0],
  });
});

const globalSearch = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) {
    return res.json({
      success: true,
      data: { courses: [], faculty: [], events: [], announcements: [], placements: [] },
    });
  }

  const pattern = `%${q}%`;

  const [courses, faculty, events, announcements, placements] = await Promise.all([
    query(
      `SELECT id, slug, title, category, duration, short_description, is_verified
       FROM courses
       WHERE status = 'active'
         AND (title ILIKE $1 OR category ILIKE $1 OR short_description ILIKE $1 OR description ILIKE $1)
       ORDER BY is_featured DESC, title ASC
       LIMIT 6`,
      [pattern]
    ),
    query(
      `SELECT id, name, designation, department, qualification
       FROM faculty
       WHERE name ILIKE $1 OR designation ILIKE $1 OR department ILIKE $1
       ORDER BY display_order ASC
       LIMIT 5`,
      [pattern]
    ),
    query(
      `SELECT id, slug, title, event_type, event_date, location
       FROM events
       WHERE is_published = TRUE AND (title ILIKE $1 OR description ILIKE $1 OR event_type ILIKE $1)
       ORDER BY event_date DESC
       LIMIT 5`,
      [pattern]
    ),
    query(
      `SELECT id, title, summary, category, published_at
       FROM announcements
       WHERE is_published = TRUE AND (title ILIKE $1 OR summary ILIKE $1 OR content ILIKE $1)
       ORDER BY published_at DESC
       LIMIT 5`,
      [pattern]
    ),
    query(
      `SELECT id, title, company_name, opportunity_type, location
       FROM placements
       WHERE status = 'open' AND (title ILIKE $1 OR company_name ILIKE $1 OR description ILIKE $1)
       ORDER BY created_at DESC
       LIMIT 5`,
      [pattern]
    ),
  ]);

  res.json({
    success: true,
    data: {
      courses: courses.rows,
      faculty: faculty.rows,
      events: events.rows,
      announcements: announcements.rows,
      placements: placements.rows,
    },
  });
});

module.exports = {
  getHomeData,
  getSiteContent,
  updateSiteContent,
  globalSearch,
};
