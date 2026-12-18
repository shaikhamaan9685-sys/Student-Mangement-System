const Course = require('../models/Course');
const Student = require('../models/Student');
const Subject = require('../models/Subject');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/courses
exports.getCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find().sort({ createdAt: -1 });
  res.json({ success: true, count: courses.length, courses });
});

// GET /api/courses/:id
exports.getCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    res.status(404);
    throw new Error('Course not found');
  }
  res.json({ success: true, course });
});

// POST /api/courses
exports.createCourse = asyncHandler(async (req, res) => {
  const { courseName, courseCode, duration, description } = req.body;
  const course = await Course.create({ courseName, courseCode, duration, description });
  res.status(201).json({ success: true, message: 'Course created', course });
});

// PUT /api/courses/:id
exports.updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    res.status(404);
    throw new Error('Course not found');
  }

  ['courseName', 'courseCode', 'duration', 'description'].forEach(field => {
    if (req.body[field] !== undefined) course[field] = req.body[field];
  });

  await course.save();
  res.json({ success: true, message: 'Course updated', course });
});

// DELETE /api/courses/:id
exports.deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    res.status(404);
    throw new Error('Course not found');
  }

  // Check dependencies
  const studentCount = await Student.countDocuments({ course: course._id });
  const subjectCount = await Subject.countDocuments({ courseId: course._id });

  if (studentCount > 0 || subjectCount > 0) {
    res.status(400);
    throw new Error(`Cannot delete course. It has ${studentCount} student(s) and ${subjectCount} subject(s) assigned.`);
  }

  await course.deleteOne();
  res.json({ success: true, message: 'Course deleted' });
});
