import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';

const TeacherList = () => {
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetch = async (q = '') => {
    setLoading(true);
    try {
      const { data } = await api.get('/teachers', { params: q ? { search: q } : {} });
      setTeachers(data.teachers);
    } catch (err) { toast.error('Failed to load teachers'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete teacher "${name}"?`)) return;
    try { await api.delete(`/teachers/${id}`); toast.success('Teacher deleted'); fetch(search); }
    catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Teachers</h1>
          <p className="text-sm text-slate-500">Manage teacher records</p>
        </div>
        <Link to="/teachers/new" className="btn-primary">+ Add Teacher</Link>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); fetch(search); }} className="card flex gap-2">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, department…" className="input flex-1" />
        <button type="submit" className="btn-primary">Search</button>
        {search && <button type="button" onClick={() => { setSearch(''); fetch(''); }} className="btn-secondary">Clear</button>}
      </form>

      <div className="card overflow-x-auto p-0">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading…</div>
        ) : teachers.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No teachers found.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="table-th">Name</th>
                <th className="table-th">Email</th>
                <th className="table-th">Phone</th>
                <th className="table-th">Gender</th>
                <th className="table-th">Department</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teachers.map(t => (
                <tr key={t._id} className="hover:bg-slate-50">
                  <td className="table-td font-medium text-slate-800">{t.name}</td>
                  <td className="table-td">{t.email}</td>
                  <td className="table-td">{t.phone}</td>
                  <td className="table-td"><span className="badge-gray">{t.gender}</span></td>
                  <td className="table-td"><span className="badge-blue">{t.department}</span></td>
                  <td className="table-td">
                    <div className="flex justify-end gap-1">
                      <Link to={`/teachers/${t._id}/edit`} className="px-2 py-1 text-xs rounded text-brand-700 hover:bg-brand-50">Edit</Link>
                      <button onClick={() => handleDelete(t._id, t.name)} className="px-2 py-1 text-xs rounded text-red-600 hover:bg-red-50">Delete</button>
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

export default TeacherList;
