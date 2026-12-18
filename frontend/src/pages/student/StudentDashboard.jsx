import { useEffect, useState } from 'react';
import { useStudentApi } from '../../context/StudentAuthContext';
import { useStudentAuth } from '../../context/StudentAuthContext';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
  const { student } = useStudentAuth();
  const api = useStudentApi();
  const [attendance, setAttendance] = useState(null);

  useEffect(() => {
    api.get('/student-auth/attendance').then(r => setAttendance(r.data.stats)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Hello, {student?.name?.split(' ')[0]} 👋</h1>
        <p className="text-sm text-slate-500">Here's a quick overview of your account</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <p className="text-sm text-slate-500">Roll Number</p>
          <p className="text-base font-mono font-bold text-slate-800 mt-1 break-all">{student?.rollNumber}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Course</p>
          <p className="text-lg font-bold text-slate-800 mt-1">{student?.course?.courseCode || '—'}</p>
          {student?.course?.courseName && <p className="text-xs text-slate-500">{student.course.courseName}</p>}
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Total Attendance</p>
          <p className="text-3xl font-bold text-slate-800 mt-1">{attendance?.total ?? '—'}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Attendance %</p>
          <p className="text-3xl font-bold text-emerald-600 mt-1">{attendance?.percent ?? '—'}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link to="/student/attendance" className="card hover:shadow-md transition-shadow">
          <h3 className="font-semibold text-slate-800">📋 View My Attendance</h3>
          <p className="text-sm text-slate-500 mt-1">See your full attendance history and stats.</p>
        </Link>
        <Link to="/student/courses" className="card hover:shadow-md transition-shadow">
          <h3 className="font-semibold text-slate-800">📚 View My Courses & Subjects</h3>
          <p className="text-sm text-slate-500 mt-1">See subjects and teachers for your course.</p>
        </Link>
      </div>
    </div>
  );
};

export default StudentDashboard;
