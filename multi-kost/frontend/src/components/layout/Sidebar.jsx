import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home, Building2, DoorOpen, Users, FileText, CreditCard,
  Wrench, MessageSquare, BarChart3, Settings, LogOut, Menu, X, ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';

// Definisi menu navigasi sidebar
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

  // Inisial nama untuk avatar
  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'U';

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-800 text-white">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-700">
        <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center flex-shrink-0">
          <Home className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-base leading-tight">Multi-Kost</h1>
          <p className="text-xs text-slate-400">Manajemen Indekos</p>
        </div>
        {/* Tombol tutup mobile */}
        <button
          onClick={onMobileClose}
          className="ml-auto p-1 rounded-lg hover:bg-slate-700 lg:hidden"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Menu Navigasi */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto scrollbar-thin">
        <ul className="space-y-0.5">
          {menuItems.map(({ path, icon: Icon, label }) => (
            <li key={path}>
              <NavLink
                to={path}
                onClick={onMobileClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150
                  ${isActive
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/30'
                    : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4.5 h-4.5 flex-shrink-0" size={18} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Info User & Logout */}
      <div className="border-t border-slate-700 p-3">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg mb-1">
          {/* Avatar inisial */}
          <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-white">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name || 'Pengguna'}</p>
            <p className="text-xs text-slate-400 capitalize">{user?.role || 'owner'}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-red-900/30 hover:text-red-400 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 flex-shrink-0 min-h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile overlay + drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={onMobileClose}
          />
          <aside className="relative w-60 flex-shrink-0 h-full">
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
