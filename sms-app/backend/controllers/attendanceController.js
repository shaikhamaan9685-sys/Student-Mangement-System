const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Course = require('../models/Course');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/attendance?studentId=&courseId=&date=
exports.getAttendance = asyncHandler(async (req, res) => {
  const { studentId, courseId, date, from, to } = req.query;
  const query = {};

  if (studentId) query.studentId = studentId;
  if (courseId) query.courseId = courseId;
  if (date) {
    const d = new Date(date);
    const start = new Date(d.setHours(0, 0, 0, 0));
    const end = new Date(d.setHours(23, 59, 59, 999));
    query.date = { $gte: start, $lte: end };
  }
  if (from || to) {
    query.date = {};
    if (from) query.date.$gte = new Date(from);
    if (to) {
      const t = new Date(to);
      t.setHours(23, 59, 59, 999);
      query.date.$lte = t;
    }
  }

  const records = await Attendance.find(query)
    .populate('studentId', 'name rollNumber email')
    .populate('courseId', 'courseName courseCode')
    .sort({ date: -1 });

  res.json({ success: true, count: records.length, records });
});

// GET /api/attendance/:id
exports.getAttendanceById = asyncHandler(async (req, res) => {
  const record = await Attendance.findById(req.params.id)
    .populate('studentId', 'name rollNumber email')
    .populate('courseId', 'courseName courseCode');
  if (!record) {
    res.status(404);
    throw new Error('Attendance record not found');
  }
  res.json({ success: true, record });
});

// POST /api/attendance — body can be a single record or array
exports.markAttendance = asyncHandler(async (req, res) => {
  const { records, studentId, courseId, date, status } = req.body;

  // Single record
  if (studentId && courseId && date && status) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);

    const exists = await Attendance.findOne({ studentId, date: d });
    if (exists) {
      // Update if already exists (idempotent mark)
      exists.status = status;
      exists.courseId = courseId;
      await exists.save();
      const populated = await Attendance.findById(exists._id)
        .populate('studentId', 'name rollNumber')
        .populate('courseId', 'courseName courseCode');
      return res.json({ success: true, message: 'Attendance updated', record: populated });
    }

    const record = await Attendance.create({ studentId, courseId, date: d, status });
    const populated = await Attendance.findById(record._id)
      .populate('studentId', 'name rollNumber')
      .populate('courseId', 'courseName courseCode');
    return res.status(201).json({ success: true, message: 'Attendance marked', record: populated });
  }

  // Bulk records
  if (Array.isArray(records) && records.length > 0) {
    const created = [];
    for (const r of records) {
      const d = new Date(r.date);
      d.setHours(0, 0, 0, 0);
      const exists = await Attendance.findOne({ studentId: r.studentId, date: d });
      if (exists) {
        exists.status = r.status;
        exists.courseId = r.courseId;
        await exists.save();
        created.push(exists);
      } else {
        const doc = await Attendance.create({ studentId: r.studentId, courseId: r.courseId, date: d, status: r.status });
        created.push(doc);
      }
    }
    return res.status(201).json({ success: true, message: `${created.length} attendance record(s) saved`, count: created.length });
  }

  res.status(400);
  throw new Error('Provide either a single attendance object or an array of records');
});

// PUT /api/attendance/:id
exports.updateAttendance = asyncHandler(async (req, res) => {
  const record = await Attendance.findById(req.params.id);
  if (!record) {
    res.status(404);
    throw new Error('Attendance record not found');
  }

  const { status, date, courseId } = req.body;
  if (status !== undefined) record.status = status;
  if (date !== undefined) record.date = new Date(date);
  if (courseId !== undefined) record.courseId = courseId;

  await record.save();
  const updated = await Attendance.findById(record._id)
    .populate('studentId', 'name rollNumber')
    .populate('courseId', 'courseName courseCode');
  res.json({ success: true, message: 'Attendance updated', record: updated });
});

// DELETE /api/attendance/:id
exports.deleteAttendance = asyncHandler(async (req, res) => {
  const record = await Attendance.findById(req.params.id);
  if (!record) {
    res.status(404);
    throw new Error('Attendance record not found');
  }
  await record.deleteOne();
  res.json({ success: true, message: 'Attendance record deleted' });
});
