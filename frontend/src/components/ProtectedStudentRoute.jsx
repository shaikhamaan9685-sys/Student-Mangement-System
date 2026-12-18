import { Navigate } from 'react-router-dom';
import { useStudentAuth } from '../context/StudentAuthContext';

const ProtectedStudentRoute = ({ children }) => {
  const { student, loading } = useStudentAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading…</div>;
  if (!student) return <Navigate to="/student/login" replace />;
  return children;
};

export default ProtectedStudentRoute;
