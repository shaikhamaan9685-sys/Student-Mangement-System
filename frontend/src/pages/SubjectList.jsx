import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';

const SubjectList = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/subjects');
      setSubjects(data.subjects);
    } catch { toast.error('Failed to load subjects'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, []);

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete subject "${name}"?`)) return;
    try { await api.delete(`/subjects/${id}`); toast.success('Subject deleted'); fetch(); }
    catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Subjects</h1>
          <p className="text-sm text-slate-500">Manage subjects per course</p>
        </div>
        <Link to="/subjects/new" className="btn-primary">+ Add Subject</Link>
      </div>

      <div className="card overflow-x-auto p-0">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading…</div>
        ) : subjects.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No subjects yet.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="table-th">Code</th>
                <th className="table-th">Subject Name</th>
                <th className="table-th">Course</th>
                <th className="table-th">Assigned Teacher</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subjects.map(s => (
                <tr key={s._id} className="hover:bg-slate-50">
                  <td className="table-td font-mono text-xs">{s.subjectCode}</td>
                  <td className="table-td font-medium text-slate-800">{s.subjectName}</td>
                  <td className="table-td">{s.courseId ? `${s.courseId.courseName} (${s.courseId.courseCode})` : '—'}</td>
                  <td className="table-td">{s.teacherId ? s.teacherId.name : <span className="text-slate-400 italic">Unassigned</span>}</td>
                  <td className="table-td">
                    <div className="flex justify-end gap-1">
                      <Link to={`/subjects/${s._id}/edit`} className="px-2 py-1 text-xs rounded text-brand-700 hover:bg-brand-50">Edit</Link>
                      <button onClick={() => handleDelete(s._id, s.subjectName)} className="px-2 py-1 text-xs rounded text-red-600 hover:bg-red-50">Delete</button>
                    </div>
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

export default SubjectList;
