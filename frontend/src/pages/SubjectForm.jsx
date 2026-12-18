import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';

const empty = { subjectName: '', subjectCode: '', courseId: '', teacherId: '' };

const SubjectForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(empty);
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/courses'), api.get('/teachers')]).then(([c, t]) => {
      setCourses(c.data.courses);
      setTeachers(t.data.teachers);
    });
    if (isEdit) {
      api.get(`/subjects/${id}`).then(r => {
        const s = r.data.subject;
        setForm({
          subjectName: s.subjectName,
          subjectCode: s.subjectCode,
          courseId: s.courseId?._id || s.courseId || '',
          teacherId: s.teacherId?._id || s.teacherId || ''
        });
      }).catch(() => toast.error('Failed to load subject'));
    }
  }, [id, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form, teacherId: form.teacherId || null };
      if (isEdit) {
        await api.put(`/subjects/${id}`, payload);
        toast.success('Subject updated');
      } else {
        await api.post('/subjects', payload);
        toast.success('Subject created');
      }
      navigate('/subjects');
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">{isEdit ? 'Edit Subject' : 'Add Subject'}</h1>
        <p className="text-sm text-slate-500">Create or update a subject</p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="label">Subject Name *</label><input name="subjectName" value={form.subjectName} onChange={handleChange} className="input" required /></div>
          <div><label className="label">Subject Code *</label><input name="subjectCode" value={form.subjectCode} onChange={handleChange} className="input" required style={{textTransform:'uppercase'}} /></div>
        </div>
        <div>
          <label className="label">Course *</label>
          <select name="courseId" value={form.courseId} onChange={handleChange} className="input" required>
            <option value="">-- Select Course --</option>
            {courses.map(c => <option key={c._id} value={c._id}>{c.courseName} ({c.courseCode})</option>)}
          </select>
        </div>
        <div>
          <label className="label">Assigned Teacher (optional)</label>
          <select name="teacherId" value={form.teacherId} onChange={handleChange} className="input">
            <option value="">-- Unassigned --</option>
            {teachers.map(t => <option key={t._id} value={t._id}>{t.name} — {t.department}</option>)}
          </select>
        </div>
        <div className="flex gap-2 justify-end pt-2 border-t border-slate-100">
          <Link to="/subjects" className="btn-secondary">Cancel</Link>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving…' : isEdit ? 'Update Subject' : 'Create Subject'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SubjectForm;
