# Production Deployment Guide

## 1. Environment Hardening
1. Create `backend/.env` from `.env.example` with `NODE_ENV=production`.
2. Generate a strong random 64-character `JWT_SECRET` (e.g., `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
3. Configure managed PostgreSQL credentials (`DATABASE_URL` or `DB_*`) with `DB_SSL=true` when required by your cloud provider.
4. Set `FRONTEND_URL` to your exact HTTPS production domain so CORS and `sitemap.xml` URLs resolve accurately.
5. **Crucial:** Rotate or remove the seeded demo accounts (`*@wcsc-demo.org`) before opening the site publicly, and verify all institutional content in **Admin Dashboard → Website Content (CMS)** and **Courses**.

## 2. Database Setup
Run schema initialization on your production PostgreSQL instance:
```bash
cd backend
npm ci --omit=dev
node scripts/initDb.js
```
*(Omit `--seed` if starting with clean production data, or run `--seed` and update/verify records via the Admin Dashboard.)*

## 3. Build Frontend
```bash
cd frontend
npm ci
VITE_API_URL=https://api.your-domain.org/api npm run build
```
Serve `frontend/dist/` via Nginx, Caddy, Cloudflare Pages, or Vercel, and run `backend/server.js` behind PM2 or systemd on Node.js 20+.

## 4. Persistent Uploads Storage
Mount a persistent volume for `sun-foundation/uploads` (or configure `UPLOAD_DIR`) so uploaded gallery photos, course covers, learning resources, and student assignment files persist across container restarts.
