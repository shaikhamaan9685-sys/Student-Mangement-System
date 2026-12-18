import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const StatCard = ({ label, value, icon, color, to }) => (
  <Link to={to} className="card hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
      </div>
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${color}`}>{icon}</div>
    </div>
  </Link>
);

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(res => setData(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-500">Loading dashboard…</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-sm text-slate-500">Overview of your institute</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Students" value={data?.stats?.totalStudents ?? 0} icon="🎓" color="bg-blue-100" to="/students" />
        <StatCard label="Total Teachers" value={data?.stats?.totalTeachers ?? 0} icon="👨‍🏫" color="bg-emerald-100" to="/teachers" />
        <StatCard label="Total Courses" value={data?.stats?.totalCourses ?? 0} icon="📚" color="bg-purple-100" to="/courses" />
        <StatCard label="Total Subjects" value={data?.stats?.totalSubjects ?? 0} icon="📘" color="bg-amber-100" to="/subjects" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Today's Attendance</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-emerald-50 rounded-lg">
              <p className="text-xs text-emerald-700">Present</p>
              <p className="text-2xl font-bold text-emerald-700">{data?.stats?.presentToday ?? 0}</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <p className="text-xs text-red-700">Absent</p>
              <p className="text-2xl font-bold text-red-700">{data?.stats?.absentToday ?? 0}</p>
            </div>
          </div>
          <Link to="/attendance/mark" className="btn-primary w-full mt-4 py-2">Mark Today's Attendance</Link>
        </div>

        <div className="card lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Recent Students</h3>
          {data?.recentStudents?.length === 0 ? (
            <p className="text-sm text-slate-500">No students yet.</p>
          ) : (
            <div className="space-y-2">
              {data?.recentStudents?.map(s => (
                <Link key={s._id} to={`/students/${s._id}`} className="flex items-center justify-between p-2.5 hover:bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-semibold text-sm">
                      {s.name?.[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800">{s.name}</p>
                      <p className="text-xs text-slate-500">{s.rollNumber} • {s.course?.courseCode || '—'}</p>
                    </div>
                  </div>
                  <span className="text-slate-400">→</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
