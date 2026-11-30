# System & Database Architecture

## Overview
The Sun Foundation – World Class Skill Centre (WCSC) platform separates presentation (React SPA) from business logic and persistence (Express.js REST API + PostgreSQL).

## Role-Based Access Control (RBAC)
Four roles are enforced via JWT middleware (`backend/middleware/auth.js`) and React `ProtectedRoute`:
1. **`super_admin`**: Full administrative access plus user creation, role assignment, and account activation/deactivation (`/api/admin/users`).
2. **`admin`**: Manages admission applications, students, enrollments, courses, faculty, announcements, events, gallery uploads, testimonials, placements, certificates, contact enquiries, CSV exports, and CMS `site_content`.
3. **`trainer`**: Views analytics, marks student attendance, creates assignments, grades student submissions, uploads/removes learning resources, and posts announcements.
4. **`student`**: Accesses the Student Portal (`/student`), submits coursework, views attendance/timetables/grades/certificates, updates own profile, and applies for placement opportunities.

## Normalized PostgreSQL Schema (`database/schema.sql`)
Core tables and relationships:
- `users` (`1:1` with `students`, `1:1` optional with `faculty`)
- `faculty` (`1:N` with `courses`)
- `courses` (`1:N` with `enrollments`, `assignments`, `resources`, `attendance`, `certificates`, `placements`, `applications`)
- `students` (`1:N` with `enrollments`, `attendance`, `assignment_submissions`, `placement_applications`, `certificates`)
- `assignments` (`1:N` with `assignment_submissions`)
- `placements` (`1:N` with `placement_applications`)
- `announcements`, `events`, `testimonials`, `contact_messages`, `gallery_images`, `site_content`

All dynamic values use parameterized `$1, $2, ...` queries via `pg` to prevent SQL injection.
