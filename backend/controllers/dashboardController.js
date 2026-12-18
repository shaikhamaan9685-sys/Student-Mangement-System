const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Course = require('../models/Course');
const Subject = require('../models/Subject');
const Attendance = require('../models/Attendance');
const asyncHandler = require('../utils/asyncHandler');

exports.getStats = asyncHandler(async (req, res) => {
  const [totalStudents, totalTeachers, totalCourses, totalSubjects] = await Promise.all([
    Student.countDocuments(),
    Teacher.countDocuments(),
    Course.countDocuments(),
    Subject.countDocuments()
  ]);

  // Today's attendance stats
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todaysAttendance = await Attendance.find({
    date: { $gte: today, $lt: tomorrow }
  });

  const presentToday = todaysAttendance.filter(a => a.status === 'Present').length;
  const absentToday = todaysAttendance.filter(a => a.status === 'Absent').length;

  // Recent students (last 5)
  const recentStudents = await Student.find()
    .populate('course', 'courseName courseCode')
    .sort({ createdAt: -1 })
    .limit(5);

  res.json({
    success: true,
    stats: {
      totalStudents,
      totalTeachers,
      totalCourses,
      totalSubjects,
      presentToday,
      absentToday
    },
    recentStudents
  });
});
