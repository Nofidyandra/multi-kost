import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

// Pemetaan path ke judul halaman
const pageTitles = {
  '/dashboard': 'Dashboard',
  '/kos': 'Data Kos',
  '/kos/tambah': 'Tambah Kos',
  '/kamar': 'Kamar',
  '/kamar/tambah': 'Tambah Kamar',
  '/penghuni': 'Penghuni',
  '/penghuni/tambah': 'Tambah Penghuni',
  '/tagihan': 'Tagihan',
  '/tagihan/buat': 'Buat Tagihan',
  '/pembayaran': 'Pembayaran',
  '/fasilitas': 'Fasilitas',
  '/fasilitas/tambah': 'Tambah Fasilitas',
  '/keluhan': 'Keluhan',
  '/laporan': 'Laporan',
  '/pengaturan': 'Pengaturan',
};

// Layout utama: Sidebar kiri + Header atas + konten halaman
const MainLayout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Ambil judul dari pemetaan, fallback ke pencocokan parsial
  const getTitle = () => {
    const exact = pageTitles[location.pathname];
    if (exact) return exact;
    // Cek prefix path untuk halaman detail/edit
    const match = Object.keys(pageTitles).find(p =>
      location.pathname.startsWith(p + '/') && p !== '/'
    );
    return match ? pageTitles[match] : 'Multi-Kost';
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar navigasi */}
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      {/* Konten utama */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title={getTitle()}
          onMobileMenuToggle={() => setMobileMenuOpen(prev => !prev)}
        />
        {/* Area konten halaman */}
        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
