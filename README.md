Lead Management System (MongoDB + Node.js + Next.js)

Overview
- Backend: Node.js + Express + Mongoose (connects to local MongoDB)
- Frontend: Next.js (simple pages to create/list/view leads)
- Seed users endpoint provided to create sample users.

Prerequisites
- Node.js
- npm
- Local MongoDB running at mongodb://127.0.0.1:27017

Quick start (backend)
1. cd backend
2. npm install
3. Start MongoDB locally (e.g., `mongod --dbpath /data/db`)
4. npm run dev
5. Seed users: POST http://localhost:4000/api/users/seed

Quick start (frontend)
1. cd frontend
2. npm install
3. NEXT_PUBLIC_BACKEND=http://localhost:4000 npm run dev
4. Open http://localhost:3000

APIs
- POST /api/leads
- GET /api/leads
- PUT /api/leads/:id/status
- GET /api/leads/:id/timeline
- POST /api/leads/check-duplicate
- GET /api/users
- POST /api/users/seed

Notes
- The backend uses simple aggregation to pick the user with the least assigned leads.
- Transactions are not used (requires replica set). For production use, consider transactions or a worker that assigns in a safe way.
