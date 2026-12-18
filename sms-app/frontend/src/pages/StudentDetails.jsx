import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';

const Row = ({ label, value }) => (
  <div className="flex flex-col sm:flex-row sm:gap-4 py-2 border-b border-slate-100 last:border-0">
    <dt className="text-sm text-slate-500 sm:w-40">{label}</dt>
    <dd className="text-sm text-slate-800 font-medium">{value || '—'}</dd>
  </div>
);

const StudentDetails = () => {
  const { id } = useParams();
  const [student, setStudent] = useState(null);

  useEffect(() => {
    api.get(`/students/${id}`).then(r => setStudent(r.data.student)).catch(() => {});
  }, [id]);

  if (!student) return <div className="text-slate-500">Loading…</div>;

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/students" className="text-sm text-brand-600 hover:underline">← Back to Students</Link>
          <h1 className="text-2xl font-bold text-slate-800 mt-1">{student.name}</h1>
        </div>
        <div className="flex gap-2">
          <Link to={`/students/${id}/edit`} className="btn-secondary">Edit</Link>
        </div>
      </div>

      <div className="card">
        <h2 className="text-sm font-semibold text-slate-700 mb-2">Student Information</h2>
        <dl>
          <Row label="Name" value={student.name} />
          <Row label="Email" value={student.email} />
          <Row label="Phone" value={student.phone} />
          <Row label="Gender" value={student.gender} />
          <Row label="Date of Birth" value={student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : ''} />
          <Row label="Roll Number" value={student.rollNumber} />
          <Row label="Course" value={student.course ? `${student.course.courseName} (${student.course.courseCode})` : '—'} />
          <Row label="Address" value={student.address} />
          <Row label="Added On" value={new Date(student.createdAt).toLocaleString()} />
        </dl>
      </div>
    </div>
  );
};

export default StudentDetails;
