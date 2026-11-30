# Sun Foundation – World Class Skill Centre (WCSC)

A complete, production-ready educational institution website, student portal, and role-based administrative platform built for **Sun Foundation – World Class Skill Centre (WCSC)** in India.

> **Data Integrity & Placeholder Policy:** No official institutional statistics, certifications, government affiliations, addresses, or placement claims have been fabricated. All sample courses, faculty profiles, contact details, and placement metrics are marked `is_verified = FALSE` in PostgreSQL and display clear **"Editable Sample / Pending Verification"** indicators until verified and updated by an authorized administrator via the Admin Dashboard CMS.

---

## Technology Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, React Router v7, Lucide Icons
- **Backend:** Node.js, Express.js REST API, `helmet`, `cors`, `express-rate-limit`, `express-validator`, `bcryptjs`, `jsonwebtoken`, `multer`
- **Database:** PostgreSQL (`pg` parameterized queries, normalized relational schema with foreign keys, indexes, check constraints, and `updated_at` triggers)

---

## Project Structure

```text
sun-foundation/
├── frontend/
│   ├── public/
│   │   ├── images/                # Campus & lab editorial imagery
│   │   └── robots.txt             # Search engine crawler configuration
│   ├── src/
│   │   ├── components/            # Navbar, Footer, ProtectedRoute, UI primitives
│   │   ├── context/               # AuthContext, ToastContext, SiteContentContext
│   │   ├── hooks/                 # SEO document metadata hook
│   │   ├── layouts/               # PublicLayout
│   │   ├── pages/                 # Public pages, Student Portal & Admin Dashboard
│   │   ├── services/              # Fetch API wrapper with JWT & file upload support
│   │   └── styles/                # Tailwind v4 design tokens & global CSS
│   ├── index.html
│   └── vite.config.js
├── backend/
│   ├── config/                    # Environment config & PostgreSQL pool
│   ├── controllers/               # Auth, Public/CMS, Courses, Admissions, Student, Admin, Community
│   ├── middleware/                # JWT auth, RBAC authorize, validation, error handler, multer uploads
│   ├── routes/                    # Modular REST API route definitions
│   ├── scripts/                   # Database schema + seed initializer (initDb.js)
│   ├── tests/                     # Node test + Supertest API integration tests
│   ├── utils/                     # CSV formula-safe exporter, slugify, pagination
│   ├── app.js
│   └── server.js
├── database/
│   ├── schema.sql                 # Normalized PostgreSQL DDL (19 tables + triggers + indexes)
│   └── seed.sql                   # Sample editable institutional & academic seed data
├── uploads/                       # Uploaded images, study resources & assignment submissions
├── documentation/
│   ├── ARCHITECTURE.md
│   ├── API.md
│   └── DEPLOYMENT.md
└── .env.example
```

---

## Quick Start (Local Development)

### 1. Prerequisites
- **Node.js** `>= 20.0.0`
- **PostgreSQL** `>= 15`

### 2. Configure Environment Variables
Copy `.env.example` to `backend/.env` and update your PostgreSQL credentials and `JWT_SECRET`:
```bash
cp .env.example backend/.env
```

### 3. Initialize Database Schema & Sample Seed Data
Ensure PostgreSQL is running and create the database `sun_foundation_wcsc` (or match `DB_NAME` in `backend/.env`), then run:
```bash
cd backend
npm install
npm run db:init -- --seed
```

### 4. Start Backend & Frontend Servers
Terminal 1 (Backend API on port `5000`):
```bash
cd backend
npm run dev
```

Terminal 2 (Frontend Vite Dev Server on port `5173`):
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Seeded Demo Accounts (Local Testing Only)

Change or remove these accounts before deploying to production:

| Role | Email | Password | Portal Access |
| --- | --- | --- | --- |
| **Super Admin** | `superadmin@wcsc-demo.org` | `SuperAdmin@123` | Full system + User/RBAC management |
| **Administrator** | `admin@wcsc-demo.org` | `Admin@1234` | Admissions, Students, Courses, CMS, Exports |
| **Trainer** | `trainer@wcsc-demo.org` | `Trainer@1234` | Attendance, Assignments, Grading, Resources |
| **Student** | `student@wcsc-demo.org` | `Student@1234` | Student Portal (Courses, Attendance, Submissions, Certificates) |

---

## Running Tests & Production Build

- **Backend Integration Tests** (requires reachable PostgreSQL configured via `DB_*` / `DATABASE_URL`):
  ```bash
  cd backend
  npm test
  ```
- **Frontend Production Build:**
  ```bash
  cd frontend
  npm run build
  ```

See [documentation/ARCHITECTURE.md](documentation/ARCHITECTURE.md), [documentation/API.md](documentation/API.md), and [documentation/DEPLOYMENT.md](documentation/DEPLOYMENT.md) for detailed technical reference.
