import { useEffect, useState } from 'react';
import { useStudentApi } from '../../context/StudentAuthContext';

const StudentAttendance = () => {
  const api = useStudentApi();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student-auth/attendance')
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-500">Loading…</div>;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">My Attendance</h1>
        <p className="text-sm text-slate-500">All your attendance records</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <p className="text-sm text-slate-500">Total</p>
          <p className="text-3xl font-bold text-slate-800 mt-1">{data?.stats.total ?? 0}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Present</p>
          <p className="text-3xl font-bold text-emerald-600 mt-1">{data?.stats.present ?? 0}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Absent</p>
          <p className="text-3xl font-bold text-red-600 mt-1">{data?.stats.absent ?? 0}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Percentage</p>
          <p className="text-3xl font-bold text-brand-600 mt-1">{data?.stats.percent ?? 0}%</p>
        </div>
      </div>

      <div className="card overflow-x-auto p-0">
        {data?.records?.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No attendance records yet.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="table-th">Date</th>
                <th className="table-th">Course</th>
                <th className="table-th">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.records?.map(r => (
                <tr key={r._id} className="hover:bg-slate-50">
                  <td className="table-td">{new Date(r.date).toLocaleDateString()}</td>
                  <td className="table-td">{r.courseId ? `${r.courseId.courseName} (${r.courseId.courseCode})` : '—'}</td>
                  <td className="table-td">
                    {r.status === 'Present'
                      ? <span className="badge-green">Present</span>
                      : <span className="badge-red">Absent</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default StudentAttendance;
