import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home, Building2, DoorOpen, Users, FileText, CreditCard,
  Wrench, MessageSquare, BarChart3, Settings, LogOut, X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const menuItems = [
  { path: '/dashboard', icon: Home, label: 'Dashboard' },
  { path: '/kos', icon: Building2, label: 'Data Kos' },
  { path: '/kamar', icon: DoorOpen, label: 'Kamar' },
  { path: '/penghuni', icon: Users, label: 'Penghuni' },
  { path: '/tagihan', icon: FileText, label: 'Tagihan' },
  { path: '/pembayaran', icon: CreditCard, label: 'Pembayaran' },
  { path: '/fasilitas', icon: Wrench, label: 'Fasilitas' },
  { path: '/keluhan', icon: MessageSquare, label: 'Keluhan' },
  { path: '/laporan', icon: BarChart3, label: 'Laporan' },
  { path: '/pengaturan', icon: Settings, label: 'Pengaturan' },
];

const Sidebar = ({ mobileOpen, onMobileClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'U';

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0C2D23] text-[#D8E2DC] border-r border-[#164638]">
      {/* Logo */}
      <div className="flex items-center gap-3.5 px-6 py-7 border-b border-white/10">
        <div className="w-10 h-10 rounded-2xl bg-[#164638] border border-[#D4B46A]/40 flex items-center justify-center flex-shrink-0 shadow-sm">
          <Home className="w-5 h-5 text-[#D4B46A]" />
        </div>
        <div className="min-w-0">
          <h1 className="font-serif font-semibold text-lg tracking-wide text-[#FAF8F5] leading-tight">
            Multi-Kost
          </h1>
          <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#D4B46A]/80 mt-0.5">
            Residences
          </p>
        </div>
        <button
          onClick={onMobileClose}
          className="ml-auto p-1.5 rounded-xl text-[#D8E2DC]/70 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Menu Navigasi */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto">
        <p className="px-3.5 mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8FA89E]">
          Properti & Layanan
        </p>
        <ul className="space-y-1">
          {menuItems.map(({ path, icon: Icon, label }) => (
            <li key={path}>
              <NavLink
                to={path}
                onClick={onMobileClose}
                className={({ isActive }) =>
                  `group flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                  ${isActive
                    ? 'bg-[#F4EBD9]/12 text-[#FAF8F5] border border-[#D4B46A]/30 shadow-sm'
                    : 'text-[#B4C6BE] hover:bg-white/5 hover:text-[#FAF8F5] border border-transparent'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={18}
                      className={`flex-shrink-0 transition-colors ${
                        isActive ? 'text-[#D4B46A]' : 'text-[#7C988D] group-hover:text-[#D4B46A]/80'
                      }`}
                    />
                    <span className="truncate">{label}</span>
                    {isActive && (
                      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#D4B46A]" />
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Info User & Logout */}
      <div className="border-t border-white/10 p-4 space-y-2.5 bg-[#082019]/60">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10">
          <div className="w-9 h-9 rounded-full bg-[#164638] border border-[#D4B46A]/50 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-semibold text-[#D4B46A]">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#FAF8F5] truncate">{user?.name || 'Pengguna'}</p>
            <p className="text-[11px] text-[#9BB0A7] capitalize">{user?.role || 'owner'}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide uppercase text-[#B4C6BE] hover:bg-rose-500/15 hover:text-rose-300 border border-transparent hover:border-rose-400/20 transition-all"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex flex-col w-64 flex-shrink-0 min-h-screen">
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="absolute inset-0 bg-[#071E17]/60 backdrop-blur-sm"
            onClick={onMobileClose}
          />
          <aside className="relative w-64 flex-shrink-0 h-full shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;