const Teacher = require('../models/Teacher');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/teachers?search=
exports.getTeachers = asyncHandler(async (req, res) => {
  const { search } = req.query;
  let query = {};

  if (search) {
    const regex = new RegExp(search, 'i');
    query = {
      $or: [
        { name: regex },
        { email: regex },
        { department: regex }
      ]
    };
  }

  const teachers = await Teacher.find(query).sort({ createdAt: -1 });
  res.json({ success: true, count: teachers.length, teachers });
});

// GET /api/teachers/:id
exports.getTeacher = asyncHandler(async (req, res) => {
  const teacher = await Teacher.findById(req.params.id);
  if (!teacher) {
    res.status(404);
    throw new Error('Teacher not found');
  }
  res.json({ success: true, teacher });
});

// POST /api/teachers
exports.createTeacher = asyncHandler(async (req, res) => {
  const { name, email, phone, gender, department, address } = req.body;
  const teacher = await Teacher.create({ name, email, phone, gender, department, address });
  res.status(201).json({ success: true, message: 'Teacher created', teacher });
});

// PUT /api/teachers/:id
exports.updateTeacher = asyncHandler(async (req, res) => {
  const teacher = await Teacher.findById(req.params.id);
  if (!teacher) {
    res.status(404);
    throw new Error('Teacher not found');
  }

  const fields = ['name', 'email', 'phone', 'gender', 'department', 'address'];
  fields.forEach(field => {
    if (req.body[field] !== undefined) teacher[field] = req.body[field];
  });

  await teacher.save();
  res.json({ success: true, message: 'Teacher updated', teacher });
});

// DELETE /api/teachers/:id
exports.deleteTeacher = asyncHandler(async (req, res) => {
  const teacher = await Teacher.findById(req.params.id);
  if (!teacher) {
    res.status(404);
    throw new Error('Teacher not found');
  }
  await teacher.deleteOne();
  res.json({ success: true, message: 'Teacher deleted' });
});
