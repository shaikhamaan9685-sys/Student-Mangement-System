import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useStudentAuth } from '../context/StudentAuthContext';

const navItems = [
  { to: '/student', label: 'Dashboard', icon: '🏠', end: true },
  { to: '/student/profile', label: 'My Profile', icon: '👤' },
  { to: '/student/attendance', label: 'My Attendance', icon: '📋' },
  { to: '/student/courses', label: 'My Courses', icon: '📚' }
];

const StudentLayout = () => {
  const { student, logout } = useStudentAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/student/login');
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      <aside className="w-60 bg-white border-r border-slate-200 flex flex-col">
        <div className="px-6 py-5 border-b border-slate-200">
          <h1 className="text-xl font-bold text-emerald-700">🎓 Student Portal</h1>
          <p className="text-xs text-slate-500 mt-0.5">Welcome, {student?.name?.split(' ')[0]}</p>
        </div>
        <nav className="p-3 space-y-0.5 flex-1">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-200">
          <button onClick={handleLogout} className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50">
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-8 py-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">Student Portal</h2>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-sm font-medium text-slate-700">{student?.name}</div>
              <div className="text-xs text-slate-500 font-mono">{student?.rollNumber}</div>
            </div>
            <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center font-semibold">
              {student?.name?.[0]?.toUpperCase() || 'S'}
            </div>
          </div>
        </header>
        <main className="flex-1 p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default StudentLayout;
