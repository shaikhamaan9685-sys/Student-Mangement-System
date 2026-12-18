const Student = require('../models/Student');

/**
 * Generate a roll number in the format: COURSE_CODE-YY-####
 * e.g. BCA-26-0001
 * The 4-digit counter is per-course.
 */
async function generateRollNumber(courseId) {
  const Course = require('../models/Course');
  const course = await Course.findById(courseId);
  if (!course) throw new Error('Course not found');

  const year = String(new Date().getFullYear()).slice(-2);
  const prefix = `${course.courseCode}-${year}-`;

  // Find the highest existing sequence for this prefix
  const lastStudent = await Student.findOne({ rollNumber: { $regex: `^${prefix}` } })
    .sort({ rollNumber: -1 })
    .select('rollNumber');

  let nextSeq = 1;
  if (lastStudent) {
    const lastSeq = parseInt(lastStudent.rollNumber.split('-').pop(), 10);
    if (!isNaN(lastSeq)) nextSeq = lastSeq + 1;
  }
  return `${prefix}${String(nextSeq).padStart(4, '0')}`;
}

/**
 * Generate a 8-character random initial password (alphanumeric)
 */
function generateInitialPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // skip ambiguous
  let pwd = '';
  for (let i = 0; i < 8; i++) {
    pwd += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pwd;
}

module.exports = { generateRollNumber, generateInitialPassword };
