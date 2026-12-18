const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const asyncHandler = require('../utils/asyncHandler');

const generateStudentToken = (id) => {
  return jwt.sign({ id, role: 'student' }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

// POST /api/student-auth/login  { rollNumber, password }
exports.login = asyncHandler(async (req, res) => {
  const { rollNumber, password } = req.body;
  if (!rollNumber || !password) {
    res.status(400);
    throw new Error('Roll number and password are required');
  }

  const student = await Student.findOne({ rollNumber }).select('+password');
  if (!student || !student.isActive) {
    res.status(401);
    throw new Error('Invalid credentials');
  }
  if (!(await student.comparePassword(password))) {
    res.status(401);
    throw new Error('Invalid credentials');
  }

  const populated = await Student.findById(student._id)
    .populate('course', 'courseName courseCode duration')
    .populate('classTeacher', 'name email department phone');

  res.json({
    success: true,
    message: 'Login successful',
    token: generateStudentToken(student._id),
    student: {
      id: populated._id,
      name: populated.name,
      email: populated.email,
      rollNumber: populated.rollNumber,
      phone: populated.phone,
      gender: populated.gender,
      dateOfBirth: populated.dateOfBirth,
      address: populated.address,
      course: populated.course,
      classTeacher: populated.classTeacher
    }
  });
});

// POST /api/student-auth/logout
exports.logout = asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Logged out' });
});

// GET /api/student-auth/profile
exports.getProfile = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.student._id)
    .populate('course', 'courseName courseCode duration description')
    .populate('classTeacher', 'name email department phone');
  res.json({
    success: true,
    student: {
      id: student._id,
      name: student.name,
      email: student.email,
      rollNumber: student.rollNumber,
      phone: student.phone,
      gender: student.gender,
      dateOfBirth: student.dateOfBirth,
      address: student.address,
      course: student.course,
      classTeacher: student.classTeacher,
      createdAt: student.createdAt
    }
  });
});

// GET /api/student-auth/attendance  — current student's attendance
exports.getMyAttendance = asyncHandler(async (req, res) => {
  const Attendance = require('../models/Attendance');
  const records = await Attendance.find({ studentId: req.student._id })
    .populate('courseId', 'courseName courseCode')
    .sort({ date: -1 });
  const total = records.length;
  const present = records.filter(r => r.status === 'Present').length;
  const absent = records.filter(r => r.status === 'Absent').length;
  res.json({
    success: true,
    stats: { total, present, absent, percent: total ? Math.round((present / total) * 100) : 0 },
    records
  });
});

// GET /api/student-auth/courses  — current student's course + subjects + teachers
exports.getMyCourses = asyncHandler(async (req, res) => {
  const Subject = require('../models/Subject');
  const student = await Student.findById(req.student._id).populate('course');
  if (!student) { res.status(404); throw new Error('Student not found'); }

  const subjects = await Subject.find({ courseId: student.course._id })
    .populate('teacherId', 'name email department phone')
    .sort({ subjectName: 1 });

  res.json({
    success: true,
    course: student.course,
    subjects
  });
});
