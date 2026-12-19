import { Menu, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

// Header bar atas dengan judul halaman dan info pengguna
const Header = ({ title, onMobileMenuToggle }) => {
  const { user } = useAuth();

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'U';

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 lg:px-6 py-3 flex items-center gap-4">
      {/* Tombol hamburger mobile */}
      <button
        onClick={onMobileMenuToggle}
        className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 lg:hidden"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Judul halaman */}
      <h2 className="text-base font-semibold text-gray-800 flex-1">{title}</h2>

      {/* Bagian kanan: notifikasi dan avatar */}
      <div className="flex items-center gap-3">
        {/* Tombol notifikasi */}
        <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 relative">
          <Bell className="w-5 h-5" />
        </button>

        {/* Info pengguna */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center">
            <span className="text-xs font-bold text-white">{initials}</span>
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-gray-700 leading-tight">{user?.name || 'Pengguna'}</p>
            <p className="text-xs text-gray-500 capitalize">{user?.role || 'owner'}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
