const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

const Admin = require('../models/Admin');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Course = require('../models/Course');
const Subject = require('../models/Subject');
const Attendance = require('../models/Attendance');

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clean
    await Promise.all([
      Admin.deleteMany({}),
      Student.deleteMany({}),
      Teacher.deleteMany({}),
      Course.deleteMany({}),
      Subject.deleteMany({}),
      Attendance.deleteMany({})
    ]);
    console.log('🧹 Cleared existing data');

    // Admin
    await Admin.create({
      name: 'Super Admin',
      email: 'admin@sms.com',
      password: 'admin123'
    });
    console.log('👤 Admin created: admin@sms.com / admin123');

    // Courses
    const bca = await Course.create({
      courseName: 'Bachelor of Computer Applications',
      courseCode: 'BCA',
      duration: '3 Years',
      description: 'Undergraduate computer applications program'
    });
    const mca = await Course.create({
      courseName: 'Master of Computer Applications',
      courseCode: 'MCA',
      duration: '2 Years',
      description: 'Postgraduate computer applications program'
    });
    const bba = await Course.create({
      courseName: 'Bachelor of Business Administration',
      courseCode: 'BBA',
      duration: '3 Years',
      description: 'Undergraduate business administration program'
    });
    console.log(`📚 ${[bca, mca, bba].length} courses created`);

    // Teachers
    const t1 = await Teacher.create({
      name: 'John Smith', email: 'john@sms.com', phone: '9876543210',
      gender: 'Male', department: 'Computer Science', address: 'Mumbai, India'
    });
    const t2 = await Teacher.create({
      name: 'Priya Sharma', email: 'priya@sms.com', phone: '9876543211',
      gender: 'Female', department: 'Computer Science', address: 'Delhi, India'
    });
    const t3 = await Teacher.create({
      name: 'Rajesh Kumar', email: 'rajesh@sms.com', phone: '9876543212',
      gender: 'Male', department: 'Management', address: 'Bangalore, India'
    });
    console.log(`👨‍🏫 ${[t1, t2, t3].length} teachers created`);

    // Subjects
    const subs = await Subject.insertMany([
      { subjectName: 'Mathematics', subjectCode: 'MTH101', courseId: bca._id, teacherId: t1._id },
      { subjectName: 'Database Management', subjectCode: 'DBMS101', courseId: bca._id, teacherId: t2._id },
      { subjectName: 'Operating System', subjectCode: 'OS101', courseId: bca._id, teacherId: t1._id },
      { subjectName: 'Java Programming', subjectCode: 'JAVA101', courseId: bca._id, teacherId: t2._id },
      { subjectName: 'Advanced Algorithms', subjectCode: 'ALG201', courseId: mca._id, teacherId: t1._id },
      { subjectName: 'Cloud Computing', subjectCode: 'CLD201', courseId: mca._id, teacherId: t2._id },
      { subjectName: 'Business Management', subjectCode: 'BMG101', courseId: bba._id, teacherId: t3._id },
      { subjectName: 'Marketing', subjectCode: 'MKT101', courseId: bba._id, teacherId: t3._id }
    ]);
    console.log(`📘 ${subs.length} subjects created`);

    // Students
    const students = await Student.insertMany([
      { name: 'Rahul Verma', email: 'rahul@sms.com', phone: '9000000001', gender: 'Male',
        dateOfBirth: '2002-05-12', rollNumber: 'BCA001', course: bca._id, classTeacher: t1._id, address: 'Ahmedabad, India', password: 'rahul123' },
      { name: 'Anjali Patel', email: 'anjali@sms.com', phone: '9000000002', gender: 'Female',
        dateOfBirth: '2002-08-20', rollNumber: 'BCA002', course: bca._id, classTeacher: t1._id, address: 'Surat, India', password: 'anjali123' },
      { name: 'Aman Singh', email: 'aman@sms.com', phone: '9000000003', gender: 'Male',
        dateOfBirth: '2001-11-03', rollNumber: 'BCA003', course: bca._id, classTeacher: t1._id, address: 'Pune, India', password: 'aman123' },
      { name: 'Neha Gupta', email: 'neha@sms.com', phone: '9000000004', gender: 'Female',
        dateOfBirth: '2000-02-15', rollNumber: 'MCA001', course: mca._id, classTeacher: t2._id, address: 'Jaipur, India', password: 'neha123' },
      { name: 'Vikram Mehta', email: 'vikram@sms.com', phone: '9000000005', gender: 'Male',
        dateOfBirth: '2000-07-09', rollNumber: 'MCA002', course: mca._id, classTeacher: t2._id, address: 'Chennai, India', password: 'vikram123' },
      { name: 'Pooja Reddy', email: 'pooja@sms.com', phone: '9000000006', gender: 'Female',
        dateOfBirth: '2003-01-22', rollNumber: 'BBA001', course: bba._id, classTeacher: t3._id, address: 'Hyderabad, India', password: 'pooja123' }
    ]);
    console.log(`🎓 ${students.length} students created`);

    // Attendance for today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const att = [];
    for (const s of students) {
      att.push({
        studentId: s._id,
        courseId: s.course,
        date: today,
        status: Math.random() > 0.3 ? 'Present' : 'Absent'
      });
    }
    await Attendance.insertMany(att);
    console.log(`📋 ${att.length} attendance records created for today`);

    console.log('\n🎉 Seed completed successfully!');
    console.log('\n📌 Admin login:');
    console.log('   Email: admin@sms.com');
    console.log('   Password: admin123');
    console.log('\n📌 Sample student login:');
    console.log('   Roll Number: BCA001');
    console.log('   Password: rahul123');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seed();
