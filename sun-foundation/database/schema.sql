-- ==============================================================================
-- Sun Foundation - World Class Skill Centre (WCSC)
-- PostgreSQL Database Schema
-- Normalized relational schema with foreign keys, constraints, and indexes.
-- ==============================================================================

-- Optional extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Automatic updated_at trigger function
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ------------------------------------------------------------------------------
-- 1. USERS (Authentication & Role-Based Access Control)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id              SERIAL PRIMARY KEY,
    full_name       VARCHAR(150) NOT NULL,
    email           VARCHAR(180) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    role            VARCHAR(30)  NOT NULL DEFAULT 'student'
                    CHECK (role IN ('super_admin', 'admin', 'trainer', 'student')),
    phone           VARCHAR(25),
    avatar_url      TEXT,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_active ON users(is_active);

CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ------------------------------------------------------------------------------
-- 2. FACULTY & TRAINERS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS faculty (
    id                  SERIAL PRIMARY KEY,
    user_id             INTEGER REFERENCES users(id) ON DELETE SET NULL,
    name                VARCHAR(150) NOT NULL,
    designation         VARCHAR(150) NOT NULL,
    department          VARCHAR(120) NOT NULL,
    qualification       VARCHAR(255) NOT NULL,
    experience_years    NUMERIC(4,1) NOT NULL DEFAULT 0 CHECK (experience_years >= 0),
    bio                 TEXT NOT NULL,
    specializations     TEXT[] NOT NULL DEFAULT '{}',
    photo_url           TEXT,
    email               VARCHAR(180),
    is_verified         BOOLEAN NOT NULL DEFAULT FALSE,
    is_featured         BOOLEAN NOT NULL DEFAULT FALSE,
    display_order       INTEGER NOT NULL DEFAULT 0,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_faculty_user_id ON faculty(user_id);
CREATE INDEX IF NOT EXISTS idx_faculty_department ON faculty(department);

CREATE TRIGGER trg_faculty_updated_at
BEFORE UPDATE ON faculty
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ------------------------------------------------------------------------------
-- 3. COURSES & PROGRAMS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS courses (
    id                      SERIAL PRIMARY KEY,
    slug                    VARCHAR(160) NOT NULL UNIQUE,
    title                   VARCHAR(180) NOT NULL,
    category                VARCHAR(100) NOT NULL,
    short_description       VARCHAR(360) NOT NULL,
    description             TEXT NOT NULL,
    duration                VARCHAR(80) NOT NULL,
    mode                    VARCHAR(40) NOT NULL DEFAULT 'Offline'
                            CHECK (mode IN ('Offline', 'Hybrid', 'Online')),
    eligibility             TEXT NOT NULL,
    skills_covered          TEXT[] NOT NULL DEFAULT '{}',
    learning_outcomes       TEXT[] NOT NULL DEFAULT '{}',
    tools_taught            TEXT[] NOT NULL DEFAULT '{}',
    career_opportunities    TEXT[] NOT NULL DEFAULT '{}',
    available_batches       JSONB NOT NULL DEFAULT '[]'::jsonb,
    faculty_id              INTEGER REFERENCES faculty(id) ON DELETE SET NULL,
    image_url               TEXT,
    is_featured             BOOLEAN NOT NULL DEFAULT FALSE,
    is_verified             BOOLEAN NOT NULL DEFAULT FALSE,
    status                  VARCHAR(30) NOT NULL DEFAULT 'active'
                            CHECK (status IN ('active', 'draft', 'archived')),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_courses_category ON courses(category);
CREATE INDEX IF NOT EXISTS idx_courses_status ON courses(status);
CREATE INDEX IF NOT EXISTS idx_courses_faculty_id ON courses(faculty_id);

CREATE TRIGGER trg_courses_updated_at
BEFORE UPDATE ON courses
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ------------------------------------------------------------------------------
-- 4. STUDENTS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS students (
    id                          SERIAL PRIMARY KEY,
    user_id                     INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    enrollment_no               VARCHAR(50) NOT NULL UNIQUE,
    date_of_birth               DATE,
    gender                      VARCHAR(20),
    address                     TEXT,
    city                        VARCHAR(100),
    state                       VARCHAR(100),
    guardian_name               VARCHAR(150),
    guardian_phone              VARCHAR(25),
    educational_qualification   VARCHAR(200),
    bio                         TEXT,
    status                      VARCHAR(30) NOT NULL DEFAULT 'active'
                                CHECK (status IN ('active', 'graduated', 'suspended')),
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_students_enrollment_no ON students(enrollment_no);
CREATE INDEX IF NOT EXISTS idx_students_status ON students(status);

CREATE TRIGGER trg_students_updated_at
BEFORE UPDATE ON students
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ------------------------------------------------------------------------------
-- 5. ENROLLMENTS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS enrollments (
    id                  SERIAL PRIMARY KEY,
    student_id          INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    course_id           INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    batch_code          VARCHAR(60) NOT NULL DEFAULT 'BATCH-01',
    timetable           JSONB NOT NULL DEFAULT '[]'::jsonb,
    progress_percent    INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
    assessment_score    NUMERIC(5,2) CHECK (assessment_score IS NULL OR (assessment_score >= 0 AND assessment_score <= 100)),
    assessment_grade    VARCHAR(20),
    status              VARCHAR(30) NOT NULL DEFAULT 'enrolled'
                        CHECK (status IN ('enrolled', 'completed', 'dropped')),
    enrolled_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at        TIMESTAMPTZ,
    UNIQUE (student_id, course_id, batch_code)
);

CREATE INDEX IF NOT EXISTS idx_enrollments_student_id ON enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course_id ON enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_status ON enrollments(status);

-- ------------------------------------------------------------------------------
-- 6. ADMISSION APPLICATIONS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS applications (
    id                          SERIAL PRIMARY KEY,
    reference_code              VARCHAR(40) NOT NULL UNIQUE,
    full_name                   VARCHAR(150) NOT NULL,
    date_of_birth               DATE NOT NULL,
    email                       VARCHAR(180) NOT NULL,
    mobile_number               VARCHAR(25) NOT NULL,
    address                     TEXT NOT NULL,
    educational_qualification   VARCHAR(200) NOT NULL,
    course_id                   INTEGER REFERENCES courses(id) ON DELETE SET NULL,
    course_preference           VARCHAR(180) NOT NULL,
    previous_experience         TEXT,
    additional_info             TEXT,
    status                      VARCHAR(30) NOT NULL DEFAULT 'pending'
                                CHECK (status IN ('pending', 'under_review', 'approved', 'rejected', 'waitlisted')),
    admin_remarks               TEXT,
    reviewed_by                 INTEGER REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at                 TIMESTAMPTZ,
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_email ON applications(email);
CREATE INDEX IF NOT EXISTS idx_applications_course_id ON applications(course_id);
CREATE INDEX IF NOT EXISTS idx_applications_created_at ON applications(created_at DESC);

CREATE TRIGGER trg_applications_updated_at
BEFORE UPDATE ON applications
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ------------------------------------------------------------------------------
-- 7. ATTENDANCE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS attendance (
    id                  SERIAL PRIMARY KEY,
    student_id          INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    course_id           INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    attendance_date     DATE NOT NULL,
    status              VARCHAR(20) NOT NULL
                        CHECK (status IN ('present', 'absent', 'late', 'excused')),
    remarks             VARCHAR(255),
    marked_by           INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (student_id, course_id, attendance_date)
);

CREATE INDEX IF NOT EXISTS idx_attendance_student_course ON attendance(student_id, course_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(attendance_date DESC);

-- ------------------------------------------------------------------------------
-- 8. ASSIGNMENTS & SUBMISSIONS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS assignments (
    id              SERIAL PRIMARY KEY,
    course_id       INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title           VARCHAR(200) NOT NULL,
    description     TEXT NOT NULL,
    due_date        TIMESTAMPTZ NOT NULL,
    max_score       INTEGER NOT NULL DEFAULT 100 CHECK (max_score > 0),
    attachment_url  TEXT,
    created_by      INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assignments_course_id ON assignments(course_id);
CREATE INDEX IF NOT EXISTS idx_assignments_due_date ON assignments(due_date);

CREATE TRIGGER trg_assignments_updated_at
BEFORE UPDATE ON assignments
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS assignment_submissions (
    id              SERIAL PRIMARY KEY,
    assignment_id   INTEGER NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    student_id      INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    submission_text TEXT,
    file_url        TEXT,
    score           NUMERIC(5,2) CHECK (score IS NULL OR score >= 0),
    feedback        TEXT,
    status          VARCHAR(20) NOT NULL DEFAULT 'submitted'
                    CHECK (status IN ('submitted', 'graded', 'resubmit')),
    submitted_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    graded_at       TIMESTAMPTZ,
    graded_by       INTEGER REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE (assignment_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_submissions_assignment ON assignment_submissions(assignment_id);
CREATE INDEX IF NOT EXISTS idx_submissions_student ON assignment_submissions(student_id);

-- ------------------------------------------------------------------------------
-- 9. LEARNING RESOURCES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS resources (
    id              SERIAL PRIMARY KEY,
    course_id       INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title           VARCHAR(200) NOT NULL,
    description     TEXT,
    resource_type   VARCHAR(40) NOT NULL DEFAULT 'document'
                    CHECK (resource_type IN ('pdf', 'document', 'slides', 'video_link', 'dataset', 'other')),
    file_url        TEXT,
    external_url    TEXT,
    uploaded_by     INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_resources_course_id ON resources(course_id);

-- ------------------------------------------------------------------------------
-- 10. ANNOUNCEMENTS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS announcements (
    id              SERIAL PRIMARY KEY,
    title           VARCHAR(220) NOT NULL,
    summary         VARCHAR(360) NOT NULL,
    content         TEXT NOT NULL,
    category        VARCHAR(50) NOT NULL DEFAULT 'General'
                    CHECK (category IN ('Academic', 'Admissions', 'Placement', 'General', 'Exam')),
    is_pinned       BOOLEAN NOT NULL DEFAULT FALSE,
    is_published    BOOLEAN NOT NULL DEFAULT TRUE,
    published_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at      TIMESTAMPTZ,
    created_by      INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_announcements_published ON announcements(is_published, published_at DESC);

CREATE TRIGGER trg_announcements_updated_at
BEFORE UPDATE ON announcements
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ------------------------------------------------------------------------------
-- 11. EVENTS & ACTIVITIES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS events (
    id              SERIAL PRIMARY KEY,
    slug            VARCHAR(180) NOT NULL UNIQUE,
    title           VARCHAR(220) NOT NULL,
    event_type      VARCHAR(60) NOT NULL DEFAULT 'Workshop'
                    CHECK (event_type IN ('Workshop', 'Seminar', 'Competition', 'Placement Drive', 'Student Activity', 'Institute Event')),
    description     TEXT NOT NULL,
    event_date      TIMESTAMPTZ NOT NULL,
    end_date        TIMESTAMPTZ,
    location        VARCHAR(200) NOT NULL,
    image_url       TEXT,
    is_featured     BOOLEAN NOT NULL DEFAULT FALSE,
    is_published    BOOLEAN NOT NULL DEFAULT TRUE,
    created_by      INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date DESC);
CREATE INDEX IF NOT EXISTS idx_events_type ON events(event_type);

CREATE TRIGGER trg_events_updated_at
BEFORE UPDATE ON events
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ------------------------------------------------------------------------------
-- 12. TESTIMONIALS & SUCCESS STORIES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS testimonials (
    id                  SERIAL PRIMARY KEY,
    person_name         VARCHAR(150) NOT NULL,
    role_or_batch       VARCHAR(150) NOT NULL,
    company_or_outcome  VARCHAR(180),
    quote               TEXT NOT NULL,
    rating              INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
    avatar_url          TEXT,
    course_id           INTEGER REFERENCES courses(id) ON DELETE SET NULL,
    is_verified         BOOLEAN NOT NULL DEFAULT FALSE,
    is_published        BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_testimonials_published ON testimonials(is_published);

-- ------------------------------------------------------------------------------
-- 13. PLACEMENTS & CAREER OPPORTUNITIES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS placements (
    id                      SERIAL PRIMARY KEY,
    title                   VARCHAR(180) NOT NULL,
    company_name            VARCHAR(180) NOT NULL,
    opportunity_type        VARCHAR(40) NOT NULL DEFAULT 'Full-Time'
                            CHECK (opportunity_type IN ('Full-Time', 'Internship', 'Apprenticeship')),
    location                VARCHAR(150) NOT NULL,
    package_or_stipend      VARCHAR(120),
    eligibility             TEXT NOT NULL,
    description             TEXT NOT NULL,
    skills_required         TEXT[] NOT NULL DEFAULT '{}',
    application_deadline    DATE,
    apply_url               TEXT,
    course_id               INTEGER REFERENCES courses(id) ON DELETE SET NULL,
    is_verified             BOOLEAN NOT NULL DEFAULT FALSE,
    status                  VARCHAR(30) NOT NULL DEFAULT 'open'
                            CHECK (status IN ('open', 'closed', 'draft')),
    created_by              INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_placements_status ON placements(status);
CREATE INDEX IF NOT EXISTS idx_placements_course_id ON placements(course_id);

CREATE TRIGGER trg_placements_updated_at
BEFORE UPDATE ON placements
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS placement_applications (
    id              SERIAL PRIMARY KEY,
    placement_id    INTEGER NOT NULL REFERENCES placements(id) ON DELETE CASCADE,
    student_id      INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    cover_note      TEXT,
    resume_url      TEXT,
    status          VARCHAR(30) NOT NULL DEFAULT 'applied'
                    CHECK (status IN ('applied', 'shortlisted', 'selected', 'rejected')),
    applied_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (placement_id, student_id)
);

-- ------------------------------------------------------------------------------
-- 14. CERTIFICATES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS certificates (
    id                  SERIAL PRIMARY KEY,
    certificate_code    VARCHAR(60) NOT NULL UNIQUE,
    student_id          INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    course_id           INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    issue_date          DATE NOT NULL DEFAULT CURRENT_DATE,
    grade               VARCHAR(30) NOT NULL,
    remarks             TEXT,
    file_url            TEXT,
    issued_by           INTEGER REFERENCES users(id) ON DELETE SET NULL,
    status              VARCHAR(20) NOT NULL DEFAULT 'issued'
                        CHECK (status IN ('issued', 'revoked')),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (student_id, course_id)
);

CREATE INDEX IF NOT EXISTS idx_certificates_student ON certificates(student_id);

-- ------------------------------------------------------------------------------
-- 15. CONTACT MESSAGES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contact_messages (
    id              SERIAL PRIMARY KEY,
    full_name       VARCHAR(150) NOT NULL,
    email           VARCHAR(180) NOT NULL,
    phone           VARCHAR(25),
    subject         VARCHAR(220) NOT NULL,
    message         TEXT NOT NULL,
    inquiry_type    VARCHAR(60) NOT NULL DEFAULT 'General'
                    CHECK (inquiry_type IN ('General', 'Admissions', 'Placements', 'Corporate Partnership', 'Support')),
    status          VARCHAR(30) NOT NULL DEFAULT 'new'
                    CHECK (status IN ('new', 'in_progress', 'resolved')),
    admin_notes     TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status);

CREATE TRIGGER trg_contact_messages_updated_at
BEFORE UPDATE ON contact_messages
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ------------------------------------------------------------------------------
-- 16. GALLERY IMAGES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS gallery_images (
    id              SERIAL PRIMARY KEY,
    title           VARCHAR(180) NOT NULL,
    caption         TEXT,
    category        VARCHAR(60) NOT NULL DEFAULT 'Campus'
                    CHECK (category IN ('Campus', 'Training Labs', 'Workshops', 'Events', 'Placements')),
    image_url       TEXT NOT NULL,
    is_published    BOOLEAN NOT NULL DEFAULT TRUE,
    uploaded_by     INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gallery_category ON gallery_images(category);

-- ------------------------------------------------------------------------------
-- 17. EDITABLE INSTITUTIONAL SITE CONTENT (CMS)
-- Allows Admin to replace placeholder details with verified institutional data.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS site_content (
    id              SERIAL PRIMARY KEY,
    section_key     VARCHAR(80) NOT NULL UNIQUE,
    title           VARCHAR(200) NOT NULL,
    content         JSONB NOT NULL,
    is_verified     BOOLEAN NOT NULL DEFAULT FALSE,
    updated_by      INTEGER REFERENCES users(id) ON DELETE SET NULL,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_site_content_updated_at
BEFORE UPDATE ON site_content
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
