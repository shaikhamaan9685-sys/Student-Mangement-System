import { useStudentAuth } from '../../context/StudentAuthContext';

const Row = ({ label, value }) => (
  <div className="flex flex-col sm:flex-row sm:gap-4 py-2 border-b border-slate-100 last:border-0">
    <dt className="text-sm text-slate-500 sm:w-40">{label}</dt>
    <dd className="text-sm text-slate-800 font-medium">{value || '—'}</dd>
  </div>
);

const StudentProfile = () => {
  const { student } = useStudentAuth();

  return (
    <div className="max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">My Profile</h1>
        <p className="text-sm text-slate-500">Your personal and academic details</p>
      </div>

      <div className="card">
        <h2 className="text-sm font-semibold text-slate-700 mb-2">Personal Information</h2>
        <dl>
          <Row label="Name" value={student?.name} />
          <Row label="Email" value={student?.email} />
          <Row label="Phone" value={student?.phone} />
          <Row label="Gender" value={student?.gender} />
          <Row label="Date of Birth" value={student?.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : ''} />
          <Row label="Address" value={student?.address} />
        </dl>
      </div>

      <div className="card">
        <h2 className="text-sm font-semibold text-slate-700 mb-2">Academic Information</h2>
        <dl>
          <Row label="Roll Number" value={student?.rollNumber} />
          <Row label="Course" value={student?.course ? `${student.course.courseName} (${student.course.courseCode})` : '—'} />
          <Row label="Duration" value={student?.course?.duration} />
          <Row label="Class Teacher" value={student?.classTeacher?.name} />
          {student?.classTeacher && (
            <>
              <Row label="Teacher Email" value={student.classTeacher.email} />
              <Row label="Teacher Phone" value={student.classTeacher.phone} />
              <Row label="Department" value={student.classTeacher.department} />
            </>
          )}
        </dl>
      </div>
    </div>
  );
};

export default StudentProfile;
