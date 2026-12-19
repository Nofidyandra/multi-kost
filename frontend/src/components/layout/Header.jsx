import { Menu, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Header = ({ title, onMobileMenuToggle }) => {
  const { user } = useAuth();

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'U';

  return (
    <header className="sticky top-0 z-30 bg-[#FAF8F5]/85 backdrop-blur-md border-b border-[#EAE3D7] px-5 lg:px-8 py-4 flex items-center gap-4">
      <button
        onClick={onMobileMenuToggle}
        className="p-2 rounded-xl hover:bg-[#F2EDE4] text-[#0C2D23] lg:hidden transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>

      <h2 className="font-serif text-xl font-semibold text-[#0C2D23] flex-1 truncate">
        {title}
      </h2>

      <div className="flex items-center gap-3">
        <button className="p-2.5 rounded-xl bg-white border border-[#EAE3D7] hover:border-[#D4B46A] text-[#4A5852] hover:text-[#0C2D23] relative transition-all shadow-sm">
          <Bell className="w-4 h-4" />
        </button>

        <div className="h-6 w-px bg-[#E5DCCD] hidden sm:block" />

        <div className="flex items-center gap-3 pl-1">
          <div className="w-9 h-9 rounded-full bg-[#0C2D23] border border-[#D4B46A]/60 flex items-center justify-center shadow-sm">
            <span className="text-xs font-semibold text-[#E8D5A7]">{initials}</span>
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-[#1C2420] leading-tight">
              {user?.name || 'Pengguna'}
            </p>
            <p className="text-[11px] text-[#7A847F] capitalize">
              {user?.role || 'owner'}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;