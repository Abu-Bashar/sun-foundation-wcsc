const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../app');
const { pool } = require('../config/db');

let studentToken = '';
let trainerToken = '';
let adminToken = '';
let superAdminToken = '';
let createdApplicationRef = '';
let createdCourseId = null;

test('Health check confirms PostgreSQL connectivity', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.database, 'connected');
});

test('Public Home, Courses, Search, Sitemap & Community endpoints return seeded data', async () => {
  const home = await request(app).get('/api/public/home');
  assert.equal(home.status, 200);
  assert.ok(home.body.data.courses.length >= 6);
  assert.ok(home.body.data.announcements.length >= 3);
  assert.ok(home.body.data.siteContent.institution_contact);

  const courses = await request(app).get('/api/courses?search=Web');
  assert.equal(courses.status, 200);
  assert.ok(courses.body.data.items.some((c) => c.slug === 'web-development'));

  const detail = await request(app).get('/api/courses/web-development');
  assert.equal(detail.status, 200);
  assert.equal(detail.body.data.is_verified, false);

  const search = await request(app).get('/api/public/search?q=Data');
  assert.equal(search.status, 200);
  assert.ok(search.body.data.courses.length >= 1);

  const sitemap = await request(app).get('/sitemap.xml');
  assert.equal(sitemap.status, 200);
  assert.match(sitemap.text, /<urlset/);
  assert.match(sitemap.text, /\/courses\/web-development/);
});

test('Public Admissions Apply, Track & Contact Enquiry work end-to-end', async () => {
  const applyRes = await request(app)
    .post('/api/admissions/apply')
    .send({
      fullName: 'Integration Test Applicant',
      dateOfBirth: '2003-04-15',
      email: 'test.applicant@example.com',
      mobileNumber: '+91-9876543210',
      address: '123 Test Nagar, India',
      educationalQualification: '10+2 Science',
      coursePreference: 'Full-Stack Web Development (Sample Program)',
      previousExperience: 'None',
      additionalInfo: 'Morning batch preferred',
    });
  assert.equal(applyRes.status, 201);
  createdApplicationRef = applyRes.body.data.reference_code;
  assert.ok(createdApplicationRef.startsWith('WCSC-APP-'));

  const trackRes = await request(app).get(
    `/api/admissions/track?referenceCode=${encodeURIComponent(createdApplicationRef)}&email=test.applicant@example.com`
  );
  assert.equal(trackRes.status, 200);
  assert.equal(trackRes.body.data.status, 'pending');

  const contactRes = await request(app)
    .post('/api/community/contact')
    .send({
      fullName: 'Test Parent',
      email: 'parent@example.com',
      subject: 'Campus Visit Query',
      message: 'We would like to schedule an admissions counselling session.',
      inquiryType: 'Admissions',
    });
  assert.equal(contactRes.status, 201);
});

test('Authentication & RBAC enforce role permissions across Student, Trainer, Admin, Super Admin', async () => {
  const loginStudent = await request(app)
    .post('/api/auth/login')
    .send({ email: 'student@wcsc-demo.org', password: 'Student@1234' });
  assert.equal(loginStudent.status, 200);
  studentToken = loginStudent.body.data.token;

  const loginTrainer = await request(app)
    .post('/api/auth/login')
    .send({ email: 'trainer@wcsc-demo.org', password: 'Trainer@1234' });
  assert.equal(loginTrainer.status, 200);
  trainerToken = loginTrainer.body.data.token;

  const loginAdmin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@wcsc-demo.org', password: 'Admin@1234' });
  assert.equal(loginAdmin.status, 200);
  adminToken = loginAdmin.body.data.token;

  const loginSuper = await request(app)
    .post('/api/auth/login')
    .send({ email: 'superadmin@wcsc-demo.org', password: 'SuperAdmin@123' });
  assert.equal(loginSuper.status, 200);
  superAdminToken = loginSuper.body.data.token;

  // Student cannot access admin routes
  const stuToAdmin = await request(app)
    .get('/api/admin/analytics')
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(stuToAdmin.status, 403);

  // Admin cannot access super_admin user management
  const adminToUsers = await request(app)
    .get('/api/admin/users')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(adminToUsers.status, 403);

  // Trainer can mark/view attendance & assignments, but cannot delete courses
  const trainerAnalytics = await request(app)
    .get('/api/admin/analytics')
    .set('Authorization', `Bearer ${trainerToken}`);
  assert.equal(trainerAnalytics.status, 200);

  const trainerCreateCourse = await request(app)
    .post('/api/courses')
    .set('Authorization', `Bearer ${trainerToken}`)
    .send({ title: 'Blocked Course' });
  assert.equal(trainerCreateCourse.status, 403);
});

test('Student Portal dashboard & assignment submission work', async () => {
  const dash = await request(app)
    .get('/api/student/dashboard')
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(dash.status, 200);
  assert.ok(dash.body.data.enrollments.length >= 1);
  assert.ok(dash.body.data.assignments.length >= 1);
  assert.ok(dash.body.data.certificates.length >= 1);

  const assignmentId = dash.body.data.assignments[0].id;
  const sub = await request(app)
    .post(`/api/student/assignments/${assignmentId}/submit`)
    .set('Authorization', `Bearer ${studentToken}`)
    .send({ submissionText: 'Completed HTML5 semantic layout assignment.' });
  assert.equal(sub.status, 201);
});

test('Admin Course CRUD, Admissions Export CSV, and Super Admin Users work', async () => {
  const createCourse = await request(app)
    .post('/api/courses')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      title: 'Test Cloud Operations Course',
      category: 'Information Technology',
      shortDescription: 'Temporary integration test course description.',
      description: 'Detailed temporary integration test course curriculum description.',
      duration: '2 Months',
      mode: 'Online',
      eligibility: '10+2',
      isVerified: true,
    });
  assert.equal(createCourse.status, 201);
  createdCourseId = createCourse.body.data.id;

  const exportCsv = await request(app)
    .get('/api/admissions/export')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(exportCsv.status, 200);
  assert.match(exportCsv.headers['content-type'], /text\/csv/);
  assert.match(exportCsv.text, /Reference Code/);

  const superUsers = await request(app)
    .get('/api/admin/users')
    .set('Authorization', `Bearer ${superAdminToken}`);
  assert.equal(superUsers.status, 200);
  assert.ok(superUsers.body.data.length >= 5);

  const delCourse = await request(app)
    .delete(`/api/courses/${createdCourseId}`)
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(delCourse.status, 200);
});

test.after(async () => {
  await pool.end();
});
