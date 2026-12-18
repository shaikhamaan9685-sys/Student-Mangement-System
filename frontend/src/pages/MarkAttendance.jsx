import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';

const today = () => new Date().toISOString().slice(0, 10);

const MarkAttendance = () => {
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState('');
  const [date, setDate] = useState(today());
  const [students, setStudents] = useState([]);
  const [status, setStatus] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/courses').then(r => setCourses(r.data.courses)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!courseId) { setStudents([]); setStatus({}); return; }
    setLoading(true);
    api.get('/students', { params: {} })
      .then(async r => {
        const courseStudents = r.data.students.filter(s => (s.course?._id || s.course) === courseId);
        setStudents(courseStudents);

        // Load existing attendance for this date
        const att = await api.get('/attendance', { params: { courseId, date } });
        const map = {};
        att.data.records.forEach(rec => {
          map[rec.studentId?._id || rec.studentId] = rec.status;
        });
        setStatus(map);
      })
      .catch(() => toast.error('Failed to load students'))
      .finally(() => setLoading(false));
  }, [courseId, date]);

  const setAll = (val) => {
    const next = {};
    students.forEach(s => { next[s._id] = val; });
    setStatus(next);
  };

  const handleSave = async () => {
    if (!courseId) return toast.error('Select a course first');
    if (students.length === 0) return toast.error('No students to mark');
    setSaving(true);
    try {
      const records = students.map(s => ({
        studentId: s._id,
        courseId,
        date,
        status: status[s._id] || 'Absent'
      }));
      await api.post('/attendance', { records });
      toast.success('Attendance saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const present = Object.values(status).filter(v => v === 'Present').length;
  const absent = Object.values(status).filter(v => v === 'Absent').length;

  return (
    <div className="space-y-4 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Mark Attendance</h1>
        <p className="text-sm text-slate-500">Select course and date, then mark each student</p>
      </div>

      <div className="card grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Course *</label>
          <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="input" required>
            <option value="">-- Select Course --</option>
            {courses.map(c => <option key={c._id} value={c._id}>{c.courseName} ({c.courseCode})</option>)}
          </select>
        </div>
        <div>
          <label className="label">Date *</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input" required />
        </div>
      </div>

      {courseId && (
        <div className="card">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <div className="flex items-center gap-3 text-sm">
              <span className="badge-green">Present: {present}</span>
              <span className="badge-red">Absent: {absent}</span>
              <span className="text-slate-500">Total: {students.length}</span>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setAll('Present')} className="btn-success text-xs">Mark All Present</button>
              <button type="button" onClick={() => setAll('Absent')} className="btn-danger text-xs">Mark All Absent</button>
            </div>
          </div>

          {loading ? (
            <div className="p-6 text-slate-500 text-sm">Loading…</div>
          ) : students.length === 0 ? (
            <div className="p-6 text-slate-500 text-sm">No students enrolled in this course.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {students.map(s => (
                <div key={s._id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-semibold text-sm">
                      {s.name?.[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800">{s.name}</p>
                      <p className="text-xs text-slate-500">{s.rollNumber}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setStatus({ ...status, [s._id]: 'Present' })}
                      className={`px-3 py-1 text-xs rounded font-medium ${status[s._id] === 'Present' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    >Present</button>
                    <button
                      type="button"
                      onClick={() => setStatus({ ...status, [s._id]: 'Absent' })}
                      className={`px-3 py-1 text-xs rounded font-medium ${status[s._id] === 'Absent' ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    >Absent</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {students.length > 0 && (
            <div className="flex justify-end pt-4 mt-4 border-t border-slate-100">
              <button onClick={handleSave} disabled={saving} className="btn-primary">
                {saving ? 'Saving…' : 'Save Attendance'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MarkAttendance;
