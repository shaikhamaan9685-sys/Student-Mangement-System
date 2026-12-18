const Subject = require('../models/Subject');
const Course = require('../models/Course');
const Teacher = require('../models/Teacher');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/subjects
exports.getSubjects = asyncHandler(async (req, res) => {
  const subjects = await Subject.find()
    .populate('courseId', 'courseName courseCode')
    .populate('teacherId', 'name email department')
    .sort({ createdAt: -1 });
  res.json({ success: true, count: subjects.length, subjects });
});

// GET /api/subjects/:id
exports.getSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findById(req.params.id)
    .populate('courseId', 'courseName courseCode')
    .populate('teacherId', 'name email department');
  if (!subject) {
    res.status(404);
    throw new Error('Subject not found');
  }
  res.json({ success: true, subject });
});

// POST /api/subjects
exports.createSubject = asyncHandler(async (req, res) => {
  const { subjectName, subjectCode, courseId, teacherId } = req.body;

  const courseExists = await Course.findById(courseId);
  if (!courseExists) {
    res.status(400);
    throw new Error('Course not found');
  }

  if (teacherId) {
    const teacherExists = await Teacher.findById(teacherId);
    if (!teacherExists) {
      res.status(400);
      throw new Error('Teacher not found');
    }
  }

  const subject = await Subject.create({ subjectName, subjectCode, courseId, teacherId: teacherId || null });
  const populated = await Subject.findById(subject._id)
    .populate('courseId', 'courseName courseCode')
    .populate('teacherId', 'name email department');

  res.status(201).json({ success: true, message: 'Subject created', subject: populated });
});

// PUT /api/subjects/:id
exports.updateSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findById(req.params.id);
  if (!subject) {
    res.status(404);
    throw new Error('Subject not found');
  }

  const { subjectName, subjectCode, courseId, teacherId } = req.body;
  if (subjectName !== undefined) subject.subjectName = subjectName;
  if (subjectCode !== undefined) subject.subjectCode = subjectCode;
  if (courseId !== undefined) {
    const courseExists = await Course.findById(courseId);
    if (!courseExists) { res.status(400); throw new Error('Course not found'); }
    subject.courseId = courseId;
  }
  if (teacherId !== undefined) {
    if (teacherId === null || teacherId === '') {
      subject.teacherId = null;
    } else {
      const teacherExists = await Teacher.findById(teacherId);
      if (!teacherExists) { res.status(400); throw new Error('Teacher not found'); }
      subject.teacherId = teacherId;
    }
  }

  await subject.save();
  const updated = await Subject.findById(subject._id)
    .populate('courseId', 'courseName courseCode')
    .populate('teacherId', 'name email department');
  res.json({ success: true, message: 'Subject updated', subject: updated });
});

// DELETE /api/subjects/:id
exports.deleteSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findById(req.params.id);
  if (!subject) {
    res.status(404);
    throw new Error('Subject not found');
  }
  await subject.deleteOne();
  res.json({ success: true, message: 'Subject deleted' });
});
