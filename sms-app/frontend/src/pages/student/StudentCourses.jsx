import { useEffect, useState } from 'react';
import { useStudentApi } from '../../context/StudentAuthContext';

const StudentCourses = () => {
  const api = useStudentApi();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student-auth/courses')
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-500">Loading…</div>;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">My Courses & Subjects</h1>
        <p className="text-sm text-slate-500">Your enrolled course and all subjects</p>
      </div>

      {data?.course && (
        <div className="card border-l-4 border-emerald-500">
          <h2 className="text-lg font-bold text-slate-800">{data.course.courseName}</h2>
          <p className="text-sm text-slate-600 mt-1">Code: <span className="font-mono">{data.course.courseCode}</span> · Duration: {data.course.duration}</p>
          {data.course.description && <p className="text-sm text-slate-600 mt-2">{data.course.description}</p>}
        </div>
      )}

      <div className="card overflow-x-auto p-0">
        <div className="p-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-800">Subjects</h3>
        </div>
        {data?.subjects?.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No subjects assigned to this course yet.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="table-th">Code</th>
                <th className="table-th">Subject</th>
                <th className="table-th">Teacher</th>
                <th className="table-th">Department</th>
                <th className="table-th">Teacher Email</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.subjects?.map(s => (
                <tr key={s._id} className="hover:bg-slate-50">
                  <td className="table-td font-mono text-xs">{s.subjectCode}</td>
                  <td className="table-td font-medium text-slate-800">{s.subjectName}</td>
                  <td className="table-td">{s.teacherId ? s.teacherId.name : <span className="text-slate-400 italic">Unassigned</span>}</td>
                  <td className="table-td">{s.teacherId?.department || '—'}</td>
                  <td className="table-td">{s.teacherId?.email || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default StudentCourses;
