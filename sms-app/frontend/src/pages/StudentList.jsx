import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';

const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [credentials, setCredentials] = useState(null);
  const location = useLocation();

  useEffect(() => {
    if (location.state?.newStudent) {
      setCredentials(location.state.newStudent.credentials);
    }
  }, [location.state]);

  const fetch = async (q = '') => {
    setLoading(true);
    try {
      const { data } = await api.get('/students', { params: q ? { search: q } : {} });
      setStudents(data.students);
    } catch (err) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetch(search);
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      await api.delete(`/students/${id}`);
      toast.success('Student deleted');
      fetch(search);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleResetPassword = async (id, name) => {
    if (!confirm(`Reset portal password for "${name}"?`)) return;
    try {
      const { data } = await api.post(`/students/${id}/reset-password`);
      setCredentials(data.credentials);
      toast.success('Password reset');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Students</h1>
          <p className="text-sm text-slate-500">Manage student records</p>
        </div>
        <Link to="/students/new" className="btn-primary">+ Add Student</Link>
      </div>

      {credentials && (
        <div className="card border-l-4 border-emerald-500 bg-emerald-50">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-emerald-800">🎉 Student Portal Credentials</p>
              <p className="text-sm text-emerald-700 mt-1">Share these with the student — they can log in to the Student Portal at <code className="px-1 bg-white rounded">/student/login</code>.</p>
              <div className="mt-2 grid grid-cols-2 gap-3 max-w-md">
                <div>
                  <p className="text-xs text-emerald-700">Roll Number</p>
                  <p className="font-mono font-bold text-emerald-900">{credentials.rollNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-emerald-700">Initial Password</p>
                  <p className="font-mono font-bold text-emerald-900">{credentials.initialPassword}</p>
                </div>
              </div>
            </div>
            <button onClick={() => setCredentials(null)} className="text-emerald-700 hover:text-emerald-900">✕</button>
          </div>
        </div>
      )}

      <form onSubmit={handleSearch} className="card flex gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, or roll number…"
          className="input flex-1"
        />
        <button type="submit" className="btn-primary">Search</button>
        {search && <button type="button" onClick={() => { setSearch(''); fetch(''); }} className="btn-secondary">Clear</button>}
      </form>

      <div className="card overflow-x-auto p-0">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading…</div>
        ) : students.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No students found.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="table-th">Roll No</th>
                <th className="table-th">Name</th>
                <th className="table-th">Email</th>
                <th className="table-th">Phone</th>
                <th className="table-th">Gender</th>
                <th className="table-th">Course</th>
                <th className="table-th">Class Teacher</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map(s => (
                <tr key={s._id} className="hover:bg-slate-50">
                  <td className="table-td font-mono text-xs">{s.rollNumber}</td>
                  <td className="table-td font-medium text-slate-800">{s.name}</td>
                  <td className="table-td">{s.email}</td>
                  <td className="table-td">{s.phone}</td>
                  <td className="table-td"><span className="badge-gray">{s.gender}</span></td>
                  <td className="table-td">{s.course?.courseCode || '—'}</td>
                  <td className="table-td">{s.classTeacher?.name || <span className="text-slate-400 italic">—</span>}</td>
                  <td className="table-td">
                    <div className="flex justify-end gap-1 flex-wrap">
                      <Link to={`/students/${s._id}`} className="px-2 py-1 text-xs rounded hover:bg-slate-200">View</Link>
                      <Link to={`/students/${s._id}/edit`} className="px-2 py-1 text-xs rounded text-brand-700 hover:bg-brand-50">Edit</Link>
                      <button onClick={() => handleResetPassword(s._id, s.name)} className="px-2 py-1 text-xs rounded text-amber-700 hover:bg-amber-50">Reset PW</button>
                      <button onClick={() => handleDelete(s._id, s.name)} className="px-2 py-1 text-xs rounded text-red-600 hover:bg-red-50">Delete</button>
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

export default StudentList;
