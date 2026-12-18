import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useStudentAuth } from './context/StudentAuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import ProtectedStudentRoute from './components/ProtectedStudentRoute';
import Layout from './components/Layout';
import StudentLayout from './components/StudentLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import StudentList from './pages/StudentList';
import StudentForm from './pages/StudentForm';
import StudentDetails from './pages/StudentDetails';
import TeacherList from './pages/TeacherList';
import TeacherForm from './pages/TeacherForm';
import CourseList from './pages/CourseList';
import CourseForm from './pages/CourseForm';
import SubjectList from './pages/SubjectList';
import SubjectForm from './pages/SubjectForm';
import MarkAttendance from './pages/MarkAttendance';
import ViewAttendance from './pages/ViewAttendance';
import StudentLogin from './pages/StudentLogin';
import StudentDashboard from './pages/student/StudentDashboard';
import StudentProfile from './pages/student/StudentProfile';
import StudentAttendance from './pages/student/StudentAttendance';
import StudentCourses from './pages/student/StudentCourses';

const App = () => {
  const { admin, loading } = useAuth();
  const { student, loading: studentLoading } = useStudentAuth();

  if (loading || studentLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-slate-500">Loading…</div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Admin */}
      <Route path="/login" element={admin ? <Navigate to="/" /> : <Login />} />
      <Route path="/register" element={admin ? <Navigate to="/" /> : <Register />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/" element={<Dashboard />} />

        <Route path="/students" element={<StudentList />} />
        <Route path="/students/new" element={<StudentForm />} />
        <Route path="/students/:id" element={<StudentDetails />} />
        <Route path="/students/:id/edit" element={<StudentForm />} />

        <Route path="/teachers" element={<TeacherList />} />
        <Route path="/teachers/new" element={<TeacherForm />} />
        <Route path="/teachers/:id/edit" element={<TeacherForm />} />

        <Route path="/courses" element={<CourseList />} />
        <Route path="/courses/new" element={<CourseForm />} />
        <Route path="/courses/:id/edit" element={<CourseForm />} />

        <Route path="/subjects" element={<SubjectList />} />
        <Route path="/subjects/new" element={<SubjectForm />} />
        <Route path="/subjects/:id/edit" element={<SubjectForm />} />

        <Route path="/attendance/mark" element={<MarkAttendance />} />
        <Route path="/attendance" element={<ViewAttendance />} />
      </Route>

      {/* Student Portal */}
      <Route path="/student/login" element={student ? <Navigate to="/student" /> : <StudentLogin />} />
      <Route element={<ProtectedStudentRoute><StudentLayout /></ProtectedStudentRoute>}>
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/student/profile" element={<StudentProfile />} />
        <Route path="/student/attendance" element={<StudentAttendance />} />
        <Route path="/student/courses" element={<StudentCourses />} />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default App;
