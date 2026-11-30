-- ==============================================================================
-- Sun Foundation - World Class Skill Centre (WCSC)
-- Sample Development Seed Data
--
-- IMPORTANT DATA INTEGRITY NOTICE:
-- All courses, faculty profiles, institutional contact details, testimonials,
-- placement records, and statistics in this seed file are SAMPLE / PLACEHOLDER
-- records marked with is_verified = FALSE until verified and updated by an
-- authorized Administrator in the Admin Dashboard.
-- ==============================================================================

BEGIN;

-- ------------------------------------------------------------------------------
-- 1. DEMO USERS (RBAC: super_admin, admin, trainer, student)
-- Passwords (for local development/testing only — change immediately in prod):
--   superadmin@wcsc-demo.org -> SuperAdmin@123
--   admin@wcsc-demo.org      -> Admin@1234
--   trainer@wcsc-demo.org    -> Trainer@1234
--   student@wcsc-demo.org    -> Student@1234
-- ------------------------------------------------------------------------------
INSERT INTO users (full_name, email, password_hash, role, phone, is_active) VALUES
('Institutional Super Admin (Demo)', 'superadmin@wcsc-demo.org', '$2a$10$hGWSfrFrdutsMPrn3ZNGbeI6jpZu40Vnq4yqxMP0LcxYtYWUIo8py', 'super_admin', '+91-00000-00001', TRUE),
('Programme Administrator (Demo)', 'admin@wcsc-demo.org', '$2a$10$pUhZWcCktppuZEBhzoB6V.WQyTievlh.XYc0SGl7ofJaOYA9ixu.S', 'admin', '+91-00000-00002', TRUE),
('Sample Lead Trainer — IT & Web', 'trainer@wcsc-demo.org', '$2a$10$u1E5XBdCHBQ0GfFEK9eOXumYyaDFB4AVZ8FAG0rMThbbmlpRkdH1y', 'trainer', '+91-00000-00003', TRUE),
('Aarav Sharma (Sample Student)', 'student@wcsc-demo.org', '$2a$10$dXyyKFkfBnkzwKaq6QmAHOmjhHzMmzePyT71ZUyX0rnvWCXxYYdgO', 'student', '+91-00000-00004', TRUE),
('Priya Verma (Sample Student)', 'priya.sample@wcsc-demo.org', '$2a$10$dXyyKFkfBnkzwKaq6QmAHOmjhHzMmzePyT71ZUyX0rnvWCXxYYdgO', 'student', '+91-00000-00005', TRUE)
ON CONFLICT (email) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 2. SAMPLE FACULTY PROFILES (Editable in Admin Dashboard)
-- ------------------------------------------------------------------------------
INSERT INTO faculty (user_id, name, designation, department, qualification, experience_years, bio, specializations, photo_url, email, is_verified, is_featured, display_order)
SELECT u.id,
       'Sample Faculty — Lead Web Trainer',
       'Senior Technical Trainer (Placeholder)',
       'Information Technology & Web',
       '[Editable: M.Tech / B.Tech in Computer Science]',
       8.0,
       'Sample faculty profile for demonstration. Administrators can replace this entry with verified trainer credentials, industry background, and academic qualifications.',
       ARRAY['Full-Stack Web Development', 'Database Architecture', 'REST APIs', 'UI Engineering'],
       '/images/training-lab.jpg',
       'trainer@wcsc-demo.org',
       FALSE, TRUE, 1
FROM users u WHERE u.email = 'trainer@wcsc-demo.org'
ON CONFLICT DO NOTHING;

INSERT INTO faculty (name, designation, department, qualification, experience_years, bio, specializations, photo_url, email, is_verified, is_featured, display_order) VALUES
('Sample Faculty — Data Analytics Mentor', 'Program Trainer — Analytics (Placeholder)', 'Data & Business Intelligence', '[Editable: M.Sc. Statistics / Data Science]', 6.5, 'Sample faculty profile awaiting verification. Covers applied statistics, spreadsheet modeling, SQL querying, and BI reporting dashboards.', ARRAY['SQL & Relational Data', 'Python Analytics', 'Power BI / Tableau', 'Excel Modeling'], '/images/training-lab.jpg', 'analytics-placeholder@wcsc-demo.org', FALSE, TRUE, 2),
('Sample Faculty — Digital Media Lead', 'Creative & Marketing Trainer (Placeholder)', 'Creative Media & Marketing', '[Editable: MBA Marketing / BFA Visual Communication]', 7.0, 'Sample faculty profile awaiting verification. Focuses on practical portfolio projects in digital campaigns, graphic layout, and video storytelling.', ARRAY['Digital Marketing', 'Graphic Design', 'Video Editing', 'Brand Storytelling'], '/images/design-studio.jpg', 'media-placeholder@wcsc-demo.org', FALSE, TRUE, 3),
('Sample Faculty — Career Readiness Mentor', 'Soft Skills & Placement Mentor (Placeholder)', 'Career Development Cell', '[Editable: Master in HR / Career Counselling]', 9.0, 'Sample faculty profile awaiting verification. Guides learners through resume preparation, mock interviews, workplace communication, and internship readiness.', ARRAY['Interview Preparation', 'Workplace Communication', 'Career Counselling'], '/images/career-placement.jpg', 'careers-placeholder@wcsc-demo.org', FALSE, FALSE, 4);

-- ------------------------------------------------------------------------------
-- 3. SAMPLE COURSES (Explicitly marked is_verified = FALSE until Admin verifies)
-- ------------------------------------------------------------------------------
INSERT INTO courses (
    slug, title, category, short_description, description, duration, mode,
    eligibility, skills_covered, learning_outcomes, tools_taught, career_opportunities,
    available_batches, faculty_id, image_url, is_featured, is_verified, status
) VALUES
(
    'web-development',
    'Full-Stack Web Development (Sample Program)',
    'Information Technology',
    'Editable sample curriculum covering modern responsive front-end interfaces, RESTful backends, and relational databases.',
    'This is an editable sample course template demonstrating how Sun Foundation – World Class Skill Centre (WCSC) structures practical, lab-intensive vocational web engineering training. Official batch dates, curriculum approval, and certification terms are configured by the institution administrator.',
    '6 Months (Sample)',
    'Offline',
    '10+2 / Graduate or equivalent foundational computer literacy (Editable)',
    ARRAY['Semantic HTML5 & CSS3', 'Responsive UI Design', 'JavaScript ES6+', 'React.js Component Architecture', 'Node.js & Express REST APIs', 'PostgreSQL Database Modeling', 'Git Version Control'],
    ARRAY['Build accessible, responsive web applications from scratch', 'Design normalized PostgreSQL schemas and secure APIs', 'Implement role-based authentication and input validation', 'Deploy and maintain full-stack portfolio projects'],
    ARRAY['VS Code', 'HTML5 / CSS3', 'Tailwind CSS', 'React.js', 'Node.js', 'PostgreSQL', 'Git & GitHub'],
    ARRAY['Junior Full-Stack Developer', 'Front-End Web Developer', 'Backend API Developer', 'UI Implementation Specialist'],
    '[{"batchCode":"WD-2026-M1","schedule":"Mon–Fri | 09:30 AM – 01:00 PM","startDate":"Editable Schedule","seats":30,"status":"Sample Batch"},{"batchCode":"WD-2026-E1","schedule":"Mon–Fri | 02:00 PM – 05:30 PM","startDate":"Editable Schedule","seats":30,"status":"Sample Batch"}]'::jsonb,
    (SELECT id FROM faculty ORDER BY id ASC LIMIT 1),
    '/images/training-lab.jpg',
    TRUE, FALSE, 'active'
),
(
    'data-analytics',
    'Applied Data Analytics (Sample Program)',
    'Data & Analytics',
    'Editable sample program focused on data cleaning, SQL querying, statistical summaries, and executive dashboard creation.',
    'This editable sample course outlines structured hands-on vocational training for aspiring data analysts. Students practice converting raw operational spreadsheets and database tables into actionable business insights. Verify official syllabus and intake dates via the Admin Dashboard.',
    '4 Months (Sample)',
    'Hybrid',
    '10+2 with basic mathematics or undergraduate students/graduates (Editable)',
    ARRAY['Spreadsheet Modeling', 'SQL Data Extraction', 'Data Cleaning & Transformation', 'Exploratory Data Analysis', 'Dashboard Storytelling'],
    ARRAY['Write complex analytical SQL queries across multi-table schemas', 'Clean and validate real-world datasets responsibly', 'Design clear business dashboards and KPI reports', 'Present analytical findings to non-technical stakeholders'],
    ARRAY['Microsoft Excel', 'PostgreSQL / SQL', 'Python (Pandas)', 'Power BI', 'Jupyter Notebook'],
    ARRAY['Junior Data Analyst', 'MIS Executive', 'Business Operations Analyst', 'Reporting Specialist'],
    '[{"batchCode":"DA-2026-M1","schedule":"Mon–Fri | 10:00 AM – 01:00 PM","startDate":"Editable Schedule","seats":25,"status":"Sample Batch"}]'::jsonb,
    (SELECT id FROM faculty WHERE department = 'Data & Business Intelligence' LIMIT 1),
    '/images/training-lab.jpg',
    TRUE, FALSE, 'active'
),
(
    'digital-marketing',
    'Digital Marketing & Growth Strategy (Sample Program)',
    'Digital Media & Marketing',
    'Editable sample curriculum covering search optimization, content strategy, performance analytics, and campaign planning.',
    'This editable sample course illustrates practical digital marketing training built around measurable campaign simulations, content calendars, SEO audits, and ethical audience engagement.',
    '3 Months (Sample)',
    'Offline',
    '10+2 or Graduate in any discipline with basic internet proficiency (Editable)',
    ARRAY['Search Engine Optimization (SEO)', 'Content & Copywriting', 'Social Media Management', 'Campaign Analytics', 'Email & Lifecycle Marketing'],
    ARRAY['Conduct structured keyword research and on-page SEO audits', 'Plan and measure multi-channel digital campaigns', 'Interpret traffic and conversion metrics accurately', 'Build a practical campaign portfolio'],
    ARRAY['Google Analytics (Concepts)', 'Search Console (Concepts)', 'Canva / Figma Basics', 'Spreadsheet Reporting', 'CMS Publishing'],
    ARRAY['Digital Marketing Executive', 'SEO Associate', 'Social Media Coordinator', 'Content Strategist'],
    '[{"batchCode":"DM-2026-A1","schedule":"Mon–Fri | 02:00 PM – 05:00 PM","startDate":"Editable Schedule","seats":30,"status":"Sample Batch"}]'::jsonb,
    (SELECT id FROM faculty WHERE department = 'Creative Media & Marketing' LIMIT 1),
    '/images/design-studio.jpg',
    TRUE, FALSE, 'active'
),
(
    'graphic-design',
    'Graphic Design & Visual Communication (Sample Program)',
    'Design & Creative Media',
    'Editable sample program covering typography, layout systems, brand identity, print production, and UI asset creation.',
    'An editable sample vocational program structured around studio critique, visual hierarchy, typography, and real-world design briefs for print and digital media.',
    '4 Months (Sample)',
    'Offline',
    '10+2 or equivalent; interest in visual design and layout (Editable)',
    ARRAY['Typography & Grid Systems', 'Color Theory & Composition', 'Brand Identity Design', 'Print & Packaging Layouts', 'Digital Social & Web Assets'],
    ARRAY['Create balanced, accessible layouts for print and screen', 'Develop cohesive brand identity guidelines', 'Prepare print-ready artwork and optimized digital graphics', 'Present a curated multi-project design portfolio'],
    ARRAY['Adobe Photoshop', 'Adobe Illustrator', 'InDesign / Layout Tools', 'Figma', 'Vector & Color Systems'],
    ARRAY['Junior Graphic Designer', 'Visual Communication Associate', 'Brand Production Designer', 'UI Asset Designer'],
    '[{"batchCode":"GD-2026-M1","schedule":"Tue–Sat | 10:00 AM – 01:30 PM","startDate":"Editable Schedule","seats":24,"status":"Sample Batch"}]'::jsonb,
    (SELECT id FROM faculty WHERE department = 'Creative Media & Marketing' LIMIT 1),
    '/images/design-studio.jpg',
    TRUE, FALSE, 'active'
),
(
    'video-editing',
    'Video Editing & Post-Production (Sample Program)',
    'Design & Creative Media',
    'Editable sample program covering nonlinear editing, audio mixing, color correction, and motion graphics fundamentals.',
    'An editable sample vocational curriculum focused on pacing, visual storytelling, sound synchronization, and multi-format export workflows for educational, corporate, and digital media production.',
    '3 Months (Sample)',
    'Offline',
    '10+2 or equivalent with basic computer handling skills (Editable)',
    ARRAY['Nonlinear Timeline Editing', 'Audio Cleanup & Sound Mixing', 'Color Correction & Grading', 'Motion Graphics & Titles', 'Multi-Platform Mastering'],
    ARRAY['Assemble structured narrative edits from raw footage', 'Balance dialogue, music, and ambient audio cleanly', 'Apply consistent color grading and readable motion titles', 'Export broadcast and web-optimized deliverables'],
    ARRAY['Premiere Pro / DaVinci Resolve', 'After Effects Basics', 'Audition / Audio Tools', 'Media Encoder'],
    ARRAY['Junior Video Editor', 'Post-Production Assistant', 'Digital Content Producer', 'Motion Graphics Trainee'],
    '[{"batchCode":"VE-2026-E1","schedule":"Mon–Fri | 03:00 PM – 06:00 PM","startDate":"Editable Schedule","seats":20,"status":"Sample Batch"}]'::jsonb,
    (SELECT id FROM faculty WHERE department = 'Creative Media & Marketing' LIMIT 1),
    '/images/design-studio.jpg',
    FALSE, FALSE, 'active'
),
(
    'workplace-it-and-office-productivity',
    'IT Support & Workplace Productivity (Sample Program)',
    'Vocational & Office Operations',
    'Editable sample vocational track covering computer hardware troubleshooting, networking basics, and enterprise office suites.',
    'An editable sample vocational program aimed at preparing learners for technical support desks, administrative operations, and structured digital documentation roles.',
    '3 Months (Sample)',
    'Offline',
    '10th / 10+2 pass (Editable)',
    ARRAY['PC Hardware & OS Administration', 'Networking & Security Basics', 'Enterprise Documentation & Spreadsheets', 'Helpdesk Ticketing & Etiquette'],
    ARRAY['Diagnose common operating system and peripheral issues', 'Configure local wired/wireless office networks securely', 'Prepare structured business documents and reports', 'Communicate clearly in technical support workflows'],
    ARRAY['Windows & Linux Basics', 'Office Productivity Suite', 'Network Diagnostic Utilities', 'Helpdesk Systems'],
    ARRAY['IT Support Technician', 'Desktop Support Associate', 'Office Operations Executive', 'Lab Assistant'],
    '[{"batchCode":"IT-2026-M1","schedule":"Mon–Fri | 09:00 AM – 12:00 PM","startDate":"Editable Schedule","seats":30,"status":"Sample Batch"}]'::jsonb,
    (SELECT id FROM faculty ORDER BY id ASC LIMIT 1),
    '/images/hero-campus.jpg',
    FALSE, FALSE, 'active'
)
ON CONFLICT (slug) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 4. SAMPLE STUDENTS & ENROLLMENTS
-- ------------------------------------------------------------------------------
INSERT INTO students (user_id, enrollment_no, date_of_birth, gender, address, city, state, guardian_name, guardian_phone, educational_qualification, bio, status)
SELECT u.id, 'WCSC-DEMO-2026-001', '2003-05-14', 'Male', '[Editable Sample Student Address]', '[City Placeholder]', 'India', 'Rajesh Sharma (Sample)', '+91-00000-10001', 'B.Sc. Computer Applications (Sample)', 'Sample student account for demonstrating portal progress, assignments, attendance, and certificate preview.', 'active'
FROM users u WHERE u.email = 'student@wcsc-demo.org'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO students (user_id, enrollment_no, date_of_birth, gender, address, city, state, guardian_name, guardian_phone, educational_qualification, bio, status)
SELECT u.id, 'WCSC-DEMO-2026-002', '2002-11-22', 'Female', '[Editable Sample Student Address]', '[City Placeholder]', 'India', 'Meena Verma (Sample)', '+91-00000-10002', 'B.Com (Sample)', 'Sample student account enrolled in Applied Data Analytics.', 'active'
FROM users u WHERE u.email = 'priya.sample@wcsc-demo.org'
ON CONFLICT (user_id) DO NOTHING;

-- Enroll demo students
INSERT INTO enrollments (student_id, course_id, batch_code, timetable, progress_percent, assessment_score, assessment_grade, status)
SELECT s.id, c.id, 'WD-2026-M1',
       '[{"day":"Monday","time":"09:30 AM – 11:30 AM","topic":"Frontend Architecture Lab","room":"Lab 101 (Sample)"},{"day":"Wednesday","time":"09:30 AM – 11:30 AM","topic":"Backend & PostgreSQL Studio","room":"Lab 101 (Sample)"},{"day":"Friday","time":"11:30 AM – 01:00 PM","topic":"Project Review & Career Readiness","room":"Seminar Hall B (Sample)"}]'::jsonb,
       68, 86.50, 'A', 'enrolled'
FROM students s, courses c
WHERE s.enrollment_no = 'WCSC-DEMO-2026-001' AND c.slug = 'web-development'
ON CONFLICT DO NOTHING;

INSERT INTO enrollments (student_id, course_id, batch_code, timetable, progress_percent, assessment_score, assessment_grade, status)
SELECT s.id, c.id, 'DA-2026-M1',
       '[{"day":"Tuesday","time":"10:00 AM – 12:30 PM","topic":"SQL & Data Modeling Lab","room":"Lab 102 (Sample)"},{"day":"Thursday","time":"10:00 AM – 12:30 PM","topic":"Dashboard Design Studio","room":"Lab 102 (Sample)"}]'::jsonb,
       75, 89.00, 'A', 'enrolled'
FROM students s, courses c
WHERE s.enrollment_no = 'WCSC-DEMO-2026-002' AND c.slug = 'data-analytics'
ON CONFLICT DO NOTHING;

-- ------------------------------------------------------------------------------
-- 5. SAMPLE ADMISSION APPLICATIONS
-- ------------------------------------------------------------------------------
INSERT INTO applications (reference_code, full_name, date_of_birth, email, mobile_number, address, educational_qualification, course_id, course_preference, previous_experience, additional_info, status, admin_remarks)
VALUES
('WCSC-APP-2026-0001', 'Rohan Kulkarni (Sample Applicant)', '2004-02-18', 'rohan.sample@example.com', '+91-90000-00011', 'Sample Street, Locality Placeholder, India', '10+2 Science', (SELECT id FROM courses WHERE slug = 'web-development'), 'Full-Stack Web Development (Sample Program)', 'Basic HTML/CSS school coursework', 'Interested in morning batch', 'pending', NULL),
('WCSC-APP-2026-0002', 'Ananya Nair (Sample Applicant)', '2002-08-09', 'ananya.sample@example.com', '+91-90000-00012', 'Sample Avenue, City Placeholder, India', 'B.Com Graduate', (SELECT id FROM courses WHERE slug = 'data-analytics'), 'Applied Data Analytics (Sample Program)', '6 months Excel internship', 'Seeking hybrid schedule', 'under_review', 'Initial document verification scheduled (Sample)')
ON CONFLICT (reference_code) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 6. SAMPLE ATTENDANCE, ASSIGNMENTS & RESOURCES
-- ------------------------------------------------------------------------------
INSERT INTO attendance (student_id, course_id, attendance_date, status, remarks)
SELECT s.id, c.id, d::date, st, 'Sample attendance record'
FROM students s, courses c,
     (VALUES
        ('2026-11-16', 'present'),
        ('2026-11-18', 'present'),
        ('2026-11-20', 'present'),
        ('2026-11-23', 'late'),
        ('2026-11-25', 'present'),
        ('2026-11-27', 'present')
     ) AS t(d, st)
WHERE s.enrollment_no = 'WCSC-DEMO-2026-001' AND c.slug = 'web-development'
ON CONFLICT DO NOTHING;

INSERT INTO assignments (course_id, title, description, due_date, max_score)
SELECT c.id,
       'Responsive Institutional Landing Layout (Sample Assignment)',
       'Build an accessible, mobile-first institutional webpage using semantic HTML5 landmarks and clean CSS grid/flex spacing.',
       NOW() + INTERVAL '10 days',
       100
FROM courses c WHERE c.slug = 'web-development'
ON CONFLICT DO NOTHING;

INSERT INTO assignments (course_id, title, description, due_date, max_score)
SELECT c.id,
       'PostgreSQL Schema Normalization Exercise (Sample Assignment)',
       'Design a 3NF relational schema for course enrollment and submit SQL DDL statements with foreign key indexes.',
       NOW() + INTERVAL '18 days',
       100
FROM courses c WHERE c.slug = 'web-development'
ON CONFLICT DO NOTHING;

INSERT INTO resources (course_id, title, description, resource_type, external_url)
SELECT c.id,
       'Module 1: Semantic HTML5 & Accessibility Checklist (Sample Resource)',
       'Reference study guide for lab session 1–4. Trainers can upload PDFs or add verified material links from the dashboard.',
       'document',
       'https://developer.mozilla.org/en-US/docs/Web/HTML'
FROM courses c WHERE c.slug = 'web-development'
ON CONFLICT DO NOTHING;

INSERT INTO resources (course_id, title, description, resource_type, external_url)
SELECT c.id,
       'PostgreSQL Query & Indexing Reference (Sample Resource)',
       'Core SQL queries, joins, and index tuning reference notes for lab exercises.',
       'pdf',
       'https://www.postgresql.org/docs/'
FROM courses c WHERE c.slug = 'web-development'
ON CONFLICT DO NOTHING;

-- ------------------------------------------------------------------------------
-- 7. SAMPLE ANNOUNCEMENTS, EVENTS, TESTIMONIALS, GALLERY & PLACEMENTS
-- ------------------------------------------------------------------------------
INSERT INTO announcements (title, summary, content, category, is_pinned, is_published) VALUES
('Sample Admissions Notice — Upcoming Training Batches', 'Editable announcement placeholder for admission timelines, counselling hours, and document checklist.', 'This is an editable sample announcement. Administrators can publish official admission dates, counselling desk schedules, and verification updates directly from the Admin Dashboard.', 'Admissions', TRUE, TRUE),
('Industry Readiness Workshop Series (Sample Notice)', 'Editable notice for upcoming resume review clinics and mock technical interviews.', 'Trainers and placement coordinators can post verified seminar dates, student attendance guidelines, and employer interaction schedules here.', 'Placement', FALSE, TRUE),
('Student Portal & Assignment Submission Guidelines', 'Enrolled students can view timetables, attendance logs, and submit coursework online.', 'Log in to the Student Portal using your registered credentials to access learning resources, track attendance, and download verified certificates upon course completion.', 'Academic', FALSE, TRUE);

INSERT INTO events (slug, title, event_type, description, event_date, location, image_url, is_featured, is_published) VALUES
('sample-career-orientation-workshop', 'Career Readiness & Portfolio Orientation (Sample Event)', 'Workshop', 'Editable sample event showcasing how WCSC workshops, guest sessions, and practical portfolio reviews are published to the community.', NOW() + INTERVAL '14 days', 'Main Seminar Hall (Editable Location)', '/images/career-placement.jpg', TRUE, TRUE),
('sample-web-engineering-hackathon', 'Applied Skill Showcase & Project Demo Day (Sample Event)', 'Competition', 'Editable sample student activity where learners demonstrate capstone prototypes to faculty mentors and visiting industry reviewers.', NOW() + INTERVAL '28 days', 'IT Training Lab 1 (Editable Location)', '/images/training-lab.jpg', TRUE, TRUE),
('sample-design-critique-session', 'Visual Communication & Design Critique (Sample Event)', 'Seminar', 'Editable sample seminar focusing on typography, accessibility, and real-world client brief workflows.', NOW() + INTERVAL '35 days', 'Design Studio (Editable Location)', '/images/design-studio.jpg', FALSE, TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO testimonials (person_name, role_or_batch, company_or_outcome, quote, rating, avatar_url, course_id, is_verified, is_published) VALUES
('Sample Learner Story 1', 'Web Development Alumni (Sample Placeholder)', '[Verified Employer Outcome — Editable]', 'This is an editable sample testimonial placeholder. Administrators should replace it with verified feedback and real career outcomes from Sun Foundation – WCSC graduates.', 5, NULL, (SELECT id FROM courses WHERE slug = 'web-development'), FALSE, TRUE),
('Sample Learner Story 2', 'Data Analytics Alumni (Sample Placeholder)', '[Verified Employer Outcome — Editable]', 'This is an editable sample testimonial placeholder highlighting structured lab mentorship, project reviews, and interview readiness support.', 5, NULL, (SELECT id FROM courses WHERE slug = 'data-analytics'), FALSE, TRUE),
('Sample Parent / Guardian Feedback', 'Guardian Perspective (Sample Placeholder)', 'Skill Development Programme', 'This is an editable sample testimonial placeholder demonstrating transparent communication between trainers, students, and families.', 5, NULL, NULL, FALSE, TRUE);

INSERT INTO placements (title, company_name, opportunity_type, location, package_or_stipend, eligibility, description, skills_required, application_deadline, course_id, is_verified, status) VALUES
('Junior Web Application Trainee (Sample Opening)', '[Sample Partner Company — Editable]', 'Full-Time', 'India (Editable City)', '[Compensation Editable by Admin]', 'Completed Web Development module assessments (Sample)', 'Editable sample placement listing. Replace with verified recruiter openings and official application instructions.', ARRAY['HTML5', 'CSS3', 'JavaScript', 'React.js', 'SQL'], CURRENT_DATE + 30, (SELECT id FROM courses WHERE slug = 'web-development'), FALSE, 'open'),
('Data Operations Intern (Sample Opening)', '[Sample Analytics Partner — Editable]', 'Internship', 'Hybrid / India (Editable)', '[Stipend Editable by Admin]', 'Enrolled or graduated in Applied Data Analytics (Sample)', 'Editable sample internship opening for students preparing for corporate reporting and analytics roles.', ARRAY['Excel', 'SQL', 'Data Cleaning', 'Reporting'], CURRENT_DATE + 25, (SELECT id FROM courses WHERE slug = 'data-analytics'), FALSE, 'open'),
('Visual Media & Content Associate (Sample Opening)', '[Sample Creative Studio — Editable]', 'Apprenticeship', 'India (Editable City)', '[Stipend Editable by Admin]', 'Portfolio submission from Graphic Design or Video Editing track', 'Editable sample apprenticeship opening managed through the WCSC Placement Cell.', ARRAY['Graphic Design', 'Layout', 'Video Editing'], CURRENT_DATE + 20, (SELECT id FROM courses WHERE slug = 'graphic-design'), FALSE, 'open');

INSERT INTO certificates (certificate_code, student_id, course_id, issue_date, grade, remarks, status)
SELECT 'WCSC-SAMPLE-CERT-2026-001', s.id, c.id, CURRENT_DATE - 15, 'Grade A (Sample)', 'Sample demonstration certificate — official certificates are issued only after verified final assessment.', 'issued'
FROM students s, courses c
WHERE s.enrollment_no = 'WCSC-DEMO-2026-001' AND c.slug = 'web-development'
ON CONFLICT DO NOTHING;

INSERT INTO gallery_images (title, caption, category, image_url, is_published) VALUES
('WCSC Campus & Reception Area (Sample Photo)', 'Modern institutional campus environment designed for focused vocational learning.', 'Campus', '/images/hero-campus.jpg', TRUE),
('IT & Software Training Laboratory (Sample Photo)', 'Structured workstation lab supporting hands-on coding, database, and analytics sessions.', 'Training Labs', '/images/training-lab.jpg', TRUE),
('Design & Digital Media Studio (Sample Photo)', 'Collaborative studio space for visual design, digital marketing, and media workflows.', 'Workshops', '/images/design-studio.jpg', TRUE),
('Career Counselling & Placement Desk (Sample Photo)', 'One-on-one mentoring, portfolio review, and placement interview preparation.', 'Placements', '/images/career-placement.jpg', TRUE);

INSERT INTO contact_messages (full_name, email, phone, subject, message, inquiry_type, status) VALUES
('Sample Prospective Parent', 'parent.sample@example.com', '+91-90000-00099', 'Sample Enquiry: Batch Timings & Admission Counselling', 'This is a sample enquiry message visible in the Admin Dashboard so administrators can test resolving contact requests.', 'Admissions', 'new');

-- ------------------------------------------------------------------------------
-- 8. EDITABLE SITE CONTENT (CMS PLACEHOLDERS — NO INVENTED OFFICIAL FACTS)
-- ------------------------------------------------------------------------------
INSERT INTO site_content (section_key, title, content, is_verified) VALUES
('institution_contact', 'Institution Contact & Location (Editable)', '{
  "organizationName": "Sun Foundation",
  "institutionName": "World Class Skill Centre (WCSC)",
  "country": "India",
  "addressLine1": "[Editable Placeholder: Street / Campus Building Name]",
  "addressLine2": "[Editable Placeholder: Sector / Locality, City, State – PIN Code]",
  "phone": "[Editable Placeholder: Official Reception Phone]",
  "admissionsPhone": "[Editable Placeholder: Admissions Helpline]",
  "email": "[Editable Placeholder: info@sunfoundation-wcsc.example]",
  "admissionsEmail": "[Editable Placeholder: admissions@sunfoundation-wcsc.example]",
  "officeHours": "Monday – Saturday | 09:00 AM – 05:30 PM (Editable)",
  "googleMapsEmbedUrl": "",
  "googleMapsQuery": "",
  "socialLinks": {
    "linkedin": "",
    "youtube": "",
    "instagram": "",
    "facebook": ""
  },
  "verificationNotice": "Official address, contact numbers, and map coordinates are editable placeholders until verified by an Administrator."
}'::jsonb, FALSE),

('about_institution', 'About Sun Foundation & WCSC (Editable)', '{
  "heroHeadline": "Practical Skill Education Built for Real Careers.",
  "heroSubheadline": "Sun Foundation – World Class Skill Centre (WCSC) provides structured, hands-on vocational training, mentorship, and career readiness across technology, analytics, and creative disciplines.",
  "aboutSunFoundation": "[Editable Placeholder] Sun Foundation is dedicated to empowering youth and adult learners in India through accessible, quality-focused education and employability initiatives. Administrators can update this section with the verified organizational overview, founding background, and governance details.",
  "aboutWcsc": "[Editable Placeholder] World Class Skill Centre (WCSC) focuses on practical laboratory instruction, industry-relevant curricula, workplace readiness, and holistic career guidance.",
  "mission": "[Editable Placeholder] To deliver structured, industry-aligned vocational training that bridges classroom learning with sustainable employment and entrepreneurship.",
  "vision": "[Editable Placeholder] To nurture skilled, confident, and ethical professionals equipped for India''s evolving technology and service economy.",
  "objectives": [
    "Provide hands-on, lab-oriented training guided by experienced practitioners (Editable).",
    "Maintain transparent admission, attendance, and competency assessment standards.",
    "Support career readiness through mock interviews, portfolio reviews, and employer linkages.",
    "Ensure inclusive access to skill education for learners across diverse backgrounds."
  ],
  "educationalPhilosophy": "[Editable Placeholder] Learning by doing: pairing clear conceptual foundations with supervised studio labs, real-world project deliverables, and continuous mentor feedback.",
  "affiliationsNotice": "Official government partnerships, accreditation bodies, and certification authorities must be verified and entered by the Administrator before public publication."
}'::jsonb, FALSE),

('placement_metrics', 'Verified Placement Metrics (Editable)', '{
  "isVerified": false,
  "verificationNote": "No placement statistics are fabricated. Administrators should enter verified institutional outcomes here once audited.",
  "metrics": [
    {"label": "Verified Placement Rate", "value": "Pending Verification", "note": "Editable in Admin CMS"},
    {"label": "Active Hiring Partners", "value": "Pending Verification", "note": "Editable in Admin CMS"},
    {"label": "Trained Learners", "value": "Pending Verification", "note": "Editable in Admin CMS"},
    {"label": "Training Labs & Studios", "value": "Editable Placeholder", "note": "Update with verified campus count"}
  ]
}'::jsonb, FALSE),

('history_milestones', 'History & Milestones (Editable)', '{
  "milestones": [
    {"year": "Placeholder Year", "title": "Foundation Establishment", "description": "Editable milestone describing the founding vision of Sun Foundation."},
    {"year": "Placeholder Year", "title": "Launch of World Class Skill Centre (WCSC)", "description": "Editable milestone outlining the setup of structured skill labs and training cohorts."},
    {"year": "Placeholder Year", "title": "Industry Collaboration & Career Cell", "description": "Editable milestone covering employer partnerships and student placement initiatives."}
  ]
}'::jsonb, FALSE)
ON CONFLICT (section_key) DO NOTHING;

COMMIT;
