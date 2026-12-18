import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';

const empty = {
  name: '', email: '', phone: '', gender: 'Male',
  dateOfBirth: '', course: '', classTeacher: '', address: ''
};

const StudentForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(empty);
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    api.get('/courses').then(r => setCourses(r.data.courses)).catch(() => {});
    api.get('/teachers').then(r => setTeachers(r.data.teachers)).catch(() => {});
    if (isEdit) {
      api.get(`/students/${id}`).then(r => {
        const s = r.data.student;
        setForm({
          name: s.name || '',
          email: s.email || '',
          phone: s.phone || '',
          gender: s.gender || 'Male',
          dateOfBirth: s.dateOfBirth ? s.dateOfBirth.slice(0, 10) : '',
          course: s.course?._id || s.course || '',
          classTeacher: s.classTeacher?._id || s.classTeacher || '',
          address: s.address || ''
        });
      }).catch(() => toast.error('Failed to load student'));
    }
  }, [id, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // DOB must be >14 years old — set the max allowed value
  const todayMinus14 = (() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 14);
    return d.toISOString().slice(0, 10);
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    // Client-side age check
    if (form.dateOfBirth) {
      const dob = new Date(form.dateOfBirth);
      const cutoff = new Date();
      cutoff.setFullYear(cutoff.getFullYear() - 14);
      if (dob > cutoff) {
        toast.error('Student must be at least 14 years old');
        return;
      }
    }

    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/students/${id}`, form);
        toast.success('Student updated');
        navigate('/students');
      } else {
        const { data } = await api.post('/students', form);
        // Show credentials in a sticky-ish way
        toast.success('Student created!');
        navigate('/students', { state: { newStudent: data } });
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Save failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">{isEdit ? 'Edit Student' : 'Add Student'}</h1>
        <p className="text-sm text-slate-500">Fill in the student details</p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Name *</label>
            <input name="name" value={form.name} onChange={handleChange} className="input" required />
          </div>
          <div>
            <label className="label">Email *</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} className="input" required />
          </div>
          <div>
            <label className="label">Phone *</label>
            <input name="phone" value={form.phone} onChange={handleChange} className="input" required />
          </div>
          <div>
            <label className="label">Gender *</label>
            <select name="gender" value={form.gender} onChange={handleChange} className="input" required>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
          </div>
          <div>
            <label className="label">Date of Birth * <span className="text-xs text-slate-400">(must be 14+)</span></label>
            <input
              name="dateOfBirth"
              type="date"
              value={form.dateOfBirth}
              onChange={handleChange}
              className="input"
              max={todayMinus14}
              required
            />
          </div>
          <div>
            <label className="label">Course *</label>
            <select name="course" value={form.course} onChange={handleChange} className="input" required>
              <option value="">-- Select Course --</option>
              {courses.map(c => (
                <option key={c._id} value={c._id}>{c.courseName} ({c.courseCode})</option>
              ))}
            </select>
            <p className="text-xs text-slate-400 mt-1">Roll number is auto-generated from the selected course.</p>
          </div>
          <div className="sm:col-span-2">
            <label className="label">Class Teacher</label>
            <select name="classTeacher" value={form.classTeacher} onChange={handleChange} className="input">
              <option value="">-- Not assigned --</option>
              {teachers.map(t => (
                <option key={t._id} value={t._id}>{t.name} — {t.department}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label">Address *</label>
            <textarea name="address" value={form.address} onChange={handleChange} className="input" rows="2" required />
          </div>
        </div>

        <div className="flex gap-2 justify-end pt-2 border-t border-slate-100">
          <Link to="/students" className="btn-secondary">Cancel</Link>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving…' : isEdit ? 'Update Student' : 'Create Student'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default StudentForm;
