import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Home, FileText, MessageSquare, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

// Layout untuk portal penghuni — sidebar minimal
const PortalLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/portal/dashboard', icon: Home, label: 'Beranda' },
    { path: '/portal/tagihan', icon: FileText, label: 'Tagihan Saya' },
    { path: '/portal/keluhan', icon: MessageSquare, label: 'Keluhan' },
  ];

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'U';

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar portal penghuni */}
      <aside className="w-56 flex-shrink-0 bg-slate-800 text-white flex flex-col min-h-screen">
        {/* Header logo */}
        <div className="px-5 py-5 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center">
              <Home className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-sm">Multi-Kost</h1>
              <p className="text-xs text-slate-400">Portal Penghuni</p>
            </div>
          </div>
        </div>

        {/* Navigasi */}
        <nav className="flex-1 px-3 py-4">
          <ul className="space-y-0.5">
            {menuItems.map(({ path, icon: Icon, label }) => (
              <li key={path}>
                <NavLink
                  to={path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                    ${isActive
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Info penghuni */}
        <div className="border-t border-slate-700 p-3">
          <div className="flex items-center gap-3 px-2 py-2 mb-1">
            <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold">{initials}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-slate-400">Penghuni</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-red-900/30 hover:text-red-400 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Konten utama portal */}
      <main className="flex-1 p-6 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default PortalLayout;
