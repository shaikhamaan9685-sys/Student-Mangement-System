import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';

const empty = { courseName: '', courseCode: '', duration: '', description: '' };

const CourseForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      api.get(`/courses/${id}`).then(r => setForm(r.data.course)).catch(() => toast.error('Failed to load course'));
    }
  }, [id, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/courses/${id}`, form);
        toast.success('Course updated');
      } else {
        await api.post('/courses', form);
        toast.success('Course created');
      }
      navigate('/courses');
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">{isEdit ? 'Edit Course' : 'Add Course'}</h1>
        <p className="text-sm text-slate-500">Create or update a course</p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div><label className="label">Course Name *</label><input name="courseName" value={form.courseName} onChange={handleChange} className="input" required /></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="label">Course Code *</label><input name="courseCode" value={form.courseCode} onChange={handleChange} className="input" required style={{textTransform:'uppercase'}} /></div>
          <div><label className="label">Duration *</label><input name="duration" value={form.duration} onChange={handleChange} className="input" placeholder="e.g. 3 Years" required /></div>
        </div>
        <div><label className="label">Description</label><textarea name="description" value={form.description} onChange={handleChange} className="input" rows="3" /></div>
        <div className="flex gap-2 justify-end pt-2 border-t border-slate-100">
          <Link to="/courses" className="btn-secondary">Cancel</Link>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving…' : isEdit ? 'Update Course' : 'Create Course'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CourseForm;
