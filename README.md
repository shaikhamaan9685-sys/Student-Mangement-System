# Student Management System (SMS)

A full-stack web application for managing students, teachers, courses, subjects, and attendance at an educational institute. Built exactly to the spec in **SMS-FRD.pdf**.

## 🧱 Tech Stack

**Backend**
- Node.js + Express.js
- MongoDB + Mongoose
- JWT authentication + bcryptjs

**Frontend**
- React 18 + Vite
- React Router v6
- Axios + React Hot Toast
- Tailwind CSS

## 📁 Project Structure

```
sms-app/
├── backend/        # Express API (port 5000)
│   ├── config/     # DB connection
│   ├── models/     # Mongoose schemas (Admin, Student, Teacher, Course, Subject, Attendance)
│   ├── controllers/
│   ├── routes/
│   ├── middleware/ # JWT protect, error handler
│   ├── utils/      # asyncHandler, seed script
│   └── server.js
└── frontend/       # React SPA (port 5173)
    └── src/
        ├── api/        # Axios client
        ├── context/    # AuthContext
        ├── components/ # Layout, ProtectedRoute
        └── pages/      # Login, Dashboard, all CRUD pages, attendance
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- MongoDB running locally (`mongodb://127.0.0.1:27017`)

### 1. Backend

```bash
cd backend
npm install
npm run seed     # creates demo admin + sample data
npm run dev      # starts API on http://localhost:5000
```

**Demo admin login**
- Email: `admin@sms.com`
- Password: `admin123`

### 2. Frontend

```bash
cd frontend
npm install
npm run dev      # starts UI on http://localhost:5173
```

Visit `http://localhost:5173` and log in.

## ✨ Features

- ✅ Admin authentication (JWT) with protected routes
- ✅ **First-admin self-registration** (subsequent registration locked down)
- ✅ Dashboard with stats and recent students
- ✅ Student management (CRUD + search by name/email/roll)
- ✅ Teacher management (CRUD + search)
- ✅ Course management (with delete-safety check for assigned students/subjects)
- ✅ Subject management (linked to course + teacher)
- ✅ Mark attendance by course + date, bulk save
- ✅ View/filter/update/delete attendance records
- ✅ Form validation, unique fields, duplicate-attendance prevention
- ✅ Responsive UI with Tailwind CSS

## 📡 API Endpoints (30+)

- `POST /api/auth/register` — create the first admin (closed once one exists)
- `GET  /api/auth/check-setup` — check if registration is open
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/profile`
- `GET/POST /api/students`, `GET/PUT/DELETE /api/students/:id`
- `GET/POST /api/teachers`, `GET/PUT/DELETE /api/teachers/:id`
- `GET/POST /api/courses`, `GET/PUT/DELETE /api/courses/:id`
- `GET/POST /api/subjects`, `GET/PUT/DELETE /api/subjects/:id`
- `GET/POST /api/attendance`, `GET/PUT/DELETE /api/attendance/:id`
- `GET /api/dashboard/stats`

## 🔐 Registration

When the database has no admin yet, anyone can visit `/register` and create the first admin account.
As soon as one admin exists, registration is permanently closed — the `/register` page will show a "Registration Closed" screen, and `POST /api/auth/register` returns `403`.

If you also ran the seed script (`npm run seed`), the default admin is `admin@sms.com` / `admin123` and registration will be locked.

## 🗃️ Database

6 MongoDB collections: `admins`, `students`, `teachers`, `courses`, `subjects`, `attendances`.
Indexes on unique fields (email, rollNumber, courseCode, subjectCode) and on `(studentId, date)` for attendance.

## 📝 Notes

- This implementation strictly follows the FRD — no student/teacher login, no marks/fees, no AI (those are explicitly out of scope).
- The `npm run seed` script populates a useful demo dataset: 3 courses, 3 teachers, 8 subjects, 6 students, and randomized attendance for today.
- All API routes (except `/api/auth/login`) require a valid JWT in the `Authorization: Bearer <token>` header.
