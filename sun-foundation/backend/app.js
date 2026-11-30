const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const { checkDatabaseHealth, query } = require('./config/db');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const publicRoutes = require('./routes/publicRoutes');
const coursesRoutes = require('./routes/coursesRoutes');
const admissionsRoutes = require('./routes/admissionsRoutes');
const studentRoutes = require('./routes/studentRoutes');
const adminRoutes = require('./routes/adminRoutes');
const communityRoutes = require('./routes/communityRoutes');

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || origin === env.frontendUrl || env.nodeEnv !== 'production') {
        return cb(null, true);
      }
      return cb(new Error('CORS origin denied'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Static uploaded media & documents
app.use('/uploads', express.static(env.uploadDir));

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    const db = await checkDatabaseHealth();
    res.json({
      success: true,
      service: 'Sun Foundation - WCSC API',
      database: 'connected',
      timestamp: db.now,
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      service: 'Sun Foundation - WCSC API',
      database: 'unavailable',
      error: err.message,
    });
  }
});

// Dynamic SEO sitemap.xml
app.get('/sitemap.xml', async (_req, res) => {
  try {
    const base = env.frontendUrl.replace(/\/$/, '');
    const staticPaths = [
      '/',
      '/about',
      '/courses',
      '/admissions',
      '/faculty',
      '/placements',
      '/news-events',
      '/contact',
      '/privacy-policy',
      '/terms',
    ];
    const coursesRes = await query(
      `SELECT slug, updated_at FROM courses WHERE status = 'active' ORDER BY id ASC`
    );

    const urls = [
      ...staticPaths.map(
        (p) => `<url><loc>${base}${p}</loc><changefreq>weekly</changefreq></url>`
      ),
      ...coursesRes.rows.map(
        (c) =>
          `<url><loc>${base}/courses/${c.slug}</loc><lastmod>${new Date(c.updated_at).toISOString().split('T')[0]}</lastmod></url>`
      ),
    ];

    res.setHeader('Content-Type', 'application/xml');
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
    );
  } catch {
    res.status(500).send('Unable to generate sitemap');
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/admissions', admissionsRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/community', communityRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
