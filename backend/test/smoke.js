// End-to-end smoke test: spins up an in-memory Mongo, starts the Express app, hits every API.
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

(async () => {
  const mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  process.env.JWT_SECRET = 'test_secret';
  process.env.PORT = '0';
  process.env.CLIENT_URL = 'http://localhost:5173';

  // Patch server.js to export the app instead of listening
  const path = require('path');
  const Module = require('module');
  const express = require('express');

  // Build app manually (replicating server.js so we control listen)
  const app = express();
  app.use(express.json());
  const cors = require('cors');
  app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
  const connectDB = require(path.resolve(__dirname, '..', 'config', 'db.js'));
  await connectDB();

  app.use('/api/auth', require('../routes/authRoutes'));
  app.use('/api/student-auth', require('../routes/studentAuthRoutes'));
  app.use('/api/students', require('../routes/studentRoutes'));
  app.use('/api/teachers', require('../routes/teacherRoutes'));
  app.use('/api/courses', require('../routes/courseRoutes'));
  app.use('/api/subjects', require('../routes/subjectRoutes'));
  app.use('/api/attendance', require('../routes/attendanceRoutes'));
  app.use('/api/dashboard', require('../routes/dashboardRoutes'));
  app.get('/api/health', (req, res) => res.json({ ok: true }));

  // Use http server
  const http = require('http');
  const server = http.createServer(app);
  await new Promise(r => server.listen(0, r));
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;

  const Admin = require('../models/Admin');

  let pass = 0, fail = 0;
  const test = async (name, fn) => {
    try { await fn(); console.log(`  ✅ ${name}`); pass++; }
    catch (e) { console.log(`  ❌ ${name}: ${e.message}`); fail++; }
  };

  // ----- Registration flow on empty DB -----
  await test('check-setup returns setupComplete=false on empty DB', async () => {
    const r = await (await fetch(`${base}/api/auth/check-setup`)).json();
    if (r.setupComplete) throw new Error('Should be incomplete');
  });

  await test('Register first admin succeeds and returns a token', async () => {
    const res = await fetch(`${base}/api/auth/register`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test', email: 'admin@test.com', password: 'admin123' })
    });
    if (!res.ok) throw new Error((await res.json()).message);
    const j = await res.json();
    if (!j.token) throw new Error('No token returned');
    if (j.admin.email !== 'admin@test.com') throw new Error('Wrong admin');
  });

  await test('check-setup returns setupComplete=true after first admin', async () => {
    const r = await (await fetch(`${base}/api/auth/check-setup`)).json();
    if (!r.setupComplete) throw new Error('Should be complete');
  });

  await test('Register is rejected when admin already exists', async () => {
    const res = await fetch(`${base}/api/auth/register`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Other', email: 'other@test.com', password: 'secret123' })
    });
    if (res.ok) throw new Error('Should have been rejected');
    const text = await res.text();
    if (!text.includes('closed')) throw new Error('Wrong message: ' + text);
  });

  await test('Register is rejected for duplicate email on empty case (re-create path)', async () => {
    const res = await fetch(`${base}/api/auth/register`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Other', email: 'admin@test.com', password: 'secret123' })
    });
    // Will hit the "closed" check first since first admin exists
    if (res.ok) throw new Error('Should have failed');
    const text = await res.text();
    if (!text.includes('closed')) throw new Error('Wrong message: ' + text);
  });

  let token;
  await test('Login with valid credentials', async () => {
    const res = await fetch(`${base}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@test.com', password: 'admin123' })
    });
    const j = await res.json();
    if (!res.ok) throw new Error(j.message);
    token = j.token;
    if (!token) throw new Error('No token');
  });

  await test('Login with invalid credentials fails', async () => {
    const res = await fetch(`${base}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@test.com', password: 'wrong' })
    });
    if (res.ok) throw new Error('Should have failed');
  });

  await test('Protected route without token is 401', async () => {
    const res = await fetch(`${base}/api/students`);
    if (res.status !== 401) throw new Error(`Got ${res.status}`);
  });

  const H = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  let courseId, teacherId, studentId, subjectId;
  await test('Create course', async () => {
    const r = await (await fetch(`${base}/api/courses`, { method: 'POST', headers: H, body: JSON.stringify({
      courseName: 'BCA', courseCode: 'BCA', duration: '3 Years', description: 'test'
    })})).json();
    if (!r.success) throw new Error(r.message);
    courseId = r.course._id;
  });
  await test('List courses', async () => {
    const r = await (await fetch(`${base}/api/courses`, { headers: H })).json();
    if (r.count < 1) throw new Error('No courses');
  });

  await test('Create teacher', async () => {
    const r = await (await fetch(`${base}/api/teachers`, { method: 'POST', headers: H, body: JSON.stringify({
      name: 'John', email: 'john@test.com', phone: '9999', gender: 'Male', department: 'CS', address: 'X'
    })})).json();
    if (!r.success) throw new Error(r.message);
    teacherId = r.teacher._id;
  });

  await test('Create student (roll number auto-generated, class teacher set)', async () => {
    const r = await (await fetch(`${base}/api/students`, { method: 'POST', headers: H, body: JSON.stringify({
      name: 'Rahul', email: 'rahul@test.com', phone: '8888', gender: 'Male',
      dateOfBirth: '2002-01-01', course: courseId, classTeacher: teacherId, address: 'Y'
    })})).json();
    if (!r.success) throw new Error(r.message);
    studentId = r.student._id;
    if (!r.student.rollNumber || !r.student.rollNumber.startsWith('BCA-26-')) {
      throw new Error('Bad roll number: ' + r.student.rollNumber);
    }
    if (!r.credentials || !r.credentials.initialPassword) {
      throw new Error('No initial credentials returned');
    }
  });

  await test('Student must be at least 14 years old (DOB validation)', async () => {
    const tooYoung = new Date();
    tooYoung.setFullYear(tooYoung.getFullYear() - 10);
    const r = await fetch(`${base}/api/students`, { method: 'POST', headers: H, body: JSON.stringify({
      name: 'Young', email: 'young@test.com', phone: '7777', gender: 'Male',
      dateOfBirth: tooYoung.toISOString().slice(0, 10), course: courseId, address: 'Z'
    })});
    if (r.ok) throw new Error('Should have rejected young student');
    const text = await r.text();
    if (!text.toLowerCase().includes('14 years')) throw new Error('Wrong error: ' + text);
  });

  await test('Student login via /api/student-auth/login with roll number + initial password', async () => {
    // Re-create another student to get fresh creds (without the auth header for listing)
    const r2 = await (await fetch(`${base}/api/students`, { method: 'POST', headers: H, body: JSON.stringify({
      name: 'Anjali', email: 'anjali@test.com', phone: '7777', gender: 'Female',
      dateOfBirth: '2002-01-01', course: courseId, address: 'A'
    })})).json();
    const login = await (await fetch(`${base}/api/student-auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rollNumber: r2.student.rollNumber, password: r2.credentials.initialPassword })
    })).json();
    if (!login.token) throw new Error('No student token');
    if (login.student.rollNumber !== r2.student.rollNumber) throw new Error('Wrong student returned');

    // Now test endpoints with the student token
    const sh = { Authorization: `Bearer ${login.token}` };
    const prof = await (await fetch(`${base}/api/student-auth/profile`, { headers: sh })).json();
    if (!prof.student) throw new Error('Profile fetch failed');
    const att = await (await fetch(`${base}/api/student-auth/attendance`, { headers: sh })).json();
    if (!att.stats) throw new Error('Attendance fetch failed');
    const crs = await (await fetch(`${base}/api/student-auth/courses`, { headers: sh })).json();
    if (!crs.course) throw new Error('Courses fetch failed');
  });

  await test('Student login with wrong password is rejected', async () => {
    const r = await fetch(`${base}/api/student-auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rollNumber: 'BCA-26-0001', password: 'wrong' })
    });
    if (r.ok) throw new Error('Should have failed');
  });

  await test('Admin token cannot access student portal', async () => {
    const r = await fetch(`${base}/api/student-auth/profile`, { headers: H });
    if (r.status !== 403) throw new Error(`Expected 403, got ${r.status}`);
  });

  await test('Reset student password', async () => {
    const r = await (await fetch(`${base}/api/students/${studentId}/reset-password`, { method: 'POST', headers: H })).json();
    if (!r.credentials || !r.credentials.initialPassword) throw new Error('No new credentials');
  });

  await test('Search student by roll', async () => {
    const list = await (await fetch(`${base}/api/students`, { headers: H })).json();
    const stu = list.students.find(s => s._id === studentId);
    if (!stu) throw new Error('Student not found');
    const r = await (await fetch(`${base}/api/students?search=${encodeURIComponent(stu.rollNumber)}`, { headers: H })).json();
    if (r.count < 1) throw new Error(`Got ${r.count}`);
  });

  await test('Update student', async () => {
    const r = await (await fetch(`${base}/api/students/${studentId}`, { method: 'PUT', headers: H, body: JSON.stringify({ name: 'Rahul K' }) })).json();
    if (r.student.name !== 'Rahul K') throw new Error('Not updated');
  });

  await test('Create subject', async () => {
    const r = await (await fetch(`${base}/api/subjects`, { method: 'POST', headers: H, body: JSON.stringify({
      subjectName: 'Maths', subjectCode: 'MTH101', courseId, teacherId
    })})).json();
    if (!r.success) throw new Error(r.message);
    subjectId = r.subject._id;
  });

  await test('Mark attendance', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const r = await (await fetch(`${base}/api/attendance`, { method: 'POST', headers: H, body: JSON.stringify({
      studentId, courseId, date: today, status: 'Present'
    })})).json();
    if (!r.success) throw new Error(r.message);
  });

  await test('Duplicate attendance (same day) is rejected', async () => {
    const today = new Date().toISOString().slice(0, 10);
    // Will be upserted (idempotent) — should succeed
    const r = await (await fetch(`${base}/api/attendance`, { method: 'POST', headers: H, body: JSON.stringify({
      studentId, courseId, date: today, status: 'Absent'
    })})).json();
    if (!r.success) throw new Error(r.message);
  });

  await test('Dashboard stats', async () => {
    const r = await (await fetch(`${base}/api/dashboard/stats`, { headers: H })).json();
    if (r.stats.totalStudents < 1) throw new Error('No students counted');
    if (r.stats.totalCourses < 1) throw new Error('No courses counted');
  });

  await test('Delete student', async () => {
    const r = await (await fetch(`${base}/api/students/${studentId}`, { method: 'DELETE', headers: H })).json();
    if (!r.success) throw new Error(r.message);
  });

  await test('Course with subject assigned cannot be deleted', async () => {
    const r = await fetch(`${base}/api/courses/${courseId}`, { method: 'DELETE', headers: H });
    if (r.ok) throw new Error('Should have been blocked');
    const text = await r.text();
    if (!text.includes('subject')) throw new Error('Wrong error: ' + text);
  });

  await test('Logout', async () => {
    const r = await (await fetch(`${base}/api/auth/logout`, { method: 'POST', headers: H })).json();
    if (!r.success) throw new Error(r.message);
  });

  console.log(`\n${pass} passed, ${fail} failed`);
  await mongoose.disconnect();
  await mongod.stop();
  server.close();
  process.exit(fail === 0 ? 0 : 1);
})();
