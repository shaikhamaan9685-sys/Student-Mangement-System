import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '🏠' },
  { type: 'group', label: 'Student Management' },
  { to: '/students', label: 'All Students', icon: '🎓' },
  { to: '/students/new', label: 'Add Student', icon: '➕' },
  { type: 'group', label: 'Teacher Management' },
  { to: '/teachers', label: 'All Teachers', icon: '👨‍🏫' },
  { to: '/teachers/new', label: 'Add Teacher', icon: '➕' },
  { type: 'group', label: 'Course Management' },
  { to: '/courses', label: 'All Courses', icon: '📚' },
  { to: '/courses/new', label: 'Add Course', icon: '➕' },
  { type: 'group', label: 'Subject Management' },
  { to: '/subjects', label: 'All Subjects', icon: '📘' },
  { to: '/subjects/new', label: 'Add Subject', icon: '➕' },
  { type: 'group', label: 'Attendance' },
  { to: '/attendance/mark', label: 'Mark Attendance', icon: '✅' },
  { to: '/attendance', label: 'View Attendance', icon: '📋' }
];

const Layout = () => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <aside className={`${open ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:static inset-y-0 left-0 z-30 w-64 bg-white border-r border-slate-200 transition-transform`}>
        <div className="px-6 py-5 border-b border-slate-200">
          <h1 className="text-xl font-bold text-brand-700">📘 SMS</h1>
          <p className="text-xs text-slate-500 mt-0.5">Student Management System</p>
        </div>
        <nav className="p-3 space-y-0.5 overflow-y-auto h-[calc(100vh-140px)]">
          {navItems.map((item, i) =>
            item.type === 'group' ? (
              <div key={i} className="px-3 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {item.label}
              </div>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            )
          )}
        </nav>
        <div className="p-3 border-t border-slate-200">
          <button onClick={handleLogout} className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50">
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* Backdrop */}
      {open && <div className="md:hidden fixed inset-0 bg-black/30 z-20" onClick={() => setOpen(false)} />}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 md:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 rounded hover:bg-slate-100" onClick={() => setOpen(true)}>☰</button>
            <h2 className="text-base md:text-lg font-semibold text-slate-800">Admin Panel</h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <div className="text-sm font-medium text-slate-700">{admin?.name}</div>
              <div className="text-xs text-slate-500">{admin?.email}</div>
            </div>
            <div className="w-9 h-9 rounded-full bg-brand-600 text-white flex items-center justify-center font-semibold">
              {admin?.name?.[0]?.toUpperCase() || 'A'}
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
