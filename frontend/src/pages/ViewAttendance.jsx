import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';

const ViewAttendance = () => {
  const [records, setRecords] = useState([]);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [filters, setFilters] = useState({ courseId: '', studentId: '', date: '' });
  const [loading, setLoading] = useState(false);

  const fetch = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.courseId) params.courseId = filters.courseId;
      if (filters.studentId) params.studentId = filters.studentId;
      if (filters.date) params.date = filters.date;
      const { data } = await api.get('/attendance', { params });
      setRecords(data.records);
    } catch { toast.error('Failed to load attendance'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);
  useEffect(() => { fetch(); /* eslint-disable-line */ }, [filters]);

  useEffect(() => {
    api.get('/courses').then(r => setCourses(r.data.courses));
    api.get('/students').then(r => setStudents(r.data.students));
  }, []);

  const handleEditStatus = async (id, newStatus) => {
    try {
      await api.put(`/attendance/${id}`, { status: newStatus });
      toast.success('Updated');
      fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this attendance record?')) return;
    try { await api.delete(`/attendance/${id}`); toast.success('Deleted'); fetch(); }
    catch { toast.error('Delete failed'); }
  };

  const clearFilters = () => { setFilters({ courseId: '', studentId: '', date: '' }); };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Attendance Records</h1>
        <p className="text-sm text-slate-500">View, filter, update, or delete attendance</p>
      </div>

      <div className="card grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div>
          <label className="label">Course</label>
          <select value={filters.courseId} onChange={e => setFilters({ ...filters, courseId: e.target.value })} className="input">
            <option value="">All</option>
            {courses.map(c => <option key={c._id} value={c._id}>{c.courseCode}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Student</label>
          <select value={filters.studentId} onChange={e => setFilters({ ...filters, studentId: e.target.value })} className="input">
            <option value="">All</option>
            {students.map(s => <option key={s._id} value={s._id}>{s.name} ({s.rollNumber})</option>)}
          </select>
        </div>
        <div>
          <label className="label">Date</label>
          <input type="date" value={filters.date} onChange={e => setFilters({ ...filters, date: e.target.value })} className="input" />
        </div>
        <div className="flex items-end">
          <button onClick={clearFilters} className="btn-secondary w-full">Clear Filters</button>
        </div>
      </div>

      <div className="card overflow-x-auto p-0">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading…</div>
        ) : records.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No attendance records match these filters.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="table-th">Date</th>
                <th className="table-th">Student</th>
                <th className="table-th">Course</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map(r => (
                <tr key={r._id} className="hover:bg-slate-50">
                  <td className="table-td">{new Date(r.date).toLocaleDateString()}</td>
                  <td className="table-td">
                    {r.studentId ? `${r.studentId.name} (${r.studentId.rollNumber})` : '—'}
                  </td>
                  <td className="table-td">{r.courseId ? `${r.courseId.courseName} (${r.courseId.courseCode})` : '—'}</td>
                  <td className="table-td">
                    {r.status === 'Present'
                      ? <span className="badge-green">Present</span>
                      : <span className="badge-red">Absent</span>}
                  </td>
                  <td className="table-td">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => handleEditStatus(r._id, r.status === 'Present' ? 'Absent' : 'Present')}
                        className="px-2 py-1 text-xs rounded text-brand-700 hover:bg-brand-50"
                      >Toggle</button>
                      <button onClick={() => handleDelete(r._id)} className="px-2 py-1 text-xs rounded text-red-600 hover:bg-red-50">Delete</button>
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

export default ViewAttendance;
