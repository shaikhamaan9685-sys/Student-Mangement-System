import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';

const CourseList = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/courses');
      setCourses(data.courses);
    } catch { toast.error('Failed to load courses'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, []);

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete course "${name}"?`)) return;
    try { await api.delete(`/courses/${id}`); toast.success('Course deleted'); fetch(); }
    catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Courses</h1>
          <p className="text-sm text-slate-500">Manage academic courses</p>
        </div>
        <Link to="/courses/new" className="btn-primary">+ Add Course</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="text-slate-500">Loading…</div>
        ) : courses.length === 0 ? (
          <div className="card text-slate-500">No courses yet.</div>
        ) : courses.map(c => (
          <div key={c._id} className="card">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-slate-800">{c.courseName}</h3>
                <p className="text-xs text-slate-500 mt-1">Code: <span className="font-mono">{c.courseCode}</span></p>
                <p className="text-xs text-slate-500">Duration: {c.duration}</p>
                {c.description && <p className="text-sm text-slate-600 mt-2">{c.description}</p>}
              </div>
              <span className="badge-blue">Course</span>
            </div>
            <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100">
              <Link to={`/courses/${c._id}/edit`} className="btn-secondary text-xs flex-1">Edit</Link>
              <button onClick={() => handleDelete(c._id, c.courseName)} className="btn-danger text-xs flex-1">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CourseList;
