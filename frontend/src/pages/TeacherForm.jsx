import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';

const empty = { name: '', email: '', phone: '', gender: 'Male', department: '', address: '' };

const TeacherForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      api.get(`/teachers/${id}`).then(r => setForm(r.data.teacher)).catch(() => toast.error('Failed to load teacher'));
    }
  }, [id, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/teachers/${id}`, form);
        toast.success('Teacher updated');
      } else {
        await api.post('/teachers', form);
        toast.success('Teacher created');
      }
      navigate('/teachers');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">{isEdit ? 'Edit Teacher' : 'Add Teacher'}</h1>
        <p className="text-sm text-slate-500">Fill in the teacher details</p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="label">Name *</label><input name="name" value={form.name} onChange={handleChange} className="input" required /></div>
          <div><label className="label">Email *</label><input name="email" type="email" value={form.email} onChange={handleChange} className="input" required /></div>
          <div><label className="label">Phone *</label><input name="phone" value={form.phone} onChange={handleChange} className="input" required /></div>
          <div>
            <label className="label">Gender *</label>
            <select name="gender" value={form.gender} onChange={handleChange} className="input" required>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
          </div>
          <div className="sm:col-span-2"><label className="label">Department *</label><input name="department" value={form.department} onChange={handleChange} className="input" required /></div>
          <div className="sm:col-span-2"><label className="label">Address *</label><textarea name="address" value={form.address} onChange={handleChange} className="input" rows="2" required /></div>
        </div>
        <div className="flex gap-2 justify-end pt-2 border-t border-slate-100">
          <Link to="/teachers" className="btn-secondary">Cancel</Link>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving…' : isEdit ? 'Update Teacher' : 'Create Teacher'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TeacherForm;
