# REST API Reference

Base URL: `/api`

## Health & SEO
- `GET /api/health` — Database & service health check
- `GET /sitemap.xml` — Dynamically generated XML sitemap including active courses

## Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new `student` account
- `POST /api/auth/login` — Sign in and obtain JWT Bearer token
- `GET /api/auth/me` — Get current authenticated user profile
- `PUT /api/auth/profile` — Update own profile & optional avatar upload
- `PUT /api/auth/password` — Change password

## Public & CMS (`/api/public`)
- `GET /api/public/home` — Aggregated home page payload
- `GET /api/public/search?q=...` — Global search across courses, faculty, events, announcements, placements
- `GET /api/public/site-content` — Fetch editable CMS sections
- `PUT /api/public/site-content/:sectionKey` *(Admin / Super Admin)* — Update CMS JSONB content & `is_verified`

## Courses (`/api/courses`)
- `GET /api/courses` — List/filter/paginate courses
- `GET /api/courses/:slugOrId` — Course detail with trainer profile
- `POST /api/courses` *(Admin / Super Admin)* — Create course (supports multipart image upload)
- `PUT /api/courses/:id` *(Admin / Super Admin)* — Update or verify course
- `DELETE /api/courses/:id` *(Admin / Super Admin)* — Delete course

## Admissions (`/api/admissions`)
- `POST /api/admissions/apply` — Submit admission application & receive reference code
- `GET /api/admissions/track?referenceCode=...&email=...` — Public status tracking
- `GET /api/admissions` *(Admin / Super Admin)* — Filter & paginate applications
- `GET /api/admissions/export` *(Admin / Super Admin)* — Download CSV export
- `PATCH /api/admissions/:id/status` *(Admin / Super Admin)* — Approve/reject/waitlist application

## Student Portal (`/api/student`) *(Role: `student`)*
- `GET /api/student/dashboard` — Profile, enrollments, attendance, assignments, resources, certificates, placements
- `POST /api/student/assignments/:assignmentId/submit` — Submit text & file upload
- `POST /api/student/placements/:placementId/apply` — Apply to open placement

## Administration (`/api/admin`) *(Roles: `super_admin`, `admin`, `trainer`)*
- `GET /api/admin/analytics` — Real SQL aggregate analytics
- `GET/POST/PUT /api/admin/students`, `GET /api/admin/students/export`, `POST /api/admin/enrollments`
- `GET/POST /api/admin/attendance`
- `GET/POST /api/admin/assignments`, `PATCH /api/admin/submissions/:submissionId/grade`
- `GET/POST/DELETE /api/admin/resources`
- `GET/POST /api/admin/certificates`
- `GET/POST/PATCH /api/admin/users` *(Super Admin only)*

## Community & Operations (`/api/community`)
- `/api/community/faculty` (GET public; POST/PUT/DELETE Admin)
- `/api/community/announcements` (GET public; POST Trainer/Admin; PUT/DELETE Admin)
- `/api/community/events` (GET public; POST/DELETE Admin)
- `/api/community/gallery` (GET public; POST/DELETE Admin with image upload)
- `/api/community/testimonials` (GET public; POST/DELETE Admin)
- `/api/community/placements` (GET public; POST/PUT/DELETE Admin)
- `/api/community/contact` (POST public; GET/PATCH Admin)
