const Student = require('../models/Student');
const Course = require('../models/Course');
const Teacher = require('../models/Teacher');
const asyncHandler = require('../utils/asyncHandler');
const { generateRollNumber, generateInitialPassword } = require('../utils/generators');

// GET /api/students?search=
exports.getStudents = asyncHandler(async (req, res) => {
  const { search, course, classTeacher } = req.query;
  let query = {};

  if (search) {
    const regex = new RegExp(search, 'i'); 
    query.$or = [
      { name: regex },
      { email: regex },
      { rollNumber: regex }
    ];
  }
  if (course) query.course = course;
  if (classTeacher) query.classTeacher = classTeacher;

  const students = await Student.find(query)
    .populate('course', 'courseName courseCode')
    .populate('classTeacher', 'name department')
    .sort({ createdAt: -1 });
  res.json({ success: true, count: students.length, students });
});

// GET /api/students/:id
exports.getStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id)
    .populate('course', 'courseName courseCode duration')
    .populate('classTeacher', 'name email department phone');
  if (!student) {
    res.status(404);
    throw new Error('Student not found');
  }
  res.json({ success: true, student });
});

// POST /api/students
exports.createStudent = asyncHandler(async (req, res) => {
  const { name, email, phone, gender, dateOfBirth, course, classTeacher, address } = req.body;

  // Verify course exists
  const courseExists = await Course.findById(course);
  if (!courseExists) {
    res.status(400);
    throw new Error('Course not found');
  }

  if (classTeacher) {
    const teacherExists = await Teacher.findById(classTeacher);
    if (!teacherExists) {
      res.status(400);
      throw new Error('Class teacher not found');
    }
  }

  // Auto-generate roll number
  const rollNumber = await generateRollNumber(course);

  // Auto-generate initial password
  const initialPassword = generateInitialPassword();

  const student = await Student.create({
    name, email, phone, gender, dateOfBirth,
    rollNumber,
    course,
    classTeacher: classTeacher || null,
    address,
    password: initialPassword,
    initialPassword
  });

  const populated = await Student.findById(student._id)
    .populate('course', 'courseName courseCode')
    .populate('classTeacher', 'name department');

  res.status(201).json({
    success: true,
    message: 'Student created',
    student: populated,
    credentials: {
      rollNumber,
      initialPassword
    }
  });
});

// PUT /api/students/:id
exports.updateStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) {
    res.status(404);
    throw new Error('Student not found');
  }

  const fields = ['name', 'email', 'phone', 'gender', 'dateOfBirth', 'course', 'classTeacher', 'address'];
  fields.forEach(field => {
    if (req.body[field] !== undefined) {
      if (field === 'classTeacher' && req.body[field] === '') {
        student[field] = null;
      } else {
        student[field] = req.body[field];
      }
    }
  });

  await student.save();
  const updated = await Student.findById(student._id)
    .populate('course', 'courseName courseCode')
    .populate('classTeacher', 'name department');
  res.json({ success: true, message: 'Student updated', student: updated });
});

// DELETE /api/students/:id
exports.deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) {
    res.status(404);
    throw new Error('Student not found');
  }
  await student.deleteOne();
  res.json({ success: true, message: 'Student deleted' });
});

// POST /api/students/:id/reset-password
exports.resetStudentPassword = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id).select('+initialPassword');
  if (!student) {
    res.status(404);
    throw new Error('Student not found');
  }
  const newPassword = generateInitialPassword();
  student.password = newPassword;
  student.initialPassword = newPassword;
  await student.save();
  res.json({
    success: true,
    message: 'Password reset',
    credentials: {
      rollNumber: student.rollNumber,
      initialPassword: newPassword
    }
  });
});
